"""
HDFS Configuration
"""
import os
import socket
from dotenv import load_dotenv

load_dotenv()


class HDFSConfig:
    """HDFS Configuration Settings"""
    
    # Hadoop Home
    HADOOP_HOME = os.getenv('HADOOP_HOME', 'C:/hadoop')
    
    @staticmethod
    def _detect_namenode_host():
        """Detect if we're running in Docker or localhost"""
        # Check environment variable first
        env_host = os.getenv('HDFS_NAMENODE_HOST')
        if env_host:
            return env_host
        
        # Try to resolve 'namenode' (Docker environment)
        try:
            socket.gethostbyname('namenode')
            return 'namenode'
        except socket.gaierror:
            pass
        
        # Fall back to localhost
        return 'localhost'
    
    # HDFS Connection
    NAMENODE_HOST = _detect_namenode_host.__func__()
    NAMENODE_PORT = int(os.getenv('HDFS_NAMENODE_PORT', '9000'))
    WEBHDFS_PORT = int(os.getenv('HDFS_WEBHDFS_PORT', '50070'))
    
    # HDFS Base Path
    BASE_PATH = os.getenv('HDFS_BASE_PATH', '/smart-agriculture')
    
    # HDFS Directory Structure
    HDFS_PATHS = {
        'raw': f'{os.getenv("HDFS_BASE_PATH", "/smart-agriculture")}/raw',
        'processed': f'{os.getenv("HDFS_BASE_PATH", "/smart-agriculture")}/processed',
        'staging': f'{os.getenv("HDFS_BASE_PATH", "/smart-agriculture")}/staging',
        'archive': f"{os.getenv('HDFS_BASE_PATH', '/smart-agriculture')}/archive",
        'logs': f"{os.getenv('HDFS_BASE_PATH', '/smart-agriculture')}/logs",
        'metadata': f"{os.getenv('HDFS_BASE_PATH', '/smart-agriculture')}/metadata"
    }
    
    # WebHDFS Configuration
    WEBHDFS_HOST = os.getenv('HDFS_NAMENODE_HOST', 'localhost')
    WEBHDFS_PORT = int(os.getenv('HDFS_WEBHDFS_PORT', '50070'))
    
    @classmethod
    def get_hdfs_uri(cls):
        """Generate HDFS connection URI"""
        return f"hdfs://{cls.NAMENODE_HOST}:{cls.NAMENODE_PORT}"
    
    @classmethod
    def get_webhdfs_url(cls):
        """Generate WebHDFS URL"""
        return f"http://{cls.NAMENODE_HOST}:{cls.WEBHDFS_PORT}/webhdfs/v1"
    
    # Directory Structure in HDFS
    HDFS_PATHS = {
        'base': '/smart-agriculture',
        'raw': '/smart-agriculture/raw',
        'processed': '/smart-agriculture/processed',
        'sensor_data': '/smart-agriculture/sensor_data',
        'disease_data': '/smart-agriculture/disease_data',
        'weather_data': '/smart-agriculture/weather_data',
        'analytics': '/smart-agriculture/analytics',
        'logs': '/smart-agriculture/logs',
        'checkpoints': '/smart-agriculture/checkpoints'
    }
    
    # HDFS Configuration
    HDFS_REPLICATION_FACTOR = 3
    HDFS_BLOCK_SIZE = 128  # MB
    
    @classmethod
    def get_hdfs_path(cls, path_type):
        """Get HDFS path for specific data type"""
        base_path = os.getenv('HDFS_BASE_PATH', '/smart-agriculture')
        paths = {
            'raw': f"{base_path}/raw",
            'processed': f"{base_path}/processed",
            'staging': f"{base_path}/staging",
            'archive': f"{base_path}/archive"
        }
        return paths.get(path_type, cls.BASE_PATH)


if __name__ == "__main__":
    # Test configuration
    print("HDFS Configuration:")
    print(f"NameNode: {HDFSConfig.NAMENODE_HOST}:{HDFSConfig.NAMENODE_PORT}")
    print(f"WebHDFS Port: {HDFSConfig.WEBHDFS_PORT}")
    print(f"Base Path: {HDFSConfig.BASE_PATH}")
    print(f"\nDirectories: {list(HDFSConfig.DIRECTORIES.values())}")
