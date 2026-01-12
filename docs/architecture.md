# Smart Agriculture System - Architecture Documentation

## 📐 System Architecture Overview

The Smart Agriculture Monitoring System follows a **Layered Big Data Architecture** designed to handle IoT sensor data at scale, process it efficiently, and provide actionable insights for agricultural decision-making.

---

## 🏗️ Architecture Layers

### 1. **Data Collection Layer (Edge Computing)**

**Components:**
- IoT Sensors (Soil, Atmospheric, Disease Detection)
- Edge Gateways

**Responsibilities:**
- Real-time data collection from multiple sensors
- Local preprocessing and filtering
- Data aggregation and normalization
- Initial anomaly detection
- Batch transmission to central system

**Technologies:**
- Python for gateway logic
- JSON for data format
- Local buffering for resilience

```
┌─────────────────────────────────────┐
│         IoT Sensors                 │
│  ┌──────┐  ┌──────┐  ┌──────┐      │
│  │ Soil │  │ Air  │  │Camera│      │
│  └──┬───┘  └──┬───┘  └──┬───┘      │
│     └─────────┼─────────┘           │
│               ▼                      │
│        ┌────────────┐                │
│        │  Gateway   │                │
│        │  (Edge)    │                │
│        └──────┬─────┘                │
└───────────────┼──────────────────────┘
                │
```

---

### 2. **Data Ingestion Layer**

**Components:**
- Batch Ingestion Service
- Data Validation Module
- Format Converters (CSV/JSON/Parquet)

**Responsibilities:**
- Receive data from multiple gateways
- Validate data integrity and format
- Transform data into standardized schema
- Load data into HDFS

**Technologies:**
- Apache Hadoop (HDFS)
- Python ingestion scripts
- Apache Arrow for efficient data transfer

**Data Flow:**
```
Gateway → Staging Area → Validation → HDFS
```

**HDFS Directory Structure:**
```
/smart-agriculture/
├── raw/
│   ├── sensor_data/
│   │   └── date=YYYY-MM-DD/
│   └── disease_data/
│       └── date=YYYY-MM-DD/
├── processed/
│   ├── sensor_aggregated/
│   └── disease_analyzed/
├── staging/
└── archive/
```

---

### 3. **Storage Layer**

**Dual Storage Strategy:**

#### **A. HDFS (Distributed File Storage)**
- **Purpose:** Store large volumes of raw and processed data
- **Data Types:** Time-series sensor data, historical records
- **Advantages:**
  - High throughput for batch operations
  - Fault tolerance via replication
  - Cost-effective for large datasets
  - Optimized for sequential access

**Configuration:**
- Replication Factor: 3
- Block Size: 128 MB
- Partitioning: By date and gateway_id

#### **B. MongoDB (NoSQL Document Store)**
- **Purpose:** Flexible querying and real-time access
- **Data Types:** Structured sensor readings, disease metadata, alerts
- **Advantages:**
  - Flexible schema for evolving data
  - Fast queries with indexes
  - Aggregation framework for analytics
  - Easy integration with applications

**Collections:**
- `sensor_data`: Real-time and historical sensor readings
- `disease_data`: Plant disease detection records
- `weather_data`: External weather API data
- `alerts`: System alerts and notifications
- `analytics`: Pre-computed analytical results
- `gateways`: Gateway metadata and status

**Indexes:**
```javascript
// sensor_data indexes
{timestamp: -1}
{gateway_id: 1, timestamp: -1}
{sensor_type: 1}

// disease_data indexes
{plant_type: 1}
{detection_date: -1}
{severity: 1, is_resolved: 1}
```

---

### 4. **Processing Layer (Apache Spark)**

**Components:**
- Spark Batch Jobs
- Data Transformation Pipelines
- Statistical Analysis Module
- ML Pipeline (Optional)

**Responsibilities:**
- Data cleaning and quality checks
- Feature engineering
- Statistical aggregations
- Correlation analysis
- Disease pattern recognition
- Anomaly detection

**Spark Jobs:**

1. **Sensor Data Processing**
   - Clean and validate sensor readings
   - Calculate daily/hourly aggregates
   - Detect anomalies and outliers
   - Generate time-series features

