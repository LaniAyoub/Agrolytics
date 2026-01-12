"""
NASA POWER API Data Producer
Integrated version for Smart Agriculture System
Collects historical agricultural data from NASA POWER API for Tunisian cities
"""

import requests
import json
import uuid
import time
import os
import sys
from datetime import datetime, timedelta
from pathlib import Path
import random

# Fix Windows console encoding for emojis
if sys.platform == 'win32':
    import codecs
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')


def safe_print(text):
    """Print with fallback for Windows encoding issues"""
    try:
        print(text)
    except UnicodeEncodeError:
        # Remove emojis and special characters
        safe_text = text.encode('ascii', 'ignore').decode('ascii')
        print(safe_text)

# Add parent directory to path
sys.path.append(str(Path(__file__).parent.parent.parent))

from config.mongodb_atlas_config import MongoDBAtlasConfig


class NASADataProducer:
    """Producer for NASA POWER API agricultural data"""
    
    # Tunisian cities
    LOCATIONS = [
        {"city": "Tunis", "country": "Tunisia", "zone": "Zone_North"},
        {"city": "Sousse", "country": "Tunisia", "zone": "Zone_East"},
        {"city": "Sfax", "country": "Tunisia", "zone": "Zone_South"},
        {"city": "Tabarka", "country": "Tunisia", "zone": "Zone_West"}
    ]
    
    PLANT_TYPES = ["Tomato", "Potato", "Corn", "Wheat"]
    NASA_PARAMS = "T2M,RH2M,GWETTOP,PRECTOTCORR"
    
    def __init__(self, output_dir="data/raw/nasa_batches"):
        """Initialize producer"""
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.archive_dir = Path("data/archive/nasa")
        self.archive_dir.mkdir(parents=True, exist_ok=True)
        
        print(f"📁 Output directory: {self.output_dir}")
        print(f"📁 Archive directory: {self.archive_dir}")
    
    def get_coords(self, city, country):
        """Get coordinates for a city using OpenStreetMap Nominatim"""
        url = f"https://nominatim.openstreetmap.org/search?city={city}&country={country}&format=json"
        headers = {'User-Agent': 'SmartAgricultureSystem/1.0'}
        
        try:
            response = requests.get(url, headers=headers, timeout=5)
            res = response.json()
            
            if res:
                return {
                    "lat": float(res[0]["lat"]), 
                    "lon": float(res[0]["lon"])
                }
            return None
        except Exception as e:
            print(f"⚠️ Error getting coordinates for {city}: {e}")
            return None
    
    def get_nasa_data(self, lat, lon):
        """Fetch historical data from NASA POWER API"""
        start_date = (datetime.now() - timedelta(weeks=4)).strftime("%Y%m%d")
        end_date = datetime.now().strftime("%Y%m%d")
        
        url = (
            f"https://power.larc.nasa.gov/api/temporal/daily/point?"
            f"parameters={self.NASA_PARAMS}&community=AG&longitude={lon}&latitude={lat}"
            f"&start={start_date}&end={end_date}&format=JSON"
        )
        
        try:
            print(f"   Fetching NASA data for lat={lat}, lon={lon}...")
            response = requests.get(url, timeout=15)
            data = response.json()
            return data['properties']['parameter']
        except Exception as e:
            print(f"⚠️ Error fetching NASA data: {e}")
            return None
    
    def detect_disease(self, temp, humidity, soil_moisture):
        """
        Disease detection logic based on environmental conditions
        Returns: (status, diagnosis, risk_probability)
        
        Expanded to detect multiple disease types based on realistic conditions
        """
        # High humidity + moderate temperature = Fungal diseases
        if humidity > 85 and 15 <= temp <= 25:
            return "Malade", "Fungal Infection (Late Blight)", 0.85
        
        # Very high humidity + high temperature = Bacterial diseases
        elif humidity > 75 and temp > 28:
            return "Malade", "Bacterial Spot", 0.70
        
        # Low soil moisture + high temperature = Drought stress
        elif soil_moisture < 20 and temp > 30:
            return "Malade", "Drought Stress / Wilt", 0.75
        
        # Very high soil moisture = Root diseases
        elif soil_moisture > 85:
            return "Malade", "Root Rot", 0.60
        
        # High humidity + warm temperature = Powdery mildew
        elif humidity > 70 and 20 <= temp <= 28:
            return "Malade", "Powdery Mildew", 0.65
        
        # Moderate humidity + high temperature = Early blight
        elif humidity > 60 and temp > 26 and soil_moisture < 40:
            return "Malade", "Fungal Infection (Early Blight)", 0.72
        
        # Low humidity + moderate temperature = Mosaic virus risk
        elif humidity < 50 and 18 <= temp <= 25:
            return "Malade", "Mosaic Virus", 0.55
        
        # Random small chance of other diseases (10% of healthy plants)
        elif random.random() < 0.1:
            diseases = [
                ("Anthracnose", 0.68),
                ("Leaf Spot", 0.63),
                ("Verticillium Wilt", 0.71),
                ("Fusarium Wilt", 0.69)
            ]
            disease, risk = random.choice(diseases)
            return "Malade", disease, risk
        
        else:
            return "Healthy", "None", 0.10
    
    def generate_batch(self):
        """Generate one batch of historical data"""
        batch_id = str(uuid.uuid4())[:8]
        batch_data = []
        
        print(f"\n📊 Generating batch: {batch_id}")
        print("="*60)
        
        for loc in self.LOCATIONS:
            city = loc['city']
            print(f"\n🌍 Processing city: {city}")
            
            # Get coordinates
            coords = self.get_coords(city, loc['country'])
            if not coords:
                print(f"   ❌ Could not get coordinates for {city}")
                continue
            
            print(f"   ✅ Coordinates: {coords['lat']:.4f}, {coords['lon']:.4f}")
            
            # Get NASA data
            nasa_series = self.get_nasa_data(coords['lat'], coords['lon'])
            if not nasa_series:
                print(f"   ❌ Could not fetch NASA data for {city}")
                continue
            
            # Process each day in the time series
            all_dates = list(nasa_series['T2M'].keys())
            print(f"   📅 Processing {len(all_dates)} days of data...")
            
            for day in all_dates:
                # Extract sensor values
                temp = nasa_series['T2M'][day]
                humidity = nasa_series['RH2M'][day]
                soil_moisture = nasa_series['GWETTOP'][day]
                precipitation = nasa_series['PRECTOTCORR'][day]
                
                # Generate multiple records per day (3-5 samples)
                for _ in range(random.randint(3, 5)):
                    # Detect disease based on conditions
                    status, diagnosis, risk_prob = self.detect_disease(
                        temp, humidity, soil_moisture * 100
                    )
                    
                    # Calculate pH based on rainfall
                    ph_base = 7.0 - (precipitation * 0.05)
                    simulated_ph = max(4.5, min(8.5, round(
                        random.uniform(ph_base - 0.5, ph_base + 0.5), 2
                    )))
                    
                    # Create record matching your schema
                    record = {
                        "record_id": str(uuid.uuid4()),
                        "data_date": day,
                        "timestamp": datetime.now().isoformat(),
                        "city": city,
                        "zone": loc.get('zone', 'Unknown'),
                        "plant_type": random.choice(self.PLANT_TYPES),
                        "geo": {
                            "lat": coords['lat'],
                            "lon": coords['lon']
                        },
                        "sensors": {
                            "temp_c": round(temp, 2),
                            "humidity_pct": round(humidity, 2),
                            "soil_moisture_pct": round(soil_moisture * 100, 2),
                            "soil_ph": simulated_ph,
                            "precipitation_mm": round(precipitation, 2)
                        },
                        "health_analysis": {
                            "is_malade": status == "Malade",
                            "status": status,
                            "diagnosis": diagnosis,
                            "risk_probability": risk_prob
                        },
                        "batch_id": batch_id
                    }
                    
                    batch_data.append(record)
            
            print(f"   ✅ Generated {len([r for r in batch_data if r['city'] == city])} records for {city}")
        
        return batch_id, batch_data
    
    def save_to_file(self, batch_id, batch_data):
        """Save batch data to JSON file"""
        filename = f"farm_batch_historical_{batch_id}.json"
        file_path = self.output_dir / filename
        
        with open(file_path, 'w') as f:
            for entry in batch_data:
                f.write(json.dumps(entry) + '\n')
        
        print(f"\n💾 Saved to file: {file_path}")
        print(f"   Total records: {len(batch_data)}")
        
        return file_path
    
    def save_to_mongodb(self, batch_data):
        """Save batch data to MongoDB Atlas"""
        try:
            db = MongoDBAtlasConfig.get_database()
            collection = db[MongoDBAtlasConfig.COLLECTIONS['nasa_raw_data']]
            
            # Insert batch
            result = collection.insert_many(batch_data)
            print(f"\n☁️  Saved to MongoDB Atlas:")
            print(f"   Collection: nasa_raw_data")
            print(f"   Inserted: {len(result.inserted_ids)} documents")
            
            return True
        except Exception as e:
            print(f"\n❌ Error saving to MongoDB: {e}")
            return False
    
    def archive_file(self, file_path):
        """Move file to archive directory"""
        import shutil
        archive_path = self.archive_dir / file_path.name
        shutil.move(str(file_path), str(archive_path))
        print(f"📦 Archived to: {archive_path}")
    
    def run_once(self, save_to_mongodb=True, archive_after_upload=True):
        """Run producer once"""
        print("\n" + "="*70)
        print("🌾 NASA POWER API Data Producer - Single Run")
        print("="*70)
        
        # Generate batch
        batch_id, batch_data = self.generate_batch()
        
        if not batch_data:
            print("\n❌ No data generated")
            return None
        
        # Save to file
        file_path = self.save_to_file(batch_id, batch_data)
        
        # Save to MongoDB if requested
        if save_to_mongodb:
            success = self.save_to_mongodb(batch_data)
            
            # Archive file if uploaded successfully
            if success and archive_after_upload:
                self.archive_file(file_path)
        
        # Summary
        print("\n" + "="*70)
        print("✅ BATCH GENERATION COMPLETE")
        print("="*70)
        print(f"Batch ID: {batch_id}")
        print(f"Total Records: {len(batch_data)}")
        print(f"Cities: {len(self.LOCATIONS)}")
        print(f"Time Range: 4 weeks historical data")
        
        diseased = len([r for r in batch_data if r['health_analysis']['is_malade']])
        print(f"Healthy: {len(batch_data) - diseased}")
        print(f"Diseased: {diseased}")
        print("="*70 + "\n")
        
        return batch_id, batch_data
    
    def run_continuous(self, interval_hours=1, save_to_mongodb=True):
        """Run producer continuously"""
        print("\n" + "="*70)
        print("🌾 NASA POWER API Data Producer - Continuous Mode")
        print("="*70)
        print(f"Interval: Every {interval_hours} hour(s)")
        print(f"MongoDB Upload: {'Enabled' if save_to_mongodb else 'Disabled'}")
        print("Press Ctrl+C to stop")
        print("="*70)
        
        iteration = 0
        
        try:
            while True:
                iteration += 1
                print(f"\n🔄 Iteration {iteration} - {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
                
                self.run_once(save_to_mongodb=save_to_mongodb)
                
                print(f"\n⏰ Waiting {interval_hours} hour(s) until next run...")
                time.sleep(interval_hours * 3600)
                
        except KeyboardInterrupt:
            print("\n\n⛔ Producer stopped by user")
            print(f"Total iterations: {iteration}")


def main():
    """Main execution function"""
    import argparse
    
    parser = argparse.ArgumentParser(description='NASA POWER API Data Producer')
    parser.add_argument('--mode', choices=['once', 'continuous'], default='once',
                       help='Run mode: once or continuous')
    parser.add_argument('--interval', type=float, default=1.0,
                       help='Interval in hours for continuous mode (default: 1)')
    parser.add_argument('--no-mongodb', action='store_true',
                       help='Disable MongoDB upload')
    parser.add_argument('--test-connection', action='store_true',
                       help='Test MongoDB connection and exit')
    
    args = parser.parse_args()
    
    # Test connection if requested
    if args.test_connection:
        print("Testing MongoDB Atlas connection...")
        MongoDBAtlasConfig.test_connection()
        return
    
    # Create producer
    producer = NASADataProducer()
    
    # Run based on mode
    if args.mode == 'once':
        producer.run_once(save_to_mongodb=not args.no_mongodb)
    else:
        producer.run_continuous(
            interval_hours=args.interval,
            save_to_mongodb=not args.no_mongodb
        )


if __name__ == "__main__":
    main()
