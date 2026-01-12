# Smart Agriculture Decision Support Platform 🌾

Professional web dashboard for real-time agricultural monitoring and decision support.

## 🏗️ Architecture

```
MongoDB → Node.js REST API → React Dashboard
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Install backend dependencies
npm install

# Install frontend dependencies
cd client
npm install
```

### 2. Configure Environment

Create `.env` file in dashboard directory:

```env
MONGODB_URI=your_mongodb_connection_string
MONGODB_DATABASE=smart_agriculture
API_PORT=5000
FRONTEND_URL=http://localhost:3000
```

### 3. Start the Application

**Option 1: Development Mode (separate terminals)**

```bash
# Terminal 1: Start API server
npm run dev

# Terminal 2: Start React frontend
npm run client
```

**Option 2: Production Build**

```bash
# Build frontend
npm run build

# Start API server (serves built frontend)
npm start
```

## 📊 Features

### 🟢 Farmer View
- **Real-time Crop Status**: Current soil moisture, temperature, humidity
- **Disease Risk Assessment**: Risk levels and disease counts
- **Irrigation Recommendations**: Smart watering advice based on soil conditions
- **Active Alerts**: Critical conditions requiring immediate attention

### 🔵 Analyst View
- **Historical Data Analysis**: Trends over time
- **Disease Analytics**: Disease frequency, patterns, and predictions
- **Advanced Correlations**: Temperature-humidity-disease relationships
- **Multi-city Comparisons**: Compare agricultural metrics across regions

### 🔔 Smart Alerts
- Automatic detection of critical conditions
- Severity-based prioritization (CRITICAL, HIGH, MEDIUM, LOW)
- Actionable recommendations

## 🌐 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/dashboard/overview` | GET | Dashboard summary |
| `/api/stats/cities` | GET | City statistics (filterable) |
| `/api/analytics/diseases` | GET | Disease analytics |
| `/api/alerts` | GET | Active alerts |
| `/api/analytics/advanced` | GET | Advanced analytics from Spark |
| `/api/cities` | GET | Available cities |
| `/api/stats/summary` | GET | Aggregated statistics |
| `/api/timeseries` | GET | Historical trends |

## 💻 Tech Stack

- **Backend**: Node.js + Express
- **Database**: MongoDB
- **Frontend**: React + Chart.js
- **Big Data**: Hadoop + Spark (data source)

## 🎨 Dashboard Views

### Dashboard Overview
- Key metrics cards
- Disease risk indicators
- Irrigation status
- Active alerts count

### Disease Analytics
- Bar chart: Most frequent diseases
- Pie chart: Disease distribution
- Line chart: Disease evolution over time

### Analyst Panel
- Filter by city, date, disease type
- Correlation analysis
- Trend predictions
- Data export capabilities

## 🔧 Development

```bash
# Start with auto-reload
npm run dev

# Start frontend only
cd client && npm start

# Build for production
npm run build
```

## 📦 Deployment

The dashboard integrates seamlessly with your existing Big Data pipeline:

```
NASA Data → HDFS → Spark → MongoDB → Dashboard
```

Run the complete pipeline with:

```powershell
.\RUN_PIPELINE.ps1
```

Then start the dashboard to view the processed results.

## 🎯 Use Cases

1. **Farmers**: Monitor field conditions and receive actionable alerts
2. **Agronomists**: Analyze disease patterns and recommend treatments
3. **Data Scientists**: Explore correlations and build predictive models
4. **Operations**: Track system health and data quality

## 📈 Data Flow

1. Sensors/NASA API collect agricultural data
2. HDFS stores raw data
3. Spark processes and analyzes data
4. MongoDB stores processed analytics
5. REST API serves data to dashboard
6. React dashboard visualizes insights

## 🔐 Security

- Rate limiting (100 requests per 15 minutes)
- Helmet.js security headers
- CORS protection
- Environment variable configuration

## 📄 License

MIT License - Smart Agriculture Team