2. **Disease Analysis**
   - Aggregate disease occurrences by plant type
   - Correlate environmental conditions with diseases
   - Identify disease hotspots
   - Calculate severity trends

3. **Alert Generation**
   - Identify critical conditions
   - Generate irrigation recommendations
   - Disease risk predictions

**Technologies:**
- Apache Spark 3.x (PySpark)
- Spark SQL for structured queries
- Spark MLlib for machine learning (optional)

**Processing Pipeline:**
```
HDFS Raw Data → Spark Transformation → Aggregation → 
MongoDB Storage + HDFS Processed
```

---

### 5. **Analytics & Insights Layer**

**Components:**
- Statistical Analysis Module
- Visualization Engine
- Reporting Service
- Query Interface

**Analytical Capabilities:**

1. **Descriptive Analytics**
   - Average soil moisture by zone
   - Disease frequency distribution
   - Sensor health monitoring
   - Environmental trends

2. **Diagnostic Analytics**
   - Identify causes of disease outbreaks
   - Correlate weather patterns with crop health
   - Root cause analysis for anomalies

3. **Predictive Analytics** (Optional)
   - Disease outbreak prediction
   - Irrigation timing optimization
   - Yield forecasting

**Key Metrics:**
- Average/Min/Max sensor values per day
- Disease detection rate by plant type
- Alert frequency and resolution time
- System uptime and data quality metrics

---

### 6. **User Access Layer**

**User Types & Use Cases:**

#### **Type 1: Real-Time Users (Farmers, Field Operators)**
- **Dashboard:** Real-time sensor values
- **Alerts:** Urgent notifications (SMS, Email, Mobile App)
- **Actions:**
  - View current field conditions
  - Receive irrigation alerts
  - Check disease warnings
  - Acknowledge and resolve alerts

**Alert Types:**
- 🚨 Critical: Immediate action required (disease outbreak, extreme conditions)
- ⚠️ High: Attention needed (moisture below threshold, pest detected)
- ℹ️ Medium: Informational (routine maintenance, calibration needed)
- ✅ Low: General updates

#### **Type 2: Database Users (Agronomists, Researchers, Analysts)**
- **Tools:** MongoDB queries, Jupyter notebooks, BI tools
- **Access:**
  - Historical data analysis
  - Custom queries and aggregations
  - ML model training datasets
  - Research and insights

**Query Examples:**
```javascript
// Find all tomato late blight cases in Zone A last month
db.disease_data.find({
  plant_type: "Tomato",
  disease_name: {$regex: /Late_blight/i},
  "location.zone": "Zone_A",
  detection_date: {
    $gte: ISODate("2026-12-01"),
    $lte: ISODate("2026-12-31")
  }
})

// Average soil moisture by zone
db.sensor_data.aggregate([
  {$match: {sensor_type: "soil_moisture"}},
  {$group: {
    _id: "$location.zone",
    avg_moisture: {$avg: "$value"},
    count: {$sum: 1}
  }}
])
```

---

## 🔄 Data Flow Diagram

