# 🚀 Quick Reference - Smart Agriculture Pipeline

## Common Commands Cheat Sheet

### 🏃 Quick Start (Complete Pipeline)

```powershell
# Run entire pipeline once
python scripts/pipeline_orchestrator.py --mode once

# Run continuously (every hour)
python scripts/pipeline_orchestrator.py --mode continuous --interval 1
```

---

## 📡 Component Commands

### 1. NASA Data Producer

```powershell
# Generate one batch
python src/ingestion/nasa_producer.py --mode once

# Generate continuously
python src/ingestion/nasa_producer.py --mode continuous --interval 1

# Disable MongoDB upload
python src/ingestion/nasa_producer.py --mode once --no-mongodb

# Test MongoDB connection
python src/ingestion/nasa_producer.py --test-connection
```

**Output Location:** `data/raw/nasa_batches/`

---

### 2. HDFS Uploader

```powershell
# Upload all batches to HDFS
python src/ingestion/hdfs_uploader.py

# Dry run (test without uploading)
python src/ingestion/hdfs_uploader.py --dry-run

# Don't archive after upload
python src/ingestion/hdfs_uploader.py --no-archive

# List HDFS contents
python src/ingestion/hdfs_uploader.py --list

# Verify specific file
python src/ingestion/hdfs_uploader.py --verify "data/raw/nasa_batches/farm_batch_historical_abc123.json"

# Custom source directory
python src/ingestion/hdfs_uploader.py --source "custom/path" --hdfs-base "/custom/hdfs/path"
```

**HDFS Location:** `/smart_ag/landing/year=*/month=*/day=*/`

---

### 3. Spark Batch Processor

```powershell
# Run Spark job
python src/processing/spark_batch_processor.py

# Or use spark-submit
spark-submit --master local[*] --driver-memory 2g --executor-memory 4g src/processing/spark_batch_processor.py

# With custom paths
python src/processing/spark_batch_processor.py --hdfs-host "hdfs://2577ab753fc1:8020" --input-base "/smart_ag/landing" --output-base "/smart_ag/processed"
```

**Output Location:** `/smart_ag/processed/`

---

### 4. MongoDB Sync

```powershell
# Sync all collections
python src/sync/mongodb_sync.py

# Skip index creation
python src/sync/mongodb_sync.py --no-indexes

# Test connection
python src/sync/mongodb_sync.py --test-connection

# Custom HDFS path
python src/sync/mongodb_sync.py --hdfs-base "/custom/processed/path"
```

**MongoDB Collections:**
- `city_stats`
- `disease_reports`
- `active_alerts`
- `advanced_analytics`

---

## 🔍 Monitoring Commands

### HDFS

```powershell
# List all smart_ag data
hdfs dfs -ls -R /smart_ag

# List landing zone
hdfs dfs -ls /smart_ag/landing/year=*/month=*/day=*

# List processed zone
hdfs dfs -ls /smart_ag/processed

# Count records in landing zone
hdfs dfs -cat /smart_ag/landing/year=*/month=*/day=*/*.json | find /c /v ""

# View sample data
hdfs dfs -cat /smart_ag/landing/year=2024/month=01/day=15/*.json | select -First 5

# Check HDFS status
hdfs dfsadmin -report
```

### Local Files

```powershell
# List NASA batches
dir data\raw\nasa_batches\*.json

# List archived files
dir data\archive\nasa\*.json
dir data\archive\hdfs_uploaded\*.json

# Count records in local batch
Get-Content "data\raw\nasa_batches\farm_batch_*.json" | Measure-Object -Line
```

### MongoDB

```powershell
# Test connection
python scripts/pipeline_orchestrator.py --test-connection

# Using Python
python -c "from config.mongodb_atlas_config import MongoDBAtlasConfig; MongoDBAtlasConfig.test_connection()"
```

---

## 🛠️ Maintenance Commands

### Clean Up

```powershell
# Remove old local batches (after archiving)
Remove-Item data\raw\nasa_batches\*.json

# Remove old archives (older than 30 days)
Get-ChildItem data\archive\* -Recurse -File | Where-Object {$_.LastWriteTime -lt (Get-Date).AddDays(-30)} | Remove-Item

# Clean HDFS old partitions (example: data older than 90 days)
hdfs dfs -rm -r /smart_ag/landing/year=2023

# Clean MongoDB old data
# Use MongoDB Compass or shell to delete old documents
```

### Backup

```powershell
# Backup configuration files
Copy-Item config\*.py backup\config\

# Backup HDFS data
hdfs dfs -get /smart_ag backup\hdfs_backup\

# Export MongoDB data
mongodump --uri="mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/smart_agriculture" --out backup\mongodb_backup\
```

---

## 🐛 Debugging Commands

### Verbose Output

```powershell
# Run with Python verbose mode
python -v src/ingestion/nasa_producer.py --mode once

# Spark with verbose logging
spark-submit --verbose --master local[*] src/processing/spark_batch_processor.py

# HDFS with debug
hdfs dfs -ls -R /smart_ag 2>&1 | Tee-Object debug_hdfs.log
```

### Check Logs

```powershell
# View Spark logs
Get-Content $env:SPARK_HOME\logs\*.out -Tail 100

# View Hadoop logs
Get-Content $env:HADOOP_HOME\logs\*.log -Tail 100
```

### Test Individual Components

