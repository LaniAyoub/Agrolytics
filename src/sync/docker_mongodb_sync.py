"""
Docker MongoDB Sync
Syncs Spark-processed data from HDFS to MongoDB Atlas via Docker
"""

import os
import sys
import subprocess
import json
import tempfile
from pathlib import Path

# Fix UTF-8 encoding for Windows
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent.parent))
from config.mongodb_atlas_config import MongoDBAtlasConfig


def read_hdfs_data_via_docker(hdfs_path, container_name="smart-agriculture-namenode"):
    """
    Read data from HDFS by executing hdfs dfs -text command in Docker container
    
    Args:
        hdfs_path: Full HDFS path (e.g., /smart_ag/processed/city_stats/*.gz)
        container_name: Name of the HDFS namenode container
        
    Returns:
        List of dictionaries (parsed JSON records)
    """
    try:
        # Run hdfs dfs -text to decompress and read gzip JSON files
        result = subprocess.run(
            ['docker', 'exec', container_name, 'hdfs', 'dfs', '-text', hdfs_path],
            capture_output=True,
            text=True,
            encoding='utf-8'
        )
        
        if result.returncode != 0:
            print(f"   ⚠️  HDFS read error: {result.stderr}")
            return []
        
        # Parse JSON lines
        records = []
        for line in result.stdout.strip().split('\n'):
            # Skip empty lines and INFO messages
            if not line or line.startswith('INFO') or 'SASL' in line:
                continue
            try:
                record = json.loads(line)
                records.append(record)
            except json.JSONDecodeError as e:
                print(f"   ⚠️  JSON parse error: {e}")
                continue
        
        return records
    
    except Exception as e:
        print(f"   ❌ Error reading HDFS: {e}")
        return []


def sync_collection(collection_name, hdfs_path, db):
    """
    Sync data from HDFS to MongoDB collection
    
    Args:
        collection_name: MongoDB collection name
        hdfs_path: HDFS path pattern (e.g., /smart_ag/processed/city_stats/*.gz)
        db: MongoDB database object
        
    Returns:
        Number of documents inserted
    """
    print(f"\n📊 Syncing {collection_name}...")
    
    # Read data from HDFS via Docker
    records = read_hdfs_data_via_docker(hdfs_path)
    
    if not records:
        print(f"   ⚠️  No data found in {hdfs_path}")
        return 0
    
    print(f"   📥 Found {len(records)} records")
    
    # Get collection
    collection = db[collection_name]
    
    # Clear existing data (optional - comment out if you want to append)
    # collection.delete_many({})
    # print(f"   🗑️  Cleared existing data")
    
    # Insert records
    try:
        if records:
            result = collection.insert_many(records, ordered=False)
            inserted_count = len(result.inserted_ids)
            print(f"   ✅ Inserted {inserted_count} documents")
            return inserted_count
        else:
            return 0
    except Exception as e:
        # Handle duplicate key errors
        if 'duplicate key' in str(e):
            print(f"   ⚠️  Some documents already exist (duplicate keys)")
            return len(records)  # Assume most were inserted
        else:
            print(f"   ❌ Insert error: {e}")
            return 0


def create_indexes(db):
    """Create indexes for better query performance"""
    print("\n🔍 Creating indexes...")
    
    try:
        # City stats indexes
        try:
            db.city_stats.create_index([("data_date", 1), ("city", 1)], unique=True)
        except Exception:
            pass  # Index might already exist
        db.city_stats.create_index([("city", 1)])
        print("   ✅ City stats indexes created")
    except Exception as e:
        print(f"   ⚠️  City stats indexes: {e}")
    
    try:
        # Disease reports indexes
        db.disease_reports.create_index([("data_date", 1), ("city", 1), ("disease_type", 1)])
        db.disease_reports.create_index([("disease_type", 1)])
        print("   ✅ Disease reports indexes created")
    except Exception as e:
        print(f"   ⚠️  Disease reports indexes: {e}")
    
    try:
        # Active alerts indexes
        db.active_alerts.create_index([("timestamp", -1)])
        db.active_alerts.create_index([("city", 1), ("alert_type", 1)])
        print("   ✅ Active alerts indexes created")
    except Exception as e:
        print(f"   ⚠️  Active alerts indexes: {e}")
    
    try:
        # Advanced analytics indexes
        db.advanced_analytics.create_index([("data_date", 1), ("metric_type", 1)])
        print("   ✅ Advanced analytics indexes created")
    except Exception as e:
        print(f"   ⚠️  Advanced analytics indexes: {e}")


def main():
    """Main sync function"""
    print("=" * 70)
    print("  MONGODB SYNC (Docker Mode)")
    print("=" * 70)
    
    # Initialize MongoDB connection
    try:
        db = MongoDBAtlasConfig.get_database()
        print(f"✅ MongoDB Atlas connected: {db.name}")
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        return 1
    
    # Check if HDFS namenode container is running
    result = subprocess.run(
        ['docker', 'ps', '--filter', 'name=smart-agriculture-namenode', '--format', '{{.Names}}'],
        capture_output=True,
        text=True
    )
    
    if 'smart-agriculture-namenode' not in result.stdout:
        print("❌ HDFS namenode container is not running")
        print("   Run: docker-compose up -d namenode datanode")
        return 1
    
    print("✅ HDFS namenode container is running")
    
    print("\n" + "=" * 70)
    print("🔄 STARTING MONGODB SYNC")
    print("=" * 70)
    
    # Sync each dataset
    total_inserted = 0
    
    # 1. City Statistics
    count = sync_collection(
        "city_stats",
        "/smart_ag/processed/city_stats/*.gz",
        db
    )
    total_inserted += count
    
    # 2. Disease Reports
    count = sync_collection(
        "disease_reports",
        "/smart_ag/processed/disease_reports/*.gz",
        db
    )
    total_inserted += count
    
    # 3. Active Alerts
    count = sync_collection(
        "active_alerts",
        "/smart_ag/processed/active_alerts/*.gz",
        db
    )
    total_inserted += count
    
    # 4. Advanced Analytics
    count = sync_collection(
        "advanced_analytics",
        "/smart_ag/processed/advanced_analytics/*.gz",
        db
    )
    total_inserted += count
    
    # Create indexes
    create_indexes(db)
    
    # Summary
    print("\n" + "=" * 70)
    print("✅ SYNC COMPLETE")
    print("=" * 70)
    print(f"Total documents synced: {total_inserted}")
    print(f"Database: {db.name}")
    print(f"Collections updated: city_stats, disease_reports, active_alerts, advanced_analytics")
    print("=" * 70)
    
    return 0


if __name__ == "__main__":
    sys.exit(main())
