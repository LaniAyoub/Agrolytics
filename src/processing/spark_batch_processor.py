"""
Spark Batch Processing Job - Integrated Version
Processes data from HDFS landing zone and generates analytics
"""

import sys
from pathlib import Path
from pyspark.sql import SparkSession
from pyspark.sql.functions import (
    col, count, avg, max as spark_max, min as spark_min, sum as spark_sum,
    lit, when, round as spark_round, stddev, percentile_approx,
    from_json, to_json, struct, array, current_timestamp, date_format
)
from pyspark.sql.types import (
    StructType, StructField, StringType, DoubleType, 
    BooleanType, IntegerType, TimestampType
)


# Add parent directory to path
sys.path.append(str(Path(__file__).parent.parent.parent))
# from config.hdfs_config import HDFSConfig  # Not needed - using local files


class SparkBatchProcessor:
    """Spark batch processor for agricultural data"""
    
    def __init__(self, 
                 hdfs_host=None,
                 input_base="/smart_ag/landing",
                 output_base="/smart_ag/processed",
                 app_name="SmartAgricultureBatch"):
        """
        Initialize Spark processor
        
        Args:
            hdfs_host: HDFS namenode URI (auto-detects if None)
            input_base: Base path for input data in HDFS
            output_base: Base path for output data in HDFS
            app_name: Spark application name
        """
        # Use default local file system if hdfs_host not provided
        if hdfs_host is None:
            self.hdfs_host = "file:///"
        else:
            self.hdfs_host = hdfs_host
            
        self.input_base = input_base
        self.output_base = output_base
        self.app_name = app_name
        
        # Build full paths
        self.input_path = f"{self.hdfs_host}{input_base}/year=*/month=*/day=*/*.json"
        self.output_path = f"{self.hdfs_host}{output_base}"
        
        # Initialize Spark session
        self.spark = self._create_spark_session()
        
        print(f"✅ Spark session created: {app_name}")
        print(f"📥 Input path: {self.input_path}")
        print(f"📤 Output path: {self.output_path}")
    
    def _create_spark_session(self):
        """Create and configure Spark session"""
        return (SparkSession.builder
                .appName(self.app_name)
                .config("spark.sql.adaptive.enabled", "true")
                .config("spark.sql.adaptive.coalescePartitions.enabled", "true")
                .config("spark.sql.files.maxPartitionBytes", "128m")
                .config("spark.sql.shuffle.partitions", "200")
                .config("spark.serializer", "org.apache.spark.serializer.KryoSerializer")
                .config("spark.kryoserializer.buffer.max", "512m")
                .config("spark.driver.memory", "2g")
                .config("spark.executor.memory", "4g")
                .config("spark.executor.cores", "2")
                .getOrCreate())
    
    def define_schema(self):
        """Define schema for input JSON data"""
        return StructType([
            StructField("record_id", StringType(), True),
            StructField("data_date", StringType(), True),
            StructField("timestamp", StringType(), True),
            StructField("city", StringType(), True),
            StructField("zone", StringType(), True),
            StructField("plant_type", StringType(), True),
            StructField("geo", StructType([
                StructField("lat", DoubleType(), True),
                StructField("lon", DoubleType(), True)
            ]), True),
            StructField("sensors", StructType([
                StructField("temp_c", DoubleType(), True),
                StructField("humidity_pct", DoubleType(), True),
                StructField("soil_moisture_pct", DoubleType(), True),
                StructField("soil_ph", DoubleType(), True),
                StructField("precipitation_mm", DoubleType(), True)
            ]), True),
            StructField("health_analysis", StructType([
                StructField("is_malade", BooleanType(), True),
                StructField("status", StringType(), True),
                StructField("diagnosis", StringType(), True),
                StructField("risk_probability", DoubleType(), True)
            ]), True),
            StructField("batch_id", StringType(), True)
        ])
    
    def read_data(self):
        """Read data from HDFS landing zone"""
        print("\n📖 Reading data from HDFS...")
        
        schema = self.define_schema()
        
        df = (self.spark.read
              .schema(schema)
              .json(self.input_path))
        
        record_count = df.count()
        print(f"✅ Loaded {record_count:,} records")
        
        return df
    
    def process_city_statistics(self, df):
        """
        Generate city-level statistics
        Matches your existing city_stats collection schema
        """
        print("\n📊 Processing city statistics...")
        
        city_stats = (df
            .groupBy("data_date", "city", "zone")
            .agg(
                count("*").alias("total_records"),
                spark_round(avg("sensors.temp_c"), 2).alias("avg_temp_c"),
                spark_round(avg("sensors.humidity_pct"), 2).alias("avg_humidity_pct"),
                spark_round(avg("sensors.soil_moisture_pct"), 2).alias("avg_soil_moisture_pct"),
                spark_round(avg("sensors.soil_ph"), 2).alias("avg_soil_ph"),
                spark_round(avg("sensors.precipitation_mm"), 2).alias("avg_precipitation_mm"),
                spark_max("sensors.temp_c").alias("max_temp_c"),
                spark_min("sensors.temp_c").alias("min_temp_c"),
                spark_sum(
                    when(col("health_analysis.is_malade") == True, 1).otherwise(0)
                ).alias("diseased_count"),
                spark_sum(
                    when(col("health_analysis.is_malade") == False, 1).otherwise(0)
                ).alias("healthy_count")
            )
            .withColumn("processed_at", current_timestamp())
            .orderBy("data_date", "city")
        )
        
        record_count = city_stats.count()
        print(f"✅ Generated {record_count:,} city statistics")
        
        return city_stats
    
    def process_disease_reports(self, df):
        """
        Generate disease occurrence reports
        Matches your existing disease_reports collection schema
        """
        print("\n🦠 Processing disease reports...")
        
        # Filter only diseased records
        diseased_df = df.filter(col("health_analysis.is_malade") == True)
        
        disease_reports = (diseased_df
            .groupBy("plant_type", "health_analysis.diagnosis", "health_analysis.status")
            .agg(
                count("*").alias("occurrence_count"),
                spark_round(avg("health_analysis.risk_probability"), 3).alias("avg_risk_probability"),
                spark_round(avg("sensors.temp_c"), 2).alias("avg_temp_during_disease"),
                spark_round(avg("sensors.humidity_pct"), 2).alias("avg_humidity_during_disease"),
                spark_round(avg("sensors.soil_moisture_pct"), 2).alias("avg_soil_moisture_during_disease")
            )
            .withColumnRenamed("diagnosis", "disease_name")
            .withColumnRenamed("status", "health_status")
            .withColumn("processed_at", current_timestamp())
            .orderBy(col("occurrence_count").desc())
        )
        
        record_count = disease_reports.count()
        print(f"✅ Generated {record_count:,} disease reports")
        
        return disease_reports
    
    def process_active_alerts(self, df):
        """
        Generate active alerts for high-risk situations
        Matches your existing active_alerts collection schema
        """
        print("\n⚠️  Processing active alerts...")
        
        # Define severity based on risk probability
        active_alerts = (df
            .filter(
                (col("health_analysis.is_malade") == True) &
                (col("health_analysis.risk_probability") >= 0.6)
            )
            .select(
                col("data_date"),
                col("city"),
                col("zone"),
                col("plant_type"),
                col("health_analysis.diagnosis").alias("alert_type"),
                col("health_analysis.risk_probability"),
                when(col("health_analysis.risk_probability") >= 0.85, "Critical")
                .when(col("health_analysis.risk_probability") >= 0.7, "High")
                .otherwise("Medium")
                .alias("severity"),
                col("sensors.temp_c").alias("current_temp_c"),
                col("sensors.humidity_pct").alias("current_humidity_pct"),
                col("sensors.soil_moisture_pct").alias("current_soil_moisture_pct"),
                lit(False).alias("is_resolved"),
                current_timestamp().alias("alert_timestamp")
            )
            .orderBy(col("risk_probability").desc(), "data_date", "city")
        )
        
        record_count = active_alerts.count()
        print(f"✅ Generated {record_count:,} active alerts")
        
        return active_alerts
    
    def process_advanced_analytics(self, df):
        """
        Generate advanced analytics (additional to your existing pipeline)
        """
        print("\n📈 Processing advanced analytics...")
        
        # Correlation analysis
        correlations = (df
            .groupBy("city", "plant_type")
            .agg(
                count("*").alias("sample_size"),
                spark_round(avg("sensors.temp_c"), 2).alias("avg_temp"),
                spark_round(avg("sensors.humidity_pct"), 2).alias("avg_humidity"),
                spark_round(avg("sensors.soil_moisture_pct"), 2).alias("avg_soil_moisture"),
                spark_round(
                    spark_sum(when(col("health_analysis.is_malade") == True, 1).otherwise(0)) / 
                    count("*") * 100, 2
                ).alias("disease_rate_pct"),
                spark_round(stddev("sensors.temp_c"), 2).alias("temp_std_dev"),
                spark_round(stddev("sensors.humidity_pct"), 2).alias("humidity_std_dev")
            )
            .withColumn("processed_at", current_timestamp())
            .orderBy("city", "plant_type")
        )
        
        record_count = correlations.count()
        print(f"✅ Generated {record_count:,} correlation records")
        
        return correlations
    
    def write_to_hdfs(self, df, output_name, mode="overwrite"):
        """
        Write DataFrame to HDFS
        
        Args:
            df: DataFrame to write
            output_name: Output directory name
            mode: Write mode (overwrite, append)
        """
        output_path = f"{self.output_path}/{output_name}"
        
        print(f"\n💾 Writing {output_name} to HDFS...")
        print(f"   Path: {output_path}")
        
        (df.write
         .mode(mode)
         .format("json")
         .option("compression", "gzip")
         .save(output_path))
        
        print(f"✅ Successfully wrote {output_name}")
    
    def run_full_pipeline(self):
        """Run complete batch processing pipeline"""
        print("\n" + "="*70)
        print("🚀 STARTING SPARK BATCH PROCESSING")
        print("="*70)
        
        try:
            # Read data
            df = self.read_data()
            
            if df.count() == 0:
                print("\n⚠️  No data found to process")
                return
            
            # Cache the dataframe for multiple operations
            df.cache()
            
            # Show sample data
            print("\n📋 Sample data:")
            df.show(5, truncate=False)
            
            # Process city statistics
            city_stats = self.process_city_statistics(df)
            self.write_to_hdfs(city_stats, "city_stats")
            
            # Process disease reports
            disease_reports = self.process_disease_reports(df)
            self.write_to_hdfs(disease_reports, "disease_reports")
            
            # Process active alerts
            active_alerts = self.process_active_alerts(df)
            self.write_to_hdfs(active_alerts, "active_alerts")
            
            # Process advanced analytics
            advanced_analytics = self.process_advanced_analytics(df)
            self.write_to_hdfs(advanced_analytics, "advanced_analytics")
            
            # Unpersist cache
            df.unpersist()
            
            # Summary
            print("\n" + "="*70)
            print("✅ BATCH PROCESSING COMPLETE")
            print("="*70)
            print(f"Total records processed: {df.count():,}")
            print(f"Output location: {self.output_path}")
            print("="*70 + "\n")
            
        except Exception as e:
            print(f"\n❌ Error during batch processing: {e}")
            import traceback
            traceback.print_exc()
            raise
    
    def stop(self):
        """Stop Spark session"""
        self.spark.stop()
        print("🛑 Spark session stopped")


def main():
    """Main execution"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Spark Batch Processing for Smart Agriculture')
    parser.add_argument('--hdfs-host', default=None,
                       help='HDFS namenode URI (auto-detects if not specified)')
    parser.add_argument('--input-base', default='/smart_ag/landing',
                       help='Base path for input data')
    parser.add_argument('--output-base', default='/smart_ag/processed',
                       help='Base path for output data')
    parser.add_argument('--app-name', default='SmartAgricultureBatch',
                       help='Spark application name')
    
    args = parser.parse_args()
    
    # Create processor
    processor = SparkBatchProcessor(
        hdfs_host=args.hdfs_host,
        input_base=args.input_base,
        output_base=args.output_base,
        app_name=args.app_name
    )
    
    try:
        # Run pipeline
        processor.run_full_pipeline()
    finally:
        # Always stop Spark session
        processor.stop()


if __name__ == "__main__":
    main()
