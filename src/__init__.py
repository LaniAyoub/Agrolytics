"""
Smart Agriculture Monitoring System
Package initialization
"""

__version__ = "1.0.0"
__author__ = "Ayoub"
__description__ = "Big Data Smart Agriculture Monitoring System"

# Make config accessible
from config import SystemConfig, MongoDBConfig, SparkConfig, HDFSConfig

__all__ = ['SystemConfig', 'MongoDBConfig', 'SparkConfig', 'HDFSConfig']