```
┌───────────────────────────────────────────────────────────────┐
│                      DATA SOURCES                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │  Soil    │  │   Air    │  │  Camera  │  │ Weather  │    │
│  │ Sensors  │  │ Sensors  │  │ (Disease)│  │   API    │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
└───────┼─────────────┼─────────────┼─────────────┼───────────┘
        │             │             │             │
        └─────────────┼─────────────┼─────────────┘
                      ▼             │
┌────────────────────────────────────────────────────────────────┐
│                    EDGE GATEWAY                                │
│  • Local Aggregation  • Filtering  • Normalization             │
└──────────────────────┬─────────────────────────────────────────┘
                       ▼
┌────────────────────────────────────────────────────────────────┐
│                 BATCH INGESTION                                │
│         • Validation  • Format Conversion                      │
└─────────┬──────────────────────────────────────────────────────┘
          ▼
┌─────────────────────────────────────────────────────────────────┐
│                   HDFS STORAGE (Distributed)                    │
│  /raw/sensor_data/    /raw/disease_data/    /raw/weather_data/ │
└──────────────┬──────────────────────────────────────────────────┘
               ▼
┌──────────────────────────────────────────────────────────────────┐
│                    SPARK PROCESSING                              │
│  • ETL Pipeline  • Aggregations  • Analytics  • ML (Optional)   │
└────────┬────────────────────────────────────────────┬────────────┘
         ▼                                            ▼
┌────────────────────┐                    ┌──────────────────────┐
│   MongoDB Storage  │                    │ HDFS /processed/     │
│  • sensor_data     │                    │  • Aggregated data   │
│  • disease_data    │◄───────────────────┤  • Analytics results │
│  • alerts          │   Read/Write       │  • Archives          │
│  • analytics       │                    └──────────────────────┘
└────────┬───────────┘
         ▼
┌──────────────────────────────────────────────────────────────────┐
│                    ACCESS LAYER                                  │
│  ┌──────────────────┐           ┌─────────────────────┐         │
│  │  Real-Time Users │           │   Database Users    │         │
│  │  • Farmers       │           │   • Researchers     │         │
│  │  • Operators     │           │   • Agronomists     │         │
│  │  • Dashboards    │           │   • Data Scientists │         │
│  └──────────────────┘           └─────────────────────┘         │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔧 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Edge Computing** | Python, JSON | Data collection and gateway logic |
| **Ingestion** | Hadoop HDFS, Python | Batch data ingestion |
| **Storage** | HDFS + MongoDB | Distributed and document storage |
| **Processing** | Apache Spark (PySpark) | Big Data processing and analytics |
| **Analytics** | Spark SQL, Pandas | Statistical analysis |
| **ML (Optional)** | TensorFlow, scikit-learn | Disease detection, prediction |
| **Visualization** | Matplotlib, Plotly | Data visualization |
| **API** | Flask/FastAPI (Optional) | RESTful API for data access |

---

## 🔒 System Requirements

### Software
- **Python:** 3.8+
- **Hadoop:** 3.x
- **Spark:** 3.x
- **MongoDB:** 5.x+
- **Java:** JDK 8 or 11

### Hardware (Minimum)
- **RAM:** 8 GB (16 GB recommended)
- **Storage:** 20 GB free space
- **CPU:** Multi-core processor (4+ cores)
- **Network:** Stable connection for distributed operations

---

## 📊 Scalability Considerations

### Horizontal Scaling
- Add more Edge Gateways for expanded coverage
- Scale HDFS by adding DataNodes
- Increase Spark executors for faster processing
- MongoDB sharding for large collections

### Vertical Scaling
- Increase gateway processing power
- Add memory to Spark driver/executors
- Upgrade MongoDB server resources

### Data Partitioning Strategy
- **Time-based:** Partition by date (YYYY-MM-DD)
- **Location-based:** Partition by gateway_id or zone
- **Type-based:** Separate sensor types

---

## 🔐 Security & Reliability

### Data Security
- MongoDB authentication and authorization
- HDFS permissions and ACLs
- Encrypted connections (TLS/SSL)
- API authentication tokens

### Fault Tolerance
- HDFS replication (factor: 3)
- MongoDB replica sets
- Spark checkpointing
- Gateway data buffering

### Monitoring
- System health checks
- Sensor battery levels
- Network connectivity
- Data quality metrics
- Alert response times

---

## 📈 Performance Optimization

1. **Data Compression:** Use Parquet format in HDFS
2. **Partitioning:** Organize data by date and location
3. **Indexing:** Create appropriate MongoDB indexes
4. **Caching:** Use Spark caching for iterative operations
5. **Batch Size:** Optimize batch sizes for ingestion and processing

---

## 🚀 Deployment Architecture

### Development Environment
- Single-node Hadoop
- Spark local mode
- Standalone MongoDB

### Production Environment
- Multi-node Hadoop cluster
- Spark cluster (YARN/Mesos)
- MongoDB replica set
- Load balancers
- Monitoring services (Prometheus, Grafana)

---

**Next:** [Data Schema Documentation](data_schema.md) | [User Guide](user_guide.md)
