"""
HDFS Uploader for Windows + Docker
Wrapper that uses Docker commands to upload files to HDFS
"""

import os
import sys
import json
import subprocess
import shutil
from pathlib import Path
from datetime import datetime
import argparse

# Fix Windows console encoding for emojis
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')


class DockerHDFSUploader:
    """Upload files to Docker HDFS using Docker commands"""
    
    def __init__(self,
                 source_dir="data/raw/nasa_batches",
                 hdfs_base="/smart_ag/landing",
                 archive_dir="data/archive/hdfs_uploaded",
                 container_name="smart-agriculture-namenode"):
        """
        Initialize Docker HDFS uploader
        
        Args:
            source_dir: Local directory containing files to upload
            hdfs_base: Base HDFS path
            archive_dir: Archive directory for uploaded files
            container_name: Docker container name
        """
        self.source_dir = Path(source_dir)
        self.hdfs_base = hdfs_base
        self.archive_dir = Path(archive_dir)
        self.container_name = container_name
        
        # Create directories
        self.source_dir.mkdir(parents=True, exist_ok=True)
        self.archive_dir.mkdir(parents=True, exist_ok=True)
    
    def partition_file_by_date(self, file_path):
        """
        Partition file by date from records
        Returns dict: {date: [records]}
        """
        partitions = {}
        
        try:
            with open(file_path, 'r') as f:
                for line in f:
                    if line.strip():
                        record = json.loads(line)
                        data_date = record.get('data_date', '')
                        
                        if data_date:
                            if data_date not in partitions:
                                partitions[data_date] = []
                            partitions[data_date].append(record)
        except Exception as e:
            print(f"    ✗ Error reading {file_path}: {e}")
            return {}
        
        return partitions
    
    def upload_to_hdfs_docker(self, local_file, hdfs_path):
        """
        Upload file to HDFS using Docker commands
        
        Steps:
        1. Copy file to Docker container
        2. Use hdfs dfs -put inside container
        3. Clean up temp file in container
        """
        try:
            # Create temp filename
            temp_name = f"/tmp/upload_{Path(local_file).name}"
            
            # Step 1: Copy to container
            print(f"    → Copying to container...")
            result = subprocess.run(
                ['docker', 'cp', str(local_file), f"{self.container_name}:{temp_name}"],
                capture_output=True,
                text=True
            )
            
            if result.returncode != 0:
                print(f"    ✗ Failed to copy to container: {result.stderr}")
                return False
            
            # Step 2: Create HDFS directory if needed
            hdfs_dir = os.path.dirname(hdfs_path)
            subprocess.run(
                ['docker', 'exec', self.container_name, 'hdfs', 'dfs', '-mkdir', '-p', hdfs_dir],
                capture_output=True
            )
            
            # Step 3: Upload to HDFS
            print(f"    → Uploading to HDFS: {hdfs_path}")
            result = subprocess.run(
                ['docker', 'exec', self.container_name, 'hdfs', 'dfs', '-put', '-f', temp_name, hdfs_path],
                capture_output=True,
                text=True
            )
            
            if result.returncode != 0:
                print(f"    ✗ Failed to upload to HDFS: {result.stderr}")
                return False
            
            # Step 4: Clean up temp file
            subprocess.run(
                ['docker', 'exec', self.container_name, 'rm', temp_name],
                capture_output=True
            )
            
            print(f"    ✓ Uploaded successfully")
            return True
            
        except Exception as e:
            print(f"    ✗ Upload error: {e}")
            return False
    
    def upload_batch(self, dry_run=False):
        """Upload all batch files with date partitioning"""
        
        # Find all JSON files
        json_files = list(self.source_dir.glob("*.json"))
        
        if not json_files:
            print(f"📭 No files found in {self.source_dir}")
            return
        
        print(f"\n📂 Found {len(json_files)} file(s) to upload")
        
        uploaded_count = 0
        error_count = 0
        
        for json_file in json_files:
            print(f"\n📄 Processing: {json_file.name}")
            
            # Partition by date
            partitions = self.partition_file_by_date(json_file)
            
            if not partitions:
                print(f"    ⚠ No valid records found, skipping")
                error_count += 1
                continue
            
            print(f"    Found {len(partitions)} date partition(s)")
            
            # Upload each partition
            for data_date, records in partitions.items():
                # Parse date - try both formats
                try:
                    # Try YYYYMMDD format first
                    if len(data_date) == 8 and data_date.isdigit():
                        dt = datetime.strptime(data_date, '%Y%m%d')
                    else:
                        # Try YYYY-MM-DD format
                        dt = datetime.strptime(data_date, '%Y-%m-%d')
                    
                    year = dt.strftime('%Y')
                    month = dt.strftime('%m')
                    day = dt.strftime('%d')
                except Exception as e:
                    print(f"    ✗ Invalid date format: {data_date}")
                    error_count += 1
                    continue
                
                # Create partitioned path
                partition_path = f"year={year}/month={month}/day={day}"
                hdfs_dir = f"{self.hdfs_base}/{partition_path}"
                filename = f"{json_file.stem}_{data_date}.json"
                hdfs_file = f"{hdfs_dir}/{filename}"
                
                print(f"    📅 Date: {data_date} ({len(records)} records)")
                print(f"    📍 HDFS: {hdfs_file}")
                
                if dry_run:
                    print(f"    [DRY RUN] Would upload to {hdfs_file}")
                    continue
                
                # Create temp file with partitioned records
                temp_file = self.source_dir / f"temp_{data_date}_{json_file.name}"
                try:
                    with open(temp_file, 'w') as f:
                        for record in records:
                            f.write(json.dumps(record) + '\n')
                    
                    # Upload to HDFS
                    success = self.upload_to_hdfs_docker(temp_file, hdfs_file)
                    
                    # Clean up temp file
                    temp_file.unlink()
                    
                    if success:
                        uploaded_count += 1
                    else:
                        error_count += 1
                        
                except Exception as e:
                    print(f"    ✗ Error: {e}")
                    error_count += 1
                    if temp_file.exists():
                        temp_file.unlink()
            
            # Archive original file if upload successful
            if not dry_run and uploaded_count > 0:
                archive_path = self.archive_dir / json_file.name
                shutil.move(str(json_file), str(archive_path))
                print(f"    ✓ Archived to: {archive_path}")
        
        # Summary
        print(f"\n{'=' * 60}")
        print(f"📊 Upload Summary:")
        print(f"   ✓ Uploaded: {uploaded_count} partition(s)")
        print(f"   ✗ Errors: {error_count}")
        print(f"{'=' * 60}")
        
        return uploaded_count > 0
    
    def verify_upload(self):
        """Verify files were uploaded to HDFS"""
        print(f"\n🔍 Verifying HDFS contents...")
        
        try:
            result = subprocess.run(
                ['docker', 'exec', self.container_name, 'hdfs', 'dfs', '-ls', '-R', self.hdfs_base],
                capture_output=True,
                text=True
            )
            
            if result.returncode == 0:
                print(result.stdout)
                return True
            else:
                print(f"✗ Verification failed: {result.stderr}")
                return False
        except Exception as e:
            print(f"✗ Error: {e}")
            return False


def main():
    """Main execution"""
    parser = argparse.ArgumentParser(description='Upload data to Docker HDFS')
    parser.add_argument('--source', default='data/raw/nasa_batches',
                       help='Source directory')
    parser.add_argument('--hdfs-base', default='/smart_ag/landing',
                       help='Base HDFS path')
    parser.add_argument('--archive', default='data/archive/hdfs_uploaded',
                       help='Archive directory')
    parser.add_argument('--container', default='smart-agriculture-namenode',
                       help='Docker container name')
    parser.add_argument('--dry-run', action='store_true',
                       help='Dry run - show what would be uploaded')
    parser.add_argument('--verify', action='store_true',
                       help='Verify upload after completion')
    
    args = parser.parse_args()
    
    print("=" * 60)
    print("DOCKER HDFS UPLOADER")
    print("=" * 60)
    
    uploader = DockerHDFSUploader(
        source_dir=args.source,
        hdfs_base=args.hdfs_base,
        archive_dir=args.archive,
        container_name=args.container
    )
    
    success = uploader.upload_batch(dry_run=args.dry_run)
    
    if success and args.verify and not args.dry_run:
        uploader.verify_upload()
    
    return 0 if success else 1


if __name__ == "__main__":
    sys.exit(main())
