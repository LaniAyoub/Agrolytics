"""
MongoDB Configuration for Python Scripts
Uses the same MongoDB Atlas connection as the dashboard
"""
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv('dashboard/.env')

class MongoDBAtlasConfig:
    """MongoDB Atlas configuration"""
    
    @staticmethod
    def get_connection_uri():
        """Get MongoDB connection URI"""
        return os.getenv('MONGODB_URI', 'mongodb://localhost:27017')
    
    @staticmethod
    def get_database_name():
        """Get database name"""
        return os.getenv('MONGODB_DATABASE', 'smart_agriculture')
    
    @staticmethod
    def get_collections():
        """Get collection names"""
        return {
            'city_stats': 'city_stats',
            'disease_reports': 'disease_reports',
            'active_alerts': 'active_alerts',
            'advanced_analytics': 'advanced_analytics',
            'sensor_data': 'sensor_data'
        }
