"""
MongoDB Atlas Configuration for Smart Agriculture System
Updated to use your MongoDB Atlas cluster
"""

import os
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import certifi
from dotenv import load_dotenv

load_dotenv()


class MongoDBAtlasConfig:
    """MongoDB Atlas Configuration"""
    
    # MongoDB Atlas Connection String
    ATLAS_URI = os.getenv(
        'MONGODB_ATLAS_URI',
        'mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/?appName=Cluster0'
    )
    
    # Database name
    DATABASE = os.getenv('MONGODB_DATABASE', 'smart_agriculture')
    
    # Connection options for Atlas
    CONNECTION_OPTIONS = {
        'tlsCAFile': certifi.where(),
        'serverSelectionTimeoutMS': 5000,
        'maxPoolSize': 50,
        'minPoolSize': 10,
        'retryWrites': True,
        'w': 'majority'
    }
    
    # Collections - Your existing collections + new ones
    COLLECTIONS = {
        # Original collections
        'sensor_data': 'sensor_data',
        'disease_data': 'disease_data',
        'disease_metadata': 'disease_metadata',
        'weather_data': 'weather_data',
        'alerts': 'alerts',
        'analytics': 'analytics',
        'gateways': 'gateways',
        
        # Your new collections for NASA data
        'city_stats': 'city_stats',
        'disease_reports': 'disease_reports',
        'active_alerts': 'active_alerts',
        'historical_batches': 'historical_batches',
        'nasa_raw_data': 'nasa_raw_data'
    }
    
    # Indexes for your collections
    INDEXES = {
        'city_stats': [
            ('data_date', -1),
            ('city', 1),
            [('data_date', -1), ('city', 1)]
        ],
        'disease_reports': [
            ('plant_type', 1),
            ('health_status', 1),
            ('occurrence_count', -1)
        ],
        'active_alerts': [
            ('data_date', -1),
            ('city', 1),
            ('severity', 1),
            ('is_resolved', 1)
        ],
        'nasa_raw_data': [
            ('record_id', 1),
            ('data_date', -1),
            ('city', 1),
            ('timestamp', -1)
        ]
    }
    
    @classmethod
    def get_client(cls):
        """Get MongoDB Atlas client"""
        try:
            client = MongoClient(cls.ATLAS_URI, **cls.CONNECTION_OPTIONS)
            # Test connection
            client.admin.command('ping')
            return client
        except ConnectionFailure as e:
            raise ConnectionFailure(f"Failed to connect to MongoDB Atlas: {e}")
    
    @classmethod
    def get_database(cls):
        """Get database instance"""
        client = cls.get_client()
        return client[cls.DATABASE]
    
    @classmethod
    def test_connection(cls):
        """Test MongoDB Atlas connection"""
        try:
            client = cls.get_client()
            client.admin.command('ping')
            print(f"✅ Connected to MongoDB Atlas successfully!")
            print(f"   Database: {cls.DATABASE}")
            print(f"   Cluster: cluster0.gpskyzb.mongodb.net")
            client.close()
            return True
        except Exception as e:
            print(f"❌ MongoDB Atlas connection failed: {e}")
            return False


if __name__ == "__main__":
    # Test connection
    print("Testing MongoDB Atlas connection...\n")
    MongoDBAtlasConfig.test_connection()
