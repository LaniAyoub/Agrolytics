"""
System Configuration
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Import configuration classes from individual modules
from config.mongodb_config import MongoDBConfig
from config.spark_config import SparkConfig
from config.hdfs_config import HDFSConfig

# Make them available for import
__all__ = [
    'SystemConfig',
    'MongoDBConfig',
    'SparkConfig',
    'HDFSConfig',
    'GatewayConfig',
    'AlertThresholds',
    'WeatherAPIConfig'
]


class SystemConfig:
    """System-wide Configuration"""
    
    # Timezone
    TIMEZONE = os.getenv('TIMEZONE', 'UTC')
    DATE_FORMAT = os.getenv('DATE_FORMAT', '%Y-%m-%d %H:%M:%S')
    
    # Logging
    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
    LOG_FILE = os.getenv('LOG_FILE', './logs/application.log')
    
    # Data Paths
    DATA_RAW_PATH = os.getenv('DATA_RAW_PATH', './data/raw')
    DATA_PROCESSED_PATH = os.getenv('DATA_PROCESSED_PATH', './data/processed')
    DATA_KAGGLE_PATH = os.getenv('DATA_KAGGLE_PATH', './data/kaggle')
    DATA_MONGODB_PATH = os.getenv('DATA_MONGODB_PATH', './data/mongodb')


class GatewayConfig:
    """Edge Gateway Configuration"""
    
    GATEWAY_ID = os.getenv('GATEWAY_ID', 'gateway_001')
    GATEWAY_LOCATION = os.getenv('GATEWAY_LOCATION', 'Farm_A')
    SENSOR_COLLECTION_INTERVAL = int(os.getenv('SENSOR_COLLECTION_INTERVAL', '300'))  # seconds
    
    # Sensor Types
    SENSOR_TYPES = [
        'soil_moisture',
        'soil_temperature',
        'soil_ph',
        'air_temperature',
        'air_humidity',
        'light_intensity'
    ]


class AlertThresholds:
    """Alert Threshold Configuration"""
    
    # Soil Thresholds
    SOIL_MOISTURE_MIN = float(os.getenv('SOIL_MOISTURE_MIN', '20'))
    SOIL_MOISTURE_MAX = float(os.getenv('SOIL_MOISTURE_MAX', '80'))
    SOIL_TEMP_MIN = float(os.getenv('SOIL_TEMP_MIN', '10'))
    SOIL_TEMP_MAX = float(os.getenv('SOIL_TEMP_MAX', '35'))
    SOIL_PH_MIN = float(os.getenv('SOIL_PH_MIN', '5.5'))
    SOIL_PH_MAX = float(os.getenv('SOIL_PH_MAX', '7.5'))
    
    # Air Thresholds
    AIR_TEMP_MIN = float(os.getenv('AIR_TEMP_MIN', '5'))
    AIR_TEMP_MAX = float(os.getenv('AIR_TEMP_MAX', '40'))
    AIR_HUMIDITY_MIN = float(os.getenv('AIR_HUMIDITY_MIN', '30'))
    AIR_HUMIDITY_MAX = float(os.getenv('AIR_HUMIDITY_MAX', '90'))
    
    @classmethod
    def check_threshold(cls, sensor_type, value):
        """Check if sensor value is within acceptable range"""
        thresholds = {
            'soil_moisture': (cls.SOIL_MOISTURE_MIN, cls.SOIL_MOISTURE_MAX),
            'soil_temperature': (cls.SOIL_TEMP_MIN, cls.SOIL_TEMP_MAX),
            'soil_ph': (cls.SOIL_PH_MIN, cls.SOIL_PH_MAX),
            'air_temperature': (cls.AIR_TEMP_MIN, cls.AIR_TEMP_MAX),
            'air_humidity': (cls.AIR_HUMIDITY_MIN, cls.AIR_HUMIDITY_MAX)
        }
        
        if sensor_type not in thresholds:
            return True, None
        
        min_val, max_val = thresholds[sensor_type]
        
        if value < min_val:
            return False, f"{sensor_type} too low: {value} < {min_val}"
        elif value > max_val:
            return False, f"{sensor_type} too high: {value} > {max_val}"
        
        return True, None


class WeatherAPIConfig:
    """Weather API Configuration"""
    
    API_ENABLED = os.getenv('WEATHER_API_ENABLED', 'false').lower() == 'true'
    API_KEY = os.getenv('OPENWEATHER_API_KEY', '')
    API_BASE_URL = 'https://api.openweathermap.org/data/2.5'
    
    @classmethod
    def is_configured(cls):
        """Check if Weather API is properly configured"""
        return cls.API_ENABLED and bool(cls.API_KEY)


if __name__ == "__main__":
    print("System Configuration Test:")
    print(f"Timezone: {SystemConfig.TIMEZONE}")
    print(f"Log Level: {SystemConfig.LOG_LEVEL}")
    print(f"Gateway ID: {GatewayConfig.GATEWAY_ID}")
    print(f"Weather API Enabled: {WeatherAPIConfig.is_configured()}")
    
    # Test threshold checking
    is_valid, msg = AlertThresholds.check_threshold('soil_moisture', 15)
    print(f"\nThreshold Test - Soil Moisture 15%: Valid={is_valid}, Message={msg}")
