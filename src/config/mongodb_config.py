"""
MongoDB Configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()


class MongoDBConfig:
    """MongoDB Configuration Settings"""
    
    # Connection Settings
    HOST = os.getenv('MONGODB_HOST', 'localhost')
    PORT = int(os.getenv('MONGODB_PORT', '27017'))
    DATABASE = os.getenv('MONGODB_DATABASE', 'smart_agriculture')
    USER = os.getenv('MONGODB_USER', 'admin')
    PASSWORD = os.getenv('MONGODB_PASSWORD', '')
    
    # Connection URI
    @classmethod
    def get_connection_uri(cls, include_auth=False):
        """Generate MongoDB connection URI"""
        if include_auth and cls.USER and cls.PASSWORD:
            return f"mongodb://{cls.USER}:{cls.PASSWORD}@{cls.HOST}:{cls.PORT}/{cls.DATABASE}"
        return f"mongodb://{cls.HOST}:{cls.PORT}/"
    
    # Collections
    COLLECTIONS = {
        'sensor_data': 'sensor_data',
        'disease_data': 'disease_data',
        'weather_data': 'weather_data',
        'alerts': 'alerts',
        'analytics': 'analytics',
        'gateways': 'gateways',
        'metadata': 'metadata'
    }
    
    # Indexes
    INDEXES = {
        'sensor_data': [
            ('timestamp', -1),
            ('gateway_id', 1),
            ('sensor_type', 1),
            [('gateway_id', 1), ('timestamp', -1)]  # Compound index
        ],
        'disease_data': [
            ('plant_type', 1),
            ('disease_name', 1),
            ('detection_date', -1)
        ],
        'weather_data': [
            ('location', 1),
            ('timestamp', -1)
        ],
        'alerts': [
            ('severity', 1),
            ('timestamp', -1),
            ('is_resolved', 1)
        ]
    }
    
    # Connection Options
    CONNECTION_OPTIONS = {
        'maxPoolSize': 50,
        'minPoolSize': 10,
        'maxIdleTimeMS': 30000,
        'socketTimeoutMS': 30000,
        'serverSelectionTimeoutMS': 5000,
        'retryWrites': True,
        'w': 'majority'
    }
    
    @classmethod
    def get_client_config(cls):
        """Returns pymongo client configuration"""
        return {
            'host': cls.get_connection_uri(include_auth=True),
            **cls.CONNECTION_OPTIONS
        }


class MongoDBSchema:
    """MongoDB Document Schemas"""
    
    SENSOR_DATA_SCHEMA = {
        'gateway_id': 'string',
        'sensor_id': 'string',
        'sensor_type': 'string',  # soil_moisture, soil_temp, soil_ph, air_temp, air_humidity, light
        'value': 'float',
        'unit': 'string',
        'timestamp': 'datetime',
        'location': {
            'latitude': 'float',
            'longitude': 'float',
            'zone': 'string'
        },
        'metadata': {
            'battery_level': 'float',
            'signal_strength': 'int',
            'calibration_date': 'datetime'
        }
    }
    
    DISEASE_DATA_SCHEMA = {
        'disease_id': 'string',
        'plant_type': 'string',
        'disease_name': 'string',
        'severity': 'string',  # low, medium, high
        'detection_date': 'datetime',
        'location': {
            'latitude': 'float',
            'longitude': 'float',
            'zone': 'string'
        },
        'environmental_conditions': {
            'soil_moisture': 'float',
            'soil_temp': 'float',
            'air_temp': 'float',
            'air_humidity': 'float'
        },
        'image_path': 'string',  # Optional
        'confidence_score': 'float'
    }
    
    WEATHER_DATA_SCHEMA = {
        'location': 'string',
        'timestamp': 'datetime',
        'temperature': 'float',
        'humidity': 'float',
        'pressure': 'float',
        'wind_speed': 'float',
        'precipitation': 'float',
        'weather_condition': 'string'
    }
    
    ALERT_SCHEMA = {
        'alert_id': 'string',
        'alert_type': 'string',  # disease_risk, irrigation_needed, extreme_weather
        'severity': 'string',  # low, medium, high, critical
        'message': 'string',
        'gateway_id': 'string',
        'zone': 'string',
        'timestamp': 'datetime',
        'is_resolved': 'bool',
        'resolution_timestamp': 'datetime',
        'actions_taken': 'array'
    }
    
    ANALYTICS_SCHEMA = {
        'analysis_id': 'string',
        'analysis_type': 'string',
        'start_date': 'datetime',
        'end_date': 'datetime',
        'results': 'object',
        'created_at': 'datetime'
    }


if __name__ == "__main__":
    # Test configuration
    print("MongoDB Configuration:")
    print(f"Host: {MongoDBConfig.HOST}")
    print(f"Port: {MongoDBConfig.PORT}")
    print(f"Database: {MongoDBConfig.DATABASE}")
    print(f"Connection URI: {MongoDBConfig.get_connection_uri()}")
    print(f"\nCollections: {list(MongoDBConfig.COLLECTIONS.values())}")
