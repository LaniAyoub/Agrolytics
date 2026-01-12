# Data Schema Documentation

## 📋 Overview

This document describes the data schemas used in the Smart Agriculture Monitoring System for both HDFS storage and MongoDB collections.

---

## 🗄️ MongoDB Schemas

### 1. Sensor Data Collection

**Collection Name:** `sensor_data`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "gateway_id": "gateway_001",
  "sensor_id": "gateway_001_soil_moisture_1",
  "sensor_type": "soil_moisture",  // soil_moisture, soil_temperature, soil_ph, 
                                   // air_temperature, air_humidity, light_intensity
  "value": 45.5,
  "unit": "%",
  "timestamp": ISODate("2026-01-10T14:30:00Z"),
  "location": {
    "latitude": 34.0522,
    "longitude": -118.2437,
    "zone": "Zone_A"
  },
  "metadata": {
    "battery_level": 85.5,          // Percentage
    "signal_strength": 78,           // Percentage
    "calibration_date": ISODate("2026-01-01T00:00:00Z")
  }
}
```

**Indexes:**
```javascript
db.sensor_data.createIndex({timestamp: -1})
db.sensor_data.createIndex({gateway_id: 1, timestamp: -1})
db.sensor_data.createIndex({sensor_type: 1})
db.sensor_data.createIndex({"location.zone": 1, timestamp: -1})
```

**Sensor Types & Units:**
| Sensor Type | Unit | Range | Optimal Range |
|-------------|------|-------|---------------|
| soil_moisture | % | 0-100 | 30-70 |
| soil_temperature | °C | -10 to 50 | 15-30 |
| soil_ph | pH | 0-14 | 6.0-7.5 |
| air_temperature | °C | -20 to 50 | 18-30 |
| air_humidity | % | 0-100 | 40-80 |
| light_intensity | lux | 0-100000 | 10000-50000 |

---

### 2. Disease Data Collection

**Collection Name:** `disease_data`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "disease_id": "uuid-v4-string",
  "plant_type": "Tomato",           // Tomato, Potato, Corn, Pepper, Apple, Grape
  "disease_name": "Late blight",
  "disease_label": "Tomato___Late_blight",  // From Plant Village dataset
  "severity": "high",               // none, low, medium, high, critical
  "detection_date": ISODate("2026-01-10T14:30:00Z"),
  "location": {
    "latitude": 34.0522,
    "longitude": -118.2437,
    "zone": "Zone_B"
  },
  "environmental_conditions": {
    "soil_moisture": 65.3,
    "soil_temp": 22.5,
    "air_temp": 25.8,
    "air_humidity": 88.2
  },
  "image_path": "/images/tomato/late_blight_001.jpg",
  "confidence_score": 0.87,         // ML model confidence (0-1)
  "detection_method": "CNN_Model",
  "requires_action": true           // Automatic flag for high/critical severity
}
```

**Indexes:**
```javascript
db.disease_data.createIndex({plant_type: 1})
db.disease_data.createIndex({disease_name: 1})
db.disease_data.createIndex({detection_date: -1})
db.disease_data.createIndex({severity: 1, detection_date: -1})
db.disease_data.createIndex({"location.zone": 1})
```

**Plant Types & Common Diseases:**
- **Tomato:** Bacterial spot, Early blight, Late blight, Leaf Mold, Septoria leaf spot
- **Potato:** Early blight, Late blight
- **Corn:** Cercospora leaf spot, Common rust, Northern Leaf Blight
- **Pepper:** Bacterial spot
- **Apple:** Apple scab, Black rot, Cedar apple rust
- **Grape:** Black rot, Esca, Leaf blight

---

### 3. Weather Data Collection