```powershell
# Test NASA API
python -c "import requests; r = requests.get('https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M&community=AG&longitude=10.1815&latitude=36.8065&start=20240101&end=20240107&format=JSON'); print(r.status_code)"

# Test OpenStreetMap API
python -c "import requests; r = requests.get('https://nominatim.openstreetmap.org/search?city=Tunis&country=Tunisia&format=json', headers={'User-Agent': 'Test/1.0'}); print(r.json())"

# Test HDFS connection
hdfs dfs -ls /

# Test MongoDB connection
python -c "from pymongo import MongoClient; import certifi; c = MongoClient('mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/', tlsCAFile=certifi.where()); print(c.list_database_names())"
```

---

## ⚙️ Configuration Files

### Edit MongoDB Config

```powershell
notepad config\mongodb_atlas_config.py
```

### Edit Spark Config

```powershell
notepad config\spark_config.py
```

### Edit HDFS Config

```powershell
notepad config\hdfs_config.py
```

---

## 📊 Data Flow Verification

### Complete Pipeline Check

```powershell
# 1. Check if data produced
dir data\raw\nasa_batches\*.json

# 2. Check if uploaded to HDFS
hdfs dfs -ls /smart_ag/landing/year=*/month=*/day=*

# 3. Check if Spark processed
hdfs dfs -ls /smart_ag/processed

# 4. Check if synced to MongoDB
python -c "from pymongo import MongoClient; import certifi; c = MongoClient('mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/', tlsCAFile=certifi.where()); db = c['smart_agriculture']; print('City Stats:', db.city_stats.count_documents({})); print('Disease Reports:', db.disease_reports.count_documents({})); print('Alerts:', db.active_alerts.count_documents({}))"
```

---

## 🔧 Environment Setup

### First-Time Setup

```powershell
# 1. Create virtual environment
python -m venv venv
.\venv\Scripts\Activate.ps1

# 2. Install dependencies
pip install -r requirements.txt

# 3. Create directories
mkdir data\raw\nasa_batches
mkdir data\archive\nasa
mkdir data\archive\hdfs_uploaded

# 4. Test connections
python scripts\pipeline_orchestrator.py --test-connection

# 5. Initialize HDFS directories
hdfs dfs -mkdir -p /smart_ag/landing
hdfs dfs -mkdir -p /smart_ag/processed
```

### Update Dependencies

```powershell
# Update pip
python -m pip install --upgrade pip

# Update all packages
pip install --upgrade -r requirements.txt

# Or specific packages
pip install --upgrade pyspark pymongo
```

---

## 📅 Scheduling

### Windows Task Scheduler

```powershell
# Create scheduled task (run daily at 2 AM)
$action = New-ScheduledTaskAction -Execute "python" -Argument "C:\Users\ayoub\OneDrive\Desktop\big data\scripts\pipeline_orchestrator.py --mode once"
$trigger = New-ScheduledTaskTrigger -Daily -At 2am
Register-ScheduledTask -Action $action -Trigger $trigger -TaskName "SmartAgPipeline" -Description "Daily Smart Agriculture pipeline run"

# List scheduled tasks
Get-ScheduledTask | Where-Object {$_.TaskName -like "*SmartAg*"}

# Remove scheduled task
Unregister-ScheduledTask -TaskName "SmartAgPipeline" -Confirm:$false
```

### Using Continuous Mode

```powershell
# Run continuously in background
Start-Process python -ArgumentList "scripts\pipeline_orchestrator.py --mode continuous --interval 1" -WindowStyle Hidden

# Or run in a dedicated terminal
python scripts\pipeline_orchestrator.py --mode continuous --interval 1
```

---

## 💡 Pro Tips

### Optimize Performance

```powershell
# Increase Spark memory for large datasets
spark-submit --master local[*] --driver-memory 4g --executor-memory 8g src/processing/spark_batch_processor.py

# Process specific date range
# (Edit script to filter by date_date column)
```

### Parallel Processing

```powershell
# Run multiple producers in parallel (different cities)
Start-Job -ScriptBlock {python src/ingestion/nasa_producer.py --mode once}

# Check jobs
Get-Job

# Get job results
Receive-Job -Id 1
```

### Data Quality Checks

```powershell
# Count records per city
hdfs dfs -cat /smart_ag/processed/city_stats/*.json | python -c "import sys, json; data = [json.loads(l) for l in sys.stdin]; print({d['city']:1 for d in data})"

# Check for missing data
hdfs dfs -ls /smart_ag/landing/year=2024/month=* | findstr /v "day="
```

---

## 🆘 Emergency Commands

### Stop Everything

```powershell
# Stop Python processes
Get-Process python | Stop-Process -Force

# Stop Spark jobs
$env:SPARK_HOME\sbin\stop-all.sh

# Stop HDFS
$env:HADOOP_HOME\sbin\stop-dfs.sh
```

### Recover from Errors

```powershell
# Re-upload failed batches
python src/ingestion/hdfs_uploader.py --source data\archive\hdfs_uploaded --no-archive

# Reprocess specific date
# (Temporarily modify Spark script to filter by date)
python src/processing/spark_batch_processor.py

# Resync to MongoDB
python src/sync/mongodb_sync.py
```

---

## 📞 Quick Help

```powershell
# Get help for any script
python scripts/pipeline_orchestrator.py --help
python src/ingestion/nasa_producer.py --help
python src/ingestion/hdfs_uploader.py --help
python src/processing/spark_batch_processor.py --help
python src/sync/mongodb_sync.py --help
```

---

**Last Updated:** January 2025
**Version:** 2.0
