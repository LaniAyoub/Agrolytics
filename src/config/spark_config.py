"""
Configuration for Spark Environment
"""
import os
from dotenv import load_dotenv

load_dotenv()


class SparkConfig:
    """Spark Configuration Settings"""
    
    # Spark Home
    SPARK_HOME = os.getenv('SPARK_HOME', 'C:/spark')
    
    # Spark Master
    MASTER = os.getenv('SPARK_MASTER', 'local[*]')
    
    # Application Settings
    APP_NAME = os.getenv('SPARK_APP_NAME', 'SmartAgricultureMonitoring')
    
    # Memory Configuration
    EXECUTOR_MEMORY = os.getenv('SPARK_EXECUTOR_MEMORY', '2g')
    DRIVER_MEMORY = os.getenv('SPARK_DRIVER_MEMORY', '2g')
    
    # Spark Configuration Dictionary
    SPARK_CONF = {
        'spark.executor.memory': EXECUTOR_MEMORY,
        'spark.driver.memory': DRIVER_MEMORY,
        'spark.sql.shuffle.partitions': '200',
        'spark.default.parallelism': '100',
        'spark.sql.adaptive.enabled': 'true',
        'spark.sql.adaptive.coalescePartitions.enabled': 'true',
        'spark.serializer': 'org.apache.spark.serializer.KryoSerializer',
        'spark.kryoserializer.buffer.max': '512m',
    }
    
    # MongoDB Spark Connector
    MONGODB_CONNECTOR = {
        'spark.mongodb.input.uri': f"mongodb://{os.getenv('MONGODB_HOST', 'localhost')}:{os.getenv('MONGODB_PORT', '27017')}/{os.getenv('MONGODB_DATABASE', 'smart_agriculture')}",
        'spark.mongodb.output.uri': f"mongodb://{os.getenv('MONGODB_HOST', 'localhost')}:{os.getenv('MONGODB_PORT', '27017')}/{os.getenv('MONGODB_DATABASE', 'smart_agriculture')}",
    }
    
    @classmethod
    def get_spark_config(cls):
        """Returns complete Spark configuration"""
        config = cls.SPARK_CONF.copy()
        config.update(cls.MONGODB_CONNECTOR)
        return config
    
    @classmethod
    def get_spark_session_builder(cls):
        """Returns SparkSession builder with configuration"""
        try:
            from pyspark.sql import SparkSession
            
            builder = SparkSession.builder \
                .appName(cls.APP_NAME) \
                .master(cls.MASTER)
            
            # Add all configurations
            for key, value in cls.get_spark_config().items():
                builder = builder.config(key, value)
            
            return builder
        except ImportError:
            raise ImportError("PySpark is not installed. Please install it using: pip install pyspark")


# Batch Processing Configuration
class BatchConfig:
    """Batch Processing Configuration"""
    
    BATCH_SIZE = int(os.getenv('BATCH_SIZE', '1000'))
    BATCH_INTERVAL = int(os.getenv('BATCH_INTERVAL', '3600'))  # seconds
    
    # File Formats
    INPUT_FORMAT = 'json'  # csv, json, parquet
    OUTPUT_FORMAT = 'parquet'  # csv, json, parquet
    
    # Partitioning
    PARTITION_COLUMNS = ['date', 'gateway_id']
    NUM_PARTITIONS = 10


if __name__ == "__main__":
    # Test configuration
    print("Spark Configuration:")
    print(f"App Name: {SparkConfig.APP_NAME}")
    print(f"Master: {SparkConfig.MASTER}")
    print(f"Executor Memory: {SparkConfig.EXECUTOR_MEMORY}")
    print(f"Driver Memory: {SparkConfig.DRIVER_MEMORY}")
    print("\nBatch Configuration:")
    print(f"Batch Size: {BatchConfig.BATCH_SIZE}")
    print(f"Batch Interval: {BatchConfig.BATCH_INTERVAL}s")
