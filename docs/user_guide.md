# User Guide - Smart Agriculture Monitoring System

## 📚 Table of Contents
1. [Getting Started](#getting-started)
2. [System Setup](#system-setup)
3. [Data Generation](#data-generation)
4. [Running the Pipeline](#running-the-pipeline)
5. [Querying Data](#querying-data)
6. [Troubleshooting](#troubleshooting)
7. [Advanced Usage](#advanced-usage)

---

## 🚀 Getting Started

### Prerequisites Check

Before starting, ensure you have:
- ✅ Python 3.8 or higher
- ✅ 8GB+ RAM available
- ✅ 20GB+ free disk space
- ✅ Internet connection (for downloading dependencies)

### Quick Installation

```powershell
# Navigate to project directory
cd "c:\Users\ayoub\OneDrive\Desktop\big data"

# Create virtual environment
python -m venv venv

# Activate virtual environment
.\venv\Scripts\Activate.ps1

# Install dependencies
pip install -r requirements.txt
```

---

## ⚙️ System Setup

### Method 1: Automated Setup (Recommended)

Run the automated setup script:

```powershell
python scripts\setup_system.py
```

This script will:
- Create necessary directories
- Check for required software
- Initialize MongoDB collections
- Create HDFS directories
- Generate sample data

### Method 2: Manual Setup

#### Step 1: Configure Environment

Copy and edit the environment file:
```powershell
cp .env.example .env
notepad .env
```

Edit the following key settings:
```ini
# MongoDB
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_DATABASE=smart_agriculture

# Hadoop
HADOOP_HOME=C:/hadoop
HDFS_NAMENODE_HOST=localhost
HDFS_NAMENODE_PORT=9000

# Spark
SPARK_HOME=C:/spark
SPARK_MASTER=local[*]
```

#### Step 2: Start MongoDB

```powershell
# Start MongoDB server
mongod --dbpath ./data/mongodb
```

In a new terminal, initialize MongoDB:
```powershell
python -c "from src.storage.mongodb_handler import MongoDBHandler; handler = MongoDBHandler(); handler.close()"
```

#### Step 3: Start Hadoop (Optional for local testing)

```powershell
# Format NameNode (first time only)
hadoop namenode -format

# Start HDFS
start-dfs.sh

# Start YARN
start-yarn.sh

# Verify
hadoop fs -ls /
```

---

## 📊 Data Generation

### Generate Sensor Data

```powershell
# Generate batch sensor data
python src\gateway\sensor_simulator.py
```

**Output:**
- `data/raw/batch/sensor_data_TIMESTAMP.json`
- `data/raw/batch/sensor_data_TIMESTAMP.csv`

**Options:**
- Number of readings: Edit `num_readings` in the script
- Time range: Edit `time_range_hours` parameter
- Gateway ID: Modify in `config/__init__.py`

### Generate Disease Data

```powershell
# Generate disease detection data
python src\gateway\disease_generator.py
```

**Output:**
- `data/raw/disease/disease_data_TIMESTAMP.json`

**Customization:**
- Healthy/diseased ratio: Edit `healthy_ratio` parameter
- Plant types: Modify `PLANT_DISEASES` in the script

### Real-time Simulation

```python
from src.gateway.sensor_simulator import SensorSimulator

simulator = SensorSimulator()
simulator.simulate_real_time(
    duration_seconds=300,  # 5 minutes
    interval_seconds=10     # Every 10 seconds
)
```

---

## 🔄 Running the Pipeline

### Complete Batch Processing Workflow

#### Step 1: Generate Data
```powershell
# Generate fresh data
python src\gateway\sensor_simulator.py
python src\gateway\disease_generator.py
```

#### Step 2: Run Spark Processing Job
```powershell
# Process data with Spark
python src\processing\spark_batch_job.py
```

**What this does:**
- Loads sensor and disease data
- Cleans and validates data
- Calculates statistics and aggregations
- Detects anomalies
- Analyzes disease patterns
- Identifies high-risk zones
- Saves results to `data/processed/`

#### Step 3: Store Results in MongoDB
```powershell
python -c "
from src.storage.mongodb_handler import MongoDBHandler
import json

handler = MongoDBHandler()

# Load processed data
with open('data/processed/sensor_daily_stats_DATE/part-*.csv') as f:
    # Insert to MongoDB
    pass

handler.close()
"
```

---

## 🔍 Querying Data

### MongoDB Queries

#### Connect to MongoDB

```powershell
# Using Python
python
```

```python
from src.storage.mongodb_handler import MongoDBHandler
from datetime import datetime, timedelta

handler = MongoDBHandler()
```

#### Query Examples

**1. Get Recent Sensor Readings**
```python
# Get last 100 soil moisture readings
readings = handler.get_sensor_data(
    sensor_type='soil_moisture',
    limit=100
)

for reading in readings[:5]:
    print(f"{reading['timestamp']}: {reading['value']}{reading['unit']} in {reading['location']['zone']}")
```

**2. Get Disease Detections**
```python
# Get high-severity disease alerts
diseases = handler.get_disease_data(
    severity='high',
    start_date=datetime.now() - timedelta(days=7),
    limit=50
)

for disease in diseases:
    print(f"{disease['plant_type']} - {disease['disease_name']} ({disease['severity']})")
```

**3. Get Active Alerts**
```python
# Get unresolved critical alerts
alerts = handler.get_active_alerts(severity='critical')

print(f"Found {len(alerts)} active critical alerts")
for alert in alerts:
    print(f"- {alert['message']} (Zone: {alert['zone']})")
```

**4. Get Statistics**
```python
from datetime import datetime, timedelta

# Soil moisture stats for last 7 days
stats = handler.get_sensor_statistics(
    'soil_moisture',
    datetime.now() - timedelta(days=7),
    datetime.now()
)

print(f"Average: {stats['avg_value']:.2f}%")
print(f"Min: {stats['min_value']:.2f}%")
print(f"Max: {stats['max_value']:.2f}%")
print(f"Readings: {stats['count']}")
```

**5. Disease Frequency Analysis**
```python
# Get disease frequency
frequency = handler.get_disease_frequency(
    datetime.now() - timedelta(days=30),
    datetime.now()
)

for item in frequency[:10]:
    print(f"{item['_id']['plant_type']} - {item['_id']['disease_name']}: {item['count']} cases")
```

### Direct MongoDB Shell

```bash
# Connect to MongoDB
mongosh

# Switch to database
use smart_agriculture

# Query examples

# 1. Count all sensor readings
db.sensor_data.countDocuments()

# 2. Find latest readings by zone
db.sensor_data.find(
  {"location.zone": "Zone_A"}
).sort({timestamp: -1}).limit(10)

# 3. Disease frequency
db.disease_data.aggregate([
  {$match: {severity: {$ne: "none"}}},
  {$group: {
    _id: "$disease_name",
    count: {$sum: 1}
  }},
  {$sort: {count: -1}}
])

# 4. Average soil moisture by zone
db.sensor_data.aggregate([
  {$match: {sensor_type: "soil_moisture"}},
  {$group: {
    _id: "$location.zone",
    avg_moisture: {$avg: "$value"},
    readings: {$sum: 1}
  }}
])
```

---

## 🐛 Troubleshooting

### Common Issues

#### Issue 1: MongoDB Connection Failed
```
❌ Cannot connect to MongoDB at localhost:27017
```

**Solution:**
```powershell
# Check if MongoDB is running
Get-Process mongod

# If not running, start it
mongod --dbpath ./data/mongodb
```

#### Issue 2: PySpark Not Found
```
❌ ImportError: No module named 'pyspark'
```

**Solution:**
```powershell
# Install PySpark
pip install pyspark==3.5.0

# Verify installation
python -c "import pyspark; print(pyspark.__version__)"
```

#### Issue 3: Hadoop Command Not Found
```
❌ 'hadoop' is not recognized as an internal or external command
```

**Solution:**
```powershell
# Add Hadoop to PATH
$env:PATH += ";C:\hadoop\bin"

# Or set permanently in system environment variables
```

#### Issue 4: Port Already in Use
```
❌ Port 27017 is already in use
```

**Solution:**
```powershell
# Find process using port
netstat -ano | findstr :27017

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

#### Issue 5: Out of Memory Error (Spark)
```
❌ java.lang.OutOfMemoryError: Java heap space
```

**Solution:**
Edit `config/spark_config.py`:
```python
EXECUTOR_MEMORY = '1g'  # Reduce from 2g
DRIVER_MEMORY = '1g'    # Reduce from 2g
```

---

## 🎓 Advanced Usage

### Custom Analytics

Create your own analysis script:

```python
# my_analysis.py
from src.storage.mongodb_handler import MongoDBHandler
from datetime import datetime, timedelta
import pandas as pd

handler = MongoDBHandler()

# Custom query
pipeline = [
    {
        '$match': {
            'sensor_type': 'soil_moisture',
            'timestamp': {
                '$gte': datetime.now() - timedelta(days=7)
            }
        }
    },
    {
        '$group': {
            '_id': {
                'zone': '$location.zone',
                'date': {'$dateToString': {'format': '%Y-%m-%d', 'date': '$timestamp'}}
            },
            'avg_moisture': {'$avg': '$value'},
            'min_moisture': {'$min': '$value'},
            'max_moisture': {'$max': '$value'}
        }
    }
]

results = list(handler.db['sensor_data'].aggregate(pipeline))
df = pd.DataFrame(results)
print(df)

handler.close()
```

### Scheduled Jobs

Use Windows Task Scheduler or cron:

```powershell
# Create a batch file: run_daily_job.bat
@echo off
cd "C:\Users\ayoub\OneDrive\Desktop\big data"
call .\venv\Scripts\activate
python src\gateway\sensor_simulator.py
python src\processing\spark_batch_job.py
```

### Docker Deployment

```powershell
# Start all services
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f spark-master

# Stop services
docker-compose down
```

### API Development (Optional)

Create a REST API using Flask:

```python
# api.py
from flask import Flask, jsonify, request
from src.storage.mongodb_handler import MongoDBHandler

app = Flask(__name__)
handler = MongoDBHandler()

@app.route('/api/sensors/latest')
def get_latest_sensors():
    sensor_type = request.args.get('type', 'soil_moisture')
    zone = request.args.get('zone')
    
    data = handler.get_sensor_data(
        sensor_type=sensor_type,
        limit=50
    )
    
    return jsonify(data)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

---

## 📊 Data Visualization

### Using Jupyter Notebooks

```powershell
# Start Jupyter
jupyter notebook notebooks/
```

Create a notebook:

```python
import pandas as pd
import matplotlib.pyplot as plt
from src.storage.mongodb_handler import MongoDBHandler

handler = MongoDBHandler()

# Get data
readings = handler.get_sensor_data(sensor_type='soil_moisture', limit=1000)
df = pd.DataFrame(readings)

# Plot
plt.figure(figsize=(12, 6))
df.groupby('location.zone')['value'].plot(kind='hist', alpha=0.5, bins=30)
plt.xlabel('Soil Moisture (%)')
plt.ylabel('Frequency')
plt.title('Soil Moisture Distribution by Zone')
plt.legend(df['location.zone'].unique())
plt.show()
```

---

## 🔒 Best Practices

1. **Regular Backups**
   ```powershell
   mongodump --db smart_agriculture --out ./backups/$(Get-Date -Format "yyyyMMdd")
   ```

2. **Data Retention**
   - Archive old data after 90 days
   - Keep aggregated statistics

3. **Monitoring**
   - Check MongoDB logs regularly
   - Monitor disk space
   - Review error logs in `logs/`

4. **Security**
   - Use authentication in production
   - Encrypt sensitive data
   - Restrict network access

---

## 📞 Support

For issues and questions:
- Check documentation in `docs/`
- Review error logs in `logs/`
- Consult code comments in source files

---

**Next:** [Architecture](architecture.md) | [Data Schema](data_schema.md)