**Collection Name:** `weather_data`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "location": "Farm_A",
  "timestamp": ISODate("2026-01-10T14:00:00Z"),
  "temperature": 25.5,              // °C
  "humidity": 65.0,                 // %
  "pressure": 1013.25,              // hPa
  "wind_speed": 5.5,                // m/s
  "wind_direction": 180,            // degrees
  "precipitation": 0.5,             // mm
  "weather_condition": "Partly Cloudy",
  "source": "OpenWeatherMap",
  "api_call_timestamp": ISODate("2026-01-10T14:00:00Z")
}
```

**Indexes:**
```javascript
db.weather_data.createIndex({location: 1, timestamp: -1})
db.weather_data.createIndex({timestamp: -1})
```

---

### 4. Alerts Collection

**Collection Name:** `alerts`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "alert_id": "uuid-v4-string",
  "alert_type": "disease_risk",    // disease_risk, irrigation_needed, extreme_weather,
                                    // sensor_malfunction, battery_low
  "severity": "high",               // low, medium, high, critical
  "message": "High disease risk detected for Tomato Late blight in Zone B",
  "gateway_id": "gateway_001",
  "zone": "Zone_B",
  "timestamp": ISODate("2026-01-10T14:30:00Z"),
  "is_resolved": false,
  "resolution_timestamp": null,
  "actions_taken": [],              // Array of actions when resolved
  "metadata": {
    "affected_sensors": ["sensor_001", "sensor_002"],
    "related_disease_id": "disease_id_here",
    "threshold_value": 80,
    "actual_value": 92
  }
}
```

**Indexes:**
```javascript
db.alerts.createIndex({timestamp: -1})
db.alerts.createIndex({severity: 1, is_resolved: 1})
db.alerts.createIndex({alert_type: 1, timestamp: -1})
db.alerts.createIndex({zone: 1, is_resolved: 1})
```

**Alert Types:**
- `disease_risk`: Disease outbreak predicted or detected
- `irrigation_needed`: Soil moisture below threshold
- `extreme_weather`: Extreme temperature, wind, or precipitation
- `sensor_malfunction`: Sensor not reporting or invalid values
- `battery_low`: Sensor battery below 20%
- `ph_imbalance`: Soil pH outside optimal range

---

### 5. Analytics Collection

**Collection Name:** `analytics`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "analysis_id": "uuid-v4-string",
  "analysis_type": "disease_frequency_analysis",
  "start_date": ISODate("2026-01-01T00:00:00Z"),
  "end_date": ISODate("2026-01-10T23:59:59Z"),
  "results": {
    "total_detections": 342,
    "by_plant_type": {
      "Tomato": 156,
      "Potato": 89,
      "Corn": 97
    },
    "by_severity": {
      "low": 120,
      "medium": 148,
      "high": 58,
      "critical": 16
    },
    "most_affected_zone": "Zone_B",
    "trend": "increasing"           // increasing, decreasing, stable
  },
  "created_at": ISODate("2026-01-10T15:00:00Z"),
  "created_by": "spark_batch_job",
  "execution_time_seconds": 45.3
}
```

**Analysis Types:**
- `sensor_statistics`: Daily/hourly aggregations of sensor data
- `disease_frequency_analysis`: Disease occurrence patterns
- `correlation_analysis`: Environmental factors vs disease
- `zone_performance`: Compare zones by various metrics
- `alert_response_analysis`: Alert resolution times and effectiveness

---

### 6. Gateway Metadata Collection

**Collection Name:** `gateways`

**Schema:**
```javascript
{
  "_id": ObjectId("..."),
  "gateway_id": "gateway_001",
  "name": "Farm A - North Field",
  "location": {
    "latitude": 34.0522,
    "longitude": -118.2437,
    "zone": "Zone_A",
    "address": "123 Farm Road, City, State"
  },
  "status": "active",               // active, inactive, maintenance
  "last_seen": ISODate("2026-01-10T14:30:00Z"),
  "firmware_version": "1.2.3",
  "connected_sensors": [
    {
      "sensor_id": "sensor_001",
      "sensor_type": "soil_moisture",
      "status": "active",
      "last_reading": ISODate("2026-01-10T14:30:00Z")
    }
  ],
  "configuration": {
    "collection_interval": 300,     // seconds
    "batch_size": 100,
    "transmission_protocol": "HTTP"
  },
  "health": {
    "uptime_percentage": 99.5,
    "data_quality_score": 0.98,
    "avg_battery_level": 85.0
  }
}
```

---

## 📁 HDFS Data Schema

### Directory Structure

```
/smart-agriculture/
├── raw/
│   ├── sensor_data/
│   │   └── date=2026-01-10/
│   │       ├── gateway=gateway_001/
│   │       │   └── sensor_data_20260110_143000.json
│   │       └── gateway=gateway_002/
│   │           └── sensor_data_20260110_143000.json
│   ├── disease_data/
│   │   └── date=2026-01-10/
│   │       └── disease_data_20260110.json
│   └── weather_data/
│       └── date=2026-01-10/
│           └── weather_data_20260110.json
├── processed/
│   ├── sensor_aggregated/
│   │   └── date=2026-01-10/
│   │       └── hourly_aggregates.parquet
│   ├── disease_analyzed/
│   │   └── date=2026-01-10/
│   │       └── disease_analysis.parquet
│   └── alerts_generated/
│       └── date=2026-01-10/
│           └── alerts.json
├── staging/
└── archive/
    └── year=2025/
        └── month=12/
