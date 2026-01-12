"""
Docker Spark Processor
Runs Spark batch processing inside the Docker Spark container
"""

import os
import sys
import subprocess
import json
from pathlib import Path

# Fix UTF-8 encoding for Windows
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')
    sys.stderr.reconfigure(encoding='utf-8')


def copy_script_to_container():
    """Copy the Spark processing script and dependencies to the Docker container"""
    container_name = "smart-agriculture-spark-master"
    
    print("📦 Copying Spark script to container...")
    
    # Copy the entire src directory (includes all modules)
    result = subprocess.run(
        ['docker', 'cp', 'src', f'{container_name}:/opt/spark-apps/'],
        capture_output=True,
        text=True
    )
    
    if result.returncode != 0:
        print(f"❌ Failed to copy src: {result.stderr}")
        return False
    
    # Copy the config directory
    result = subprocess.run(
        ['docker', 'cp', 'config', f'{container_name}:/opt/spark-apps/'],
        capture_output=True,
        text=True
    )
    
    if result.returncode != 0:
        print(f"❌ Failed to copy script: {result.stderr}")
        return False
    
    print("✅ Script copied successfully")
    return True


def run_spark_in_docker():
    """Run Spark processing inside Docker container"""
    container_name = "smart-agriculture-spark-master"
    
    print("\n🚀 Starting Spark batch processing in Docker...")
    print("=" * 60)
    
    # Check if container is running
    result = subprocess.run(
        ['docker', 'ps', '--filter', f'name={container_name}', '--format', '{{.Names}}'],
        capture_output=True,
        text=True
    )
    
    if container_name not in result.stdout:
        print(f"❌ Container {container_name} is not running")
        print("💡 Start it with: docker-compose up -d spark-master")
        return False
    
    # Copy script to container
    if not copy_script_to_container():
        return False
    
    # Run spark-submit inside container
    print("\n⚙️  Running Spark job...")
    print("   (This may take 2-3 minutes...)")
    print()
    
    cmd = [
        'docker', 'exec', '-e', 'PYTHONPATH=/opt/spark-apps', container_name,
        '/opt/spark/bin/spark-submit',
        '--master', 'local[*]',
        '--conf', 'spark.driver.memory=2g',
        '--conf', 'spark.executor.memory=2g',
        '--conf', 'spark.sql.adaptive.enabled=true',
        '/opt/spark-apps/src/processing/spark_batch_processor.py',
        '--hdfs-host', 'hdfs://namenode:9000',
        '--input-base', '/smart_ag/landing',
        '--output-base', '/smart_ag/processed'
    ]
    
    result = subprocess.run(
        cmd,
        capture_output=False,  # Show output in real-time
        text=True
    )
    
    if result.returncode == 0:
        print("\n" + "=" * 60)
        print("✅ Spark processing completed successfully!")
        print("=" * 60)
        return True
    else:
        print("\n" + "=" * 60)
        print("❌ Spark processing failed")
        print("=" * 60)
        return False


def verify_output():
    """Verify that output was created in HDFS"""
    print("\n🔍 Verifying output in HDFS...")
    
    result = subprocess.run(
        ['docker', 'exec', 'smart-agriculture-namenode', 'hdfs', 'dfs', '-ls', '/smart_ag/processed'],
        capture_output=True,
        text=True
    )
    
    if result.returncode == 0:
        print("\n📂 Output directories in HDFS:")
        print(result.stdout)
        return True
    else:
        print("⚠️  No output found yet")
        return False


def main():
    """Main execution"""
    print("=" * 60)
    print("  SPARK BATCH PROCESSOR (Docker Mode)")
    print("=" * 60)
    print()
    
    # Check if Spark container is running
    print("🔍 Checking Docker containers...")
    
    containers = subprocess.run(
        ['docker', 'ps', '--format', '{{.Names}}'],
        capture_output=True,
        text=True
    )
    
    required = ['smart-agriculture-spark-master', 'smart-agriculture-namenode']
    missing = []
    
    for container in required:
        if container not in containers.stdout:
            missing.append(container)
    
    if missing:
        print(f"❌ Missing containers: {', '.join(missing)}")
        print("\n💡 Start them with:")
        print("   docker-compose up -d spark-master namenode datanode")
        return 1
    
    print("✅ All required containers are running")
    
    # Run Spark processing
    success = run_spark_in_docker()
    
    if success:
        verify_output()
        return 0
    else:
        return 1


if __name__ == "__main__":
    sys.exit(main())
