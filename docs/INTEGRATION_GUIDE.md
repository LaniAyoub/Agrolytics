# 🌾 Smart Agriculture Pipeline - Integration Guide

## Overview

This integrated pipeline combines your existing NASA POWER API workflow with a professional project structure. The system collects agricultural data from NASA APIs, processes it through Hadoop/Spark, and stores results in MongoDB Atlas.

## 📋 Table of Contents

- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Components](#components)
- [Usage Examples](#usage-examples)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)

---

## 🏗️ Architecture

```
┌─────────────────┐
│  NASA POWER API │
└────────┬────────┘
         │ (1) Data Producer
         ▼
┌─────────────────┐
│ Local JSON      │
│ Batches         │
└────────┬────────┘
         │ (2) HDFS Uploader
         ▼
┌─────────────────┐
│ HDFS Landing    │
│ /smart_ag/      │
│ landing/        │
└────────┬────────┘
         │ (3) Spark Processing
         ▼
┌─────────────────┐
│ HDFS Processed  │
│ /smart_ag/      │
│ processed/      │
└────────┬────────┘
         │ (4) MongoDB Sync
         ▼
┌─────────────────┐
│ MongoDB Atlas   │
│ Collections     │
└─────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

1. **Python 3.8+** installed
2. **Hadoop HDFS** running (your namenode: `hdfs://2577ab753fc1:8020`)
3. **Apache Spark** installed and in PATH
4. **MongoDB Atlas** account (already configured)

### Installation

```powershell
# 1. Install Python dependencies
pip install -r requirements.txt

# 2. Verify HDFS connection
hdfs dfs -ls /

# 3. Test MongoDB Atlas connection
python scripts/pipeline_orchestrator.py --test-connection
```

### Run Complete Pipeline

```powershell
# Run pipeline once
python scripts/pipeline_orchestrator.py --mode once

# Run continuously (every 1 hour)
python scripts/pipeline_orchestrator.py --mode continuous --interval 1
```

---

## 🔧 Components

### 1. NASA Data Producer

**File:** `src/ingestion/nasa_producer.py`

**Purpose:** Fetches 4 weeks of historical agricultural data from NASA POWER API

**Features:**
- ✅ Collects temperature, humidity, soil moisture, precipitation
- ✅ Covers 4 Tunisian cities (Tunis, Sousse, Sfax, Tabarka)
- ✅ Disease detection logic (Fungal Infection, Drought Stress, Root Rot)
- ✅ Saves to local JSON files (JSONL format)
- ✅ Optional MongoDB Atlas upload

**Usage:**

```powershell
# Run once
python src/ingestion/nasa_producer.py --mode once

# Run continuously
python src/ingestion/nasa_producer.py --mode continuous --interval 1

# Test MongoDB connection
python src/ingestion/nasa_producer.py --test-connection

# Save to MongoDB directly
python src/ingestion/nasa_producer.py --mode once
```

**Output:**
- Files: `data/raw/nasa_batches/farm_batch_historical_*.json`
- Format: JSON Lines (one record per line)
- Archives: `data/archive/nasa/`

---

### 2. HDFS Uploader

**File:** `src/ingestion/hdfs_uploader.py`

**Purpose:** Upload JSON batches to HDFS with date partitioning

**Features:**
- ✅ Automatic date partitioning (`year=YYYY/month=MM/day=DD`)
- ✅ Windows-compatible (replaces bash script)
- ✅ Archives files after upload
- ✅ Dry-run mode for testing

**Usage:**

```powershell
# Upload all files in source directory
python src/ingestion/hdfs_uploader.py

# Dry run (test without uploading)
python src/ingestion/hdfs_uploader.py --dry-run

# List HDFS contents
python src/ingestion/hdfs_uploader.py --list

# Verify upload
python src/ingestion/hdfs_uploader.py --verify "data/raw/nasa_batches/farm_batch_*.json"

# Custom paths
python src/ingestion/hdfs_uploader.py --source "data/raw/nasa_batches" --hdfs-base "/smart_ag/landing"
```

**HDFS Structure:**
```
/smart_ag/landing/
├── year=2024/
│   ├── month=01/
│   │   ├── day=15/
│   │   │   ├── farm_batch_historical_abc123_20240115.json
│   │   │   └── farm_batch_historical_def456_20240115.json
│   │   └── day=16/
│   └── month=02/
```

---

### 3. Spark Batch Processor

**File:** `src/processing/spark_batch_processor.py`

**Purpose:** Process raw data and generate analytics

**Features:**
- ✅ Reads partitioned data from HDFS landing zone
- ✅ Generates 4 output datasets:
  - **City Statistics**: Daily aggregates per city
  - **Disease Reports**: Disease occurrence patterns
  - **Active Alerts**: High-risk situations
  - **Advanced Analytics**: Correlations and trends
- ✅ Writes compressed JSON to HDFS

**Usage:**

```powershell
# Run Spark job directly
python src/processing/spark_batch_processor.py

# With custom paths
python src/processing/spark_batch_processor.py --hdfs-host "hdfs://2577ab753fc1:8020" --input-base "/smart_ag/landing" --output-base "/smart_ag/processed"

# Or use spark-submit
spark-submit --master local[*] --driver-memory 2g --executor-memory 4g src/processing/spark_batch_processor.py
```

**Output Collections:**
```
/smart_ag/processed/
├── city_stats/          # Daily city-level statistics
├── disease_reports/     # Disease occurrence reports
├── active_alerts/       # High-risk alerts
└── advanced_analytics/  # Correlations and trends
```

---

### 4. MongoDB Sync

**File:** `src/sync/mongodb_sync.py`

**Purpose:** Sync processed data from HDFS to MongoDB Atlas

**Features:**
- ✅ Reads from HDFS processed zone
- ✅ Upserts to MongoDB Atlas collections
- ✅ Automatic index creation
- ✅ Handles duplicate prevention

**Usage:**

```powershell
# Sync all collections
python src/sync/mongodb_sync.py

# Skip index creation
python src/sync/mongodb_sync.py --no-indexes

# Test connection
python src/sync/mongodb_sync.py --test-connection

# Custom HDFS path
python src/sync/mongodb_sync.py --hdfs-base "/smart_ag/processed"
```

**MongoDB Collections:**
- `city_stats`: Daily statistics per city
- `disease_reports`: Disease patterns
- `active_alerts`: Unresolved alerts
- `advanced_analytics`: Statistical correlations
- `nasa_raw_data`: Raw NASA data (if saved)

---

### 5. Pipeline Orchestrator

**File:** `scripts/pipeline_orchestrator.py`

**Purpose:** Run the complete end-to-end pipeline

**Features:**
- ✅ Runs all 4 steps in sequence
- ✅ Error handling and recovery
- ✅ Detailed logging
- ✅ Continuous mode support

**Usage:**

```powershell
# Run complete pipeline once
python scripts/pipeline_orchestrator.py --mode once

# Run continuously every 2 hours
python scripts/pipeline_orchestrator.py --mode continuous --interval 2

# Save raw data to MongoDB
python scripts/pipeline_orchestrator.py --mode once --save-raw-to-mongodb

# Test MongoDB connection
python scripts/pipeline_orchestrator.py --test-connection
```

**Pipeline Steps:**
1. **Data Production**: Fetch from NASA POWER API
2. **HDFS Upload**: Upload with partitioning
3. **Spark Processing**: Generate analytics
4. **MongoDB Sync**: Upload to Atlas

---

## ⚙️ Configuration

### MongoDB Atlas

**File:** `config/mongodb_atlas_config.py`

**Connection String:**
```python
ATLAS_URI = "mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/"
DATABASE = "smart_agriculture"
```

**Environment Variables (Optional):**
```powershell
# Create .env file
echo "MONGODB_ATLAS_URI=mongodb+srv://..." > .env
echo "MONGODB_DATABASE=smart_agriculture" >> .env
```

### HDFS Configuration

**Default Settings:**
- **Namenode:** `hdfs://2577ab753fc1:8020`
- **Landing Zone:** `/smart_ag/landing`
- **Processed Zone:** `/smart_ag/processed`

**Verify HDFS:**
```powershell
hdfs dfs -ls /smart_ag
```

### Spark Configuration

**File:** `src/processing/spark_batch_processor.py`

**Default Settings:**
- **Driver Memory:** 2GB
- **Executor Memory:** 4GB
- **Executor Cores:** 2
- **Adaptive Execution:** Enabled

---

## 📊 Usage Examples

### Example 1: First Time Setup

```powershell
# 1. Test connections
python scripts/pipeline_orchestrator.py --test-connection

# 2. Generate first batch
python src/ingestion/nasa_producer.py --mode once

# 3. Upload to HDFS (dry run first)
python src/ingestion/hdfs_uploader.py --dry-run
python src/ingestion/hdfs_uploader.py

# 4. Run Spark processing
python src/processing/spark_batch_processor.py

# 5. Sync to MongoDB
python src/sync/mongodb_sync.py
```

### Example 2: Daily Production Run

```powershell
# Run complete pipeline
python scripts/pipeline_orchestrator.py --mode once
```

### Example 3: Continuous Monitoring

```powershell
# Run every hour
python scripts/pipeline_orchestrator.py --mode continuous --interval 1
```

### Example 4: Manual Step-by-Step

```powershell
# Step 1: Produce data
python src/ingestion/nasa_producer.py --mode once

# Step 2: Upload to HDFS
python src/ingestion/hdfs_uploader.py

# Step 3: Process with Spark
spark-submit --master local[*] src/processing/spark_batch_processor.py

# Step 4: Sync to MongoDB
python src/sync/mongodb_sync.py
```

---

## 🔍 Monitoring & Verification

### Check HDFS Contents

```powershell
# List landing zone
hdfs dfs -ls -R /smart_ag/landing

# List processed zone
hdfs dfs -ls -R /smart_ag/processed

# Count records
hdfs dfs -cat /smart_ag/landing/year=2024/month=*/day=*/*.json | wc -l
```

### Check MongoDB Atlas

```python
from pymongo import MongoClient
import certifi

client = MongoClient(
    "mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/",
    tlsCAFile=certifi.where()
)
db = client['smart_agriculture']

# Count documents
print("City Stats:", db.city_stats.count_documents({}))
print("Disease Reports:", db.disease_reports.count_documents({}))
print("Active Alerts:", db.active_alerts.count_documents({}))

# Sample data
print("\nSample City Stat:")
print(db.city_stats.find_one())
```

### Check Local Files

```powershell
# List NASA batches
dir data\raw\nasa_batches\*.json

# List archives
dir data\archive\nasa\*.json
dir data\archive\hdfs_uploaded\*.json
```

---

## 🐛 Troubleshooting

### Issue: HDFS Connection Failed

**Error:** `Call From ... to 2577ab753fc1:8020 failed`

**Solution:**
1. Check HDFS is running: `hdfs dfsadmin -report`
2. Verify namenode in `/etc/hosts` or update `--hdfs-host` parameter
3. Test connection: `hdfs dfs -ls /`

---

### Issue: MongoDB Connection Failed

**Error:** `ServerSelectionTimeoutError`

**Solution:**
1. Verify internet connection
2. Test MongoDB Atlas connection:
   ```powershell
   python scripts/pipeline_orchestrator.py --test-connection
   ```
3. Check credentials in `config/mongodb_atlas_config.py`
4. Whitelist your IP in MongoDB Atlas dashboard

---

### Issue: Spark Job Failed

**Error:** `FileNotFoundException` or `Path does not exist`

**Solution:**
1. Verify HDFS paths exist:
   ```powershell
   hdfs dfs -ls /smart_ag/landing
   ```
2. Check if data was uploaded:
   ```powershell
   hdfs dfs -ls /smart_ag/landing/year=*/month=*/day=*
   ```
3. Run with verbose logging:
   ```powershell
   spark-submit --master local[*] --verbose src/processing/spark_batch_processor.py
   ```

---

### Issue: No Data Produced

**Error:** `No data found to process`

**Solution:**
1. Check NASA API is reachable: `curl https://power.larc.nasa.gov/api/`
2. Verify coordinates are fetched:
   ```powershell
   python -c "import requests; print(requests.get('https://nominatim.openstreetmap.org/search?city=Tunis&country=Tunisia&format=json').json())"
   ```
3. Check output directory exists: `mkdir data\raw\nasa_batches`

---

### Issue: HDFS Uploader Archives Files But Doesn't Upload

**Symptom:** Files move to archive but not in HDFS

**Solution:**
1. Run with dry-run first:
   ```powershell
   python src/ingestion/hdfs_uploader.py --dry-run
   ```
2. Check HDFS permissions:
   ```powershell
   hdfs dfs -chmod 755 /smart_ag/landing
   ```
3. Use `--no-archive` flag to prevent archiving on failure

---

## 📚 Additional Resources

### Project Structure

```
big data/
├── config/
│   ├── mongodb_atlas_config.py    # MongoDB Atlas connection
│   ├── spark_config.py             # Spark configuration
│   └── hdfs_config.py              # HDFS configuration
├── src/
│   ├── ingestion/
│   │   ├── nasa_producer.py        # NASA API data producer
│   │   └── hdfs_uploader.py        # HDFS upload script
│   ├── processing/
│   │   └── spark_batch_processor.py # Spark batch job
│   └── sync/
│       └── mongodb_sync.py         # MongoDB sync script
├── scripts/
│   ├── pipeline_orchestrator.py    # Master orchestrator
│   └── setup_mongodb.py            # PlantVillage setup
├── data/
│   ├── raw/
│   │   └── nasa_batches/           # NASA data files
│   └── archive/
│       ├── nasa/                   # Archived NASA files
│       └── hdfs_uploaded/          # Archived HDFS files
├── docs/
│   ├── INTEGRATION_GUIDE.md        # This file
│   ├── architecture.md             # System architecture
│   └── user_guide.md               # User guide
├── requirements.txt                # Python dependencies
└── README.md                       # Main README
```

### Dependencies

```txt
pyspark>=3.5.0
pymongo>=4.6.0
certifi>=2023.0.0
requests>=2.31.0
pandas>=2.0.0
numpy>=1.24.0
python-dotenv>=1.0.0
```

### NASA POWER API Parameters

- **T2M**: Temperature at 2 Meters (°C)
- **RH2M**: Relative Humidity at 2 Meters (%)
- **GWETTOP**: Surface Soil Wetness (fraction)
- **PRECTOTCORR**: Precipitation Corrected (mm/day)

### Disease Detection Logic

| Condition | Disease | Risk |
|-----------|---------|------|
| Humidity > 85% AND Temp 15-25°C | Fungal Infection (Late Blight) | 85% |
| Soil Moisture < 15% AND Temp > 32°C | Drought Stress / Wilt | 75% |
| Soil Moisture > 90% | Root Rot | 60% |
| Humidity > 90% AND Temp > 28°C | Bacterial Spot | 70% |

---

## 🎯 Next Steps

1. **PlantVillage Integration**: Link disease metadata with reports
   ```powershell
   python scripts/setup_mongodb.py
   ```

2. **Visualization Dashboard**: Create analytics dashboard
   - Use MongoDB Charts or custom web interface
   - Visualize city stats, disease trends, alerts

3. **Alerting System**: Implement notification system
   - Email alerts for critical conditions
   - SMS notifications for high-risk areas

4. **Scheduling**: Set up automated runs
   - Windows Task Scheduler
   - Or use continuous mode with supervisor

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review log outputs from pipeline runs
3. Verify all prerequisites are installed
4. Check MongoDB Atlas and HDFS connectivity

---

## 📄 License

This project is part of an academic Big Data mini-project for Smart Agriculture Monitoring.

---

**Last Updated:** January 2025
**Version:** 2.0 (Integrated Pipeline)