```

### File Formats

#### 1. Raw Sensor Data (JSON/JSONL)
```json
{
  "gateway_id": "gateway_001",
  "sensor_id": "gateway_001_soil_moisture_1",
  "sensor_type": "soil_moisture",
  "value": 45.5,
  "unit": "%",
  "timestamp": "2026-01-10T14:30:00Z",
  "location": {
    "latitude": 34.0522,
    "longitude": -118.2437,
    "zone": "Zone_A"
  }
}
```

#### 2. Processed Data (Parquet)

**Hourly Sensor Aggregates:**
| Column | Type | Description |
|--------|------|-------------|
| date | date | Date of aggregation |
| hour | int | Hour (0-23) |
| gateway_id | string | Gateway identifier |
| sensor_type | string | Type of sensor |
| zone | string | Location zone |
| avg_value | double | Average value |
| min_value | double | Minimum value |
| max_value | double | Maximum value |
| count | long | Number of readings |
| std_dev | double | Standard deviation |

**Daily Disease Summary:**
| Column | Type | Description |
|--------|------|-------------|
| date | date | Date |
| plant_type | string | Plant type |
| disease_name | string | Disease name |
| zone | string | Zone |
| total_detections | long | Count |
| critical_count | long | Critical cases |
| avg_confidence | double | Average confidence |
| conditions_avg | struct | Average environmental conditions |

---

## 🔄 Data Transformation Pipeline

### Stage 1: Raw → Staging
- Validate JSON schema
- Convert timestamps to ISO format
- Add ingestion metadata
- Check for duplicates

### Stage 2: Staging → Processed
- Apply business logic
- Calculate aggregations
- Generate derived fields
- Optimize file format (Parquet)

### Stage 3: Processed → MongoDB
- Transform to MongoDB schema
- Create indexes
- Update existing records
- Archive old data

---

## 📊 Data Validation Rules

### Sensor Data Validation
```python
{
  "value": {
    "type": "number",
    "minimum": 0,
    "maximum": 100  # Varies by sensor type
  },
  "timestamp": {
    "type": "datetime",
    "not_future": true
  },
  "location": {
    "latitude": {"minimum": -90, "maximum": 90},
    "longitude": {"minimum": -180, "maximum": 180}
  }
}
```

### Disease Data Validation
```python
{
  "confidence_score": {
    "type": "number",
    "minimum": 0.0,
    "maximum": 1.0
  },
  "severity": {
    "enum": ["none", "low", "medium", "high", "critical"]
  }
}
```

---

## 🔍 Query Examples

### MongoDB Queries

**1. Get latest sensor readings by zone:**
```javascript
db.sensor_data.find({
  "location.zone": "Zone_A",
  "timestamp": {
    $gte: ISODate("2026-01-10T00:00:00Z")
  }
}).sort({timestamp: -1}).limit(100)
```

**2. Disease frequency by plant type:**
```javascript
db.disease_data.aggregate([
  {
    $match: {
      detection_date: {
        $gte: ISODate("2026-01-01T00:00:00Z"),
        $lte: ISODate("2026-01-31T23:59:59Z")
      },
      severity: {$ne: "none"}
    }
  },
  {
    $group: {
      _id: {
        plant: "$plant_type",
        disease: "$disease_name"
      },
      count: {$sum: 1}
    }
  },
  {$sort: {count: -1}}
])
```

**3. Active high-severity alerts:**
```javascript
db.alerts.find({
  is_resolved: false,
  severity: {$in: ["high", "critical"]}
}).sort({timestamp: -1})
```

---

**Next:** [Architecture](architecture.md) | [User Guide](user_guide.md)
