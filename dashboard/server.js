/**
 * Smart Agriculture Decision Support Platform - API Server
 * 
 * This REST API serves agricultural analytics data from MongoDB
 * to the web dashboard for real-time decision support.
 * 
 * Architecture: MongoDB → Node.js API → React Dashboard
 */

require('dotenv').config();
const express = require('express');
const { MongoClient } = require('mongodb');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { authenticateToken, optionalAuth } = require('./middleware/auth');
const { router: authRouter, setDatabase: setAuthDatabase } = require('./routes/auth');

const app = express();
const PORT = process.env.API_PORT || 5000;

// ============================================================
// MIDDLEWARE
// ============================================================

// Security headers
app.use(helmet());

// Enable CORS for frontend
app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:5174'],
    credentials: true
}));

// Compress responses
app.use(compression());

// Parse JSON
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// ============================================================
// MONGODB CONNECTION
// ============================================================

let db;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DATABASE || 'smart_agriculture';

async function connectToMongoDB() {
    try {
        console.log('🔗 Attempting MongoDB connection...');
        console.log('📍 URI:', MONGODB_URI.substring(0, 30) + '...');
        console.log('📦 Database:', DB_NAME);
        
        const client = new MongoClient(MONGODB_URI);
        await client.connect();
        
        // Test the connection
        await client.db(DB_NAME).command({ ping: 1 });
        
        db = client.db(DB_NAME);
        console.log('✅ Connected to MongoDB:', DB_NAME);
        
        // Set database for auth routes
        setAuthDatabase(db);
        
        return db;
    } catch (error) {
        console.error('❌ MongoDB connection error:');
        console.error('   Error message:', error.message);
        console.error('   Full error:', error);
        console.error('⚠️  Server will continue without database connection');
        console.error('⚠️  API endpoints will return errors');
        // Don't exit, let server run for debugging
        return null;
    }
}

// ============================================================
// API ROUTES
// ============================================================

// Middleware to check database connection
const checkDbConnection = (req, res, next) => {
    if (!db) {
        return res.status(503).json({ 
            error: 'Database not connected',
            message: 'MongoDB connection is not available. Please check server logs.'
        });
    }
    next();
};

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: db ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        database: db ? 'connected' : 'disconnected',
        mongodb_uri: MONGODB_URI ? 'configured' : 'not configured',
        database_name: DB_NAME
    });
});

// ============================================================
// AUTHENTICATION ROUTES
// ============================================================

app.use('/api/auth', authRouter);

// ============================================================
// PROTECTED DASHBOARD ROUTES
// ============================================================

/**
 * Dashboard Overview - Current crop status summary
 * Used by: Farmer View (with optional location filtering)
 */
app.get('/api/dashboard/overview', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const cityStats = db.collection('city_stats');
        const diseaseReports = db.collection('disease_reports');
        const activeAlerts = db.collection('active_alerts');

        // Build query based on user role and city
        const cityQuery = {};
        
        // If user is logged in as farmer (not admin), ENFORCE city filtering
        if (req.user) {
            if (req.user.role !== 'admin') {
                // Farmers can ONLY see their own city
                cityQuery.city = req.user.city;
                console.log('📍 Filtering data for farmer:', req.user.name, '- City:', req.user.city);
            } else {
                // Admins can see all cities
                console.log('👑 Admin access - showing all cities');
            }
        } else {
            // No user logged in - show all data (public view)
            console.log('👤 Public access - showing all cities');
        }

        // Get latest statistics (filtered by city if user is logged in)
        const latestStats = await cityStats
            .find(cityQuery)
            .sort({ data_date: -1 })
            .limit(1)
            .toArray();

        // Get total disease cases today
        const today = new Date().toISOString().split('T')[0];
        const todayDiseases = await diseaseReports
            .find({ data_date: today })
            .toArray();

        console.log('📊 Dashboard Overview - Today diseases:', todayDiseases.length);

        // Get active alerts count (filtered by city if user is logged in)
        const alertCount = await activeAlerts.countDocuments(cityQuery);

        console.log('📊 Dashboard Overview - Active alerts:', alertCount);

        // Calculate averages using correct field names (filtered by city)
        const allStats = await cityStats
            .find(cityQuery)
            .sort({ data_date: -1 })
            .limit(100)
            .toArray();

        console.log('📊 Dashboard Overview - Total stats records:', allStats.length);

        // Filter out invalid data
        const validStats = allStats.filter(stat => 
            stat.avg_temp_c > -100 && 
            stat.avg_temp_c < 100 &&
            stat.avg_soil_moisture_pct > 0 &&
            stat.avg_soil_moisture_pct <= 100
        );

        console.log('📊 Dashboard Overview - Valid stats records:', validStats.length);

        const avgSoilMoisture = validStats.length > 0
            ? (validStats.reduce((sum, s) => sum + (s.avg_soil_moisture_pct || 0), 0) / validStats.length).toFixed(1)
            : 0;

        const avgTemperature = validStats.length > 0
            ? (validStats.reduce((sum, s) => sum + (s.avg_temp_c || 0), 0) / validStats.length).toFixed(1)
            : 0;

        const avgHumidity = validStats.length > 0
            ? (validStats.reduce((sum, s) => sum + (s.avg_humidity_pct || 0), 0) / validStats.length).toFixed(1)
            : 0;

        // Fix: disease_reports uses occurrence_count, not disease_cases
        const totalDiseaseCases = todayDiseases.reduce((sum, d) => sum + (d.occurrence_count || 0), 0);

        console.log('📊 Dashboard Overview calculated:', {
            avgSoilMoisture,
            avgTemperature,
            avgHumidity,
            totalDiseaseCases,
            alertCount
        });

        // Determine risk level
        let diseaseRisk = 'LOW';
        if (totalDiseaseCases > 10) diseaseRisk = 'HIGH';
        else if (totalDiseaseCases > 5) diseaseRisk = 'MEDIUM';

        // Irrigation recommendation
        let irrigationStatus = 'OPTIMAL';
        if (avgSoilMoisture < 30) irrigationStatus = 'NEEDED';
        else if (avgSoilMoisture < 40) irrigationStatus = 'MONITOR';

        res.json({
            avgSoilMoisture: parseFloat(avgSoilMoisture),
            avgTemperature: parseFloat(avgTemperature),
            avgHumidity: parseFloat(avgHumidity),
            diseaseRisk,
            totalDiseaseCases,
            irrigationStatus,
            activeAlerts: alertCount,
            lastUpdate: latestStats[0]?.data_date || today,
            city: req.user ? req.user.city : null,
            filteredBy: req.user ? 'My Farm' : 'All Locations'
        });

    } catch (error) {
        console.error('Error fetching overview:', error);
        res.status(500).json({ error: 'Failed to fetch overview data' });
    }
});

/**
 * My Farm Dashboard - Personalized view for authenticated farmer
 * GET /api/my-farm/overview
 */
app.get('/api/my-farm/overview', checkDbConnection, authenticateToken, async (req, res) => {
    try {
        // Only farmers can access My Farm
        if (req.user.role !== 'farmer') {
            return res.status(403).json({ 
                error: 'Access denied. My Farm is only available for farmer accounts.',
                hasData: false 
            });
        }

        const userCity = req.user.city;
        const cityStats = db.collection('city_stats');
        const activeAlerts = db.collection('active_alerts');
        
        // Get days parameter from query string (default: 30 days)
        const daysParam = req.query.days || '30';
        let daysLimit;
        
        if (daysParam === 'all') {
            daysLimit = 365; // Show up to 1 year for "all time"
        } else {
            daysLimit = parseInt(daysParam) || 30;
        }

        console.log(`🌾 Fetching farm data for: ${req.user.name} (${userCity}) - ${daysLimit} days`);

        // Get latest statistics for user's city with VALID data (skip -999 values)
        const latestStats = await cityStats
            .findOne(
                { 
                    city: userCity,
                    $or: [
                        { avg_soil_moisture_pct: { $gt: -900, $ne: null } },
                        { avg_temp_c: { $gt: -900, $ne: null } },
                        { avg_humidity_pct: { $gt: -900, $ne: null } }
                    ]
                },
                { sort: { data_date: -1 } }
            );

        console.log('🌾 Latest stats found:', latestStats ? {
            city: latestStats.city,
            date: latestStats.data_date,
            moisture: latestStats.avg_soil_moisture_pct,
            temp: latestStats.avg_temp_c,
            humidity: latestStats.avg_humidity_pct
        } : 'null');

        // Check if we have ANY valid data (not just the existence of a record)
        const hasValidData = latestStats && (
            (latestStats.avg_soil_moisture_pct !== null && latestStats.avg_soil_moisture_pct > -900) ||
            (latestStats.avg_temp_c !== null && latestStats.avg_temp_c > -900) ||
            (latestStats.avg_humidity_pct !== null && latestStats.avg_humidity_pct > -900)
        );

        if (!latestStats || !hasValidData) {
            console.log('⚠️ No valid sensor data available for', userCity);
            return res.json({
                message: `No valid sensor data available for ${userCity} yet. All recent readings show missing data (-999). Please check back later when sensors are operational.`,
                city: userCity,
                hasData: false
            });
        }

        // Filter out invalid sensor readings (NASA data uses -999 for missing values)
        const getValidValue = (value, defaultValue = 0) => {
            if (value === null || value === undefined || value < -900) {
                return defaultValue;
            }
            return value;
        };

        // Get recent statistics for trends (only valid data)
        const recentStats = await cityStats
            .find({ city: userCity })
            .sort({ data_date: -1 })
            .limit(daysLimit)
            .toArray();

        // Filter and calculate averages using only valid values
        const validMoisture = recentStats.filter(s => s.avg_soil_moisture_pct > -900).map(s => s.avg_soil_moisture_pct);
        const validTemp = recentStats.filter(s => s.avg_temp_c > -900).map(s => s.avg_temp_c);
        const validHumidity = recentStats.filter(s => s.avg_humidity_pct > -900).map(s => s.avg_humidity_pct);

        const avgSoilMoisture = validMoisture.length > 0 
            ? (validMoisture.reduce((sum, v) => sum + v, 0) / validMoisture.length).toFixed(1)
            : '0';
        const avgTemperature = validTemp.length > 0
            ? (validTemp.reduce((sum, v) => sum + v, 0) / validTemp.length).toFixed(1)
            : '0';
        const avgHumidity = validHumidity.length > 0
            ? (validHumidity.reduce((sum, v) => sum + v, 0) / validHumidity.length).toFixed(1)
            : '0';

        console.log('🌾 Calculated averages:', { avgSoilMoisture, avgTemperature, avgHumidity });

        // Get active alerts for user's city
        const alerts = await activeAlerts
            .find({ city: userCity })
            .sort({ risk_probability: -1 })
            .limit(5)
            .toArray();

        // Get disease counts for user's city
        const diseaseCount = await activeAlerts.countDocuments({
            city: userCity,
            alert_type: { $regex: /disease|blight|wilt|rot/i }
        });

        // Recommendations based on current conditions (using valid values only)
        const recommendations = [];
        
        const currentMoisture = getValidValue(latestStats.avg_soil_moisture_pct, 50);
        const currentTemp = getValidValue(latestStats.avg_temp_c, 15);
        const currentHumidity = getValidValue(latestStats.avg_humidity_pct, 60);
        
        if (currentMoisture < 30 && currentMoisture > 0) {
            recommendations.push({
                type: 'irrigation',
                severity: 'high',
                message: `Soil moisture is low (${currentMoisture.toFixed(1)}%). Irrigate soon.`,
                action: 'Schedule irrigation within 24 hours'
            });
        }

        if (currentHumidity > 80 && currentTemp > 20) {
            recommendations.push({
                type: 'disease_prevention',
                severity: 'medium',
                message: 'High humidity and warm temperature increase disease risk',
                action: 'Apply preventive fungicide treatment'
            });
        }

        if (alerts.length > 0) {
            recommendations.push({
                type: 'alert',
                severity: 'high',
                message: `You have ${alerts.length} active alert(s) requiring attention`,
                action: 'Review alerts and take necessary actions'
            });
        }

        res.json({
            hasData: true,
            farmInfo: {
                city: userCity,
                zone: req.user.farmZone || 'N/A',
                farmerName: req.user.name
            },
            currentConditions: {
                soilMoisture: getValidValue(latestStats.avg_soil_moisture_pct, 0),
                temperature: getValidValue(latestStats.avg_temp_c, 0),
                humidity: getValidValue(latestStats.avg_humidity_pct, 0),
                soilPH: getValidValue(latestStats.avg_soil_ph, 7.0),
                lastUpdate: latestStats.data_date
            },
            weeklyAverages: {
                soilMoisture: parseFloat(avgSoilMoisture),
                temperature: parseFloat(avgTemperature),
                humidity: parseFloat(avgHumidity)
            },
            alerts: {
                total: alerts.length,
                diseaseAlerts: diseaseCount,
                recentAlerts: alerts.map(a => ({
                    type: a.alert_type,
                    severity: a.severity,
                    message: a.message,
                    riskProbability: a.risk_probability,
                    timestamp: a.timestamp
                }))
            },
            recommendations,
            trends: recentStats.reverse().map(s => {
                // Parse date string (format: YYYYMMDD or ISO string)
                let dateStr = s.data_date;
                if (typeof dateStr === 'string' && dateStr.length === 8) {
                    // Convert YYYYMMDD to YYYY-MM-DD
                    dateStr = `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
                }
                return {
                    date: dateStr, // Already formatted as YYYY-MM-DD
                    moisture: getValidValue(s.avg_soil_moisture_pct, 0),
                    temperature: getValidValue(s.avg_temp_c, 0),
                    humidity: getValidValue(s.avg_humidity_pct, 0)
                };
            })
        });

    } catch (error) {
        console.error('Error fetching my farm data:', error);
        res.status(500).json({ error: 'Failed to fetch farm data', hasData: false });
    }
});

/**
 * City Statistics - Historical data per city
 * Used by: Analyst View
 */
app.get('/api/stats/cities', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const { city, startDate, endDate, limit = 100 } = req.query;

        console.log('📊 Fetching city stats - Query params:', { city, startDate, endDate, limit });

        const query = {};
        
        // Role-based city filtering
        if (req.user) {
            if (req.user.role !== 'admin') {
                // Farmers can only see their city
                query.city = req.user.city;
                console.log('🔒 Farmer - filtering city stats for:', req.user.city);
            } else if (city) {
                // Admins can filter by any city
                query.city = city;
            }
        } else if (city) {
            // Public access with city filter
            query.city = city;
        }
        
        if (startDate || endDate) {
            query.data_date = {};
            if (startDate) query.data_date.$gte = startDate;
            if (endDate) query.data_date.$lte = endDate;
        }

        console.log('📊 MongoDB query:', JSON.stringify(query));

        const stats = await db.collection('city_stats')
            .find(query)
            .sort({ data_date: -1 })
            .limit(parseInt(limit))
            .toArray();

        // Filter out invalid data (placeholder values like -999, -99900)
        const validStats = stats.filter(stat => 
            stat.avg_temp_c > -100 && 
            stat.avg_temp_c < 100 &&
            stat.avg_soil_moisture_pct > 0 &&
            stat.avg_soil_moisture_pct <= 100
        );

        console.log(`📊 Found ${stats.length} records for city: ${city || 'ALL'}, valid: ${validStats.length}`);
        if (validStats.length > 0) {
            console.log('📊 First valid record city:', validStats[0].city);
            console.log('📊 Sample data:', validStats[0].avg_temp_c, validStats[0].avg_soil_moisture_pct);
        }

        res.json({ stats: validStats, count: validStats.length });

    } catch (error) {
        console.error('Error fetching city stats:', error);
        res.status(500).json({ error: 'Failed to fetch city statistics' });
    }
});

/**
 * Disease Analytics - Disease frequency and trends
 * Used by: Disease Analytics Dashboard
 */
app.get('/api/analytics/diseases', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const { startDate, endDate, city } = req.query;

        // Build query with role-based city filtering
        const query = {};
        
        // NOTE: disease_reports collection doesn't have city field
        // So we show all diseases for now, or filter by other fields
        // Future improvement: Add city field to disease_reports
        
        // For now, we'll show all diseases regardless of city
        // since disease data is aggregated at national level
        console.log(`🦠 Fetching disease analytics (no city filtering - national data)`);
        
        if (startDate || endDate) {
            query.last_updated = {};
            if (startDate) query.last_updated.$gte = new Date(startDate);
            if (endDate) query.last_updated.$lte = new Date(endDate);
        }

        const diseases = await db.collection('disease_reports')
            .find(query)
            .sort({ occurrence_count: -1 })
            .limit(50)
            .toArray();

        console.log(`🦠 Disease analytics - Found ${diseases.length} disease reports`);
        if (diseases.length > 0) {
            console.log(`🦠 Sample disease:`, diseases[0].disease_name, 'count:', diseases[0].occurrence_count);
        }
        
        // Get unique disease types with their total counts
        const diseaseByName = {};
        diseases.forEach(d => {
            const name = d.disease_name || 'Unknown';
            if (!diseaseByName[name]) {
                diseaseByName[name] = 0;
            }
            diseaseByName[name] += d.occurrence_count || 0;
        });

        console.log(`🦠 Diseases by name:`, diseaseByName);

        // Calculate total disease cases
        const totalCases = diseases.reduce((sum, d) => sum + (d.occurrence_count || 0), 0);

        res.json({
            diseases: diseases,
            total: diseases.length,
            totalCases: totalCases,
            byType: diseaseByName,
            timeline: diseases
        });

    } catch (error) {
        console.error('Error fetching disease analytics:', error);
        res.status(500).json({ error: 'Failed to fetch disease analytics' });
    }
});

/**
 * Active Alerts - Critical conditions requiring attention
 * Used by: Farmer View, Alert Dashboard (with optional location filtering)
 */
app.get('/api/alerts', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const { city, alertType, limit = 50 } = req.query;

        const query = {};
        
        // Role-based filtering
        if (req.user) {
            if (req.user.role !== 'admin') {
                // Farmers MUST see only their city - ignore city query parameter
                query.city = req.user.city;
                console.log('🔒 Farmer authenticated - filtering alerts for:', req.user.city);
            } else if (city) {
                // Admins can filter by any city
                query.city = city;
                console.log('👑 Admin filtering alerts for:', city);
            } else {
                console.log('👑 Admin viewing all cities alerts');
            }
        } else if (city) {
            // Public access with city filter
            query.city = city;
            console.log('👤 Public filtering alerts for:', city);
        } else {
            console.log('👤 Public viewing all cities alerts');
        }
        
        if (alertType) query.alert_type = alertType;

        console.log('🚨 Fetching alerts - Query params:', { city, alertType, limit });

        const alerts = await db.collection('active_alerts')
            .find(query)
            .sort({ data_date: -1 })
            .limit(parseInt(limit))
            .toArray();

        console.log(`🚨 Found ${alerts.length} alerts`);
        if (alerts.length > 0) {
            console.log('🚨 Sample alert:', {
                severity: alerts[0].severity,
                alert_type: alerts[0].alert_type,
                city: alerts[0].city
            });
        }

        // Group by severity
        const bySeverity = {
            CRITICAL: alerts.filter(a => a.severity === 'CRITICAL').length,
            HIGH: alerts.filter(a => a.severity === 'HIGH').length,
            MEDIUM: alerts.filter(a => a.severity === 'MEDIUM').length,
            LOW: alerts.filter(a => a.severity === 'LOW').length
        };

        console.log('🚨 Alerts by severity:', bySeverity);

        // Group by city for debugging
        const byCity = {};
        alerts.forEach(a => {
            const city = a.city || 'Unknown';
            byCity[city] = (byCity[city] || 0) + 1;
        });
        console.log('🚨 Alerts by city:', byCity);

        res.json({
            total: alerts.length,
            bySeverity,
            byCity,
            alerts
        });

    } catch (error) {
        console.error('Error fetching alerts:', error);
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

/**
 * Advanced Analytics - Correlations and trends from Spark
 * Used by: Analyst View
 */
app.get('/api/analytics/advanced', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const query = {};
        
        // Role-based city filtering for advanced analytics
        if (req.user && req.user.role !== 'admin') {
            query.city = req.user.city;
            console.log('🔒 Farmer - filtering advanced analytics for:', req.user.city);
        }
        
        const analytics = await db.collection('advanced_analytics')
            .find(query)
            .sort({ data_date: -1 })
            .limit(30)
            .toArray();

        res.json(analytics);

    } catch (error) {
        console.error('Error fetching advanced analytics:', error);
        res.status(500).json({ error: 'Failed to fetch advanced analytics' });
    }
});

/**
 * City List - Available cities in the system
 */
app.get('/api/cities', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        let cities;
        
        // Role-based city list
        if (req.user && req.user.role !== 'admin') {
            // Farmers can only see their own city
            cities = [req.user.city];
            console.log('🔒 Farmer - returning only their city:', req.user.city);
        } else {
            // Admins and public can see all cities
            cities = await db.collection('city_stats')
                .distinct('city');
            console.log('👑 Admin/Public - returning all cities:', cities.length);
        }

        res.json({ cities });

    } catch (error) {
        console.error('Error fetching cities:', error);
        res.status(500).json({ error: 'Failed to fetch cities' });
    }
});

/**
 * Statistics Summary - Aggregated metrics
 * Used by: Analyst Dashboard
 */
app.get('/api/stats/summary', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const { startDate, endDate, city } = req.query;

        const matchStage = {};
        
        // Role-based city filtering
        if (req.user && req.user.role !== 'admin') {
            // Farmers can only see their city summary
            matchStage.city = req.user.city;
            console.log('🔒 Farmer - filtering summary for:', req.user.city);
        } else if (city) {
            // Admins can filter by any city
            matchStage.city = city;
        }
        
        if (startDate || endDate) {
            matchStage.data_date = {};
            if (startDate) matchStage.data_date.$gte = startDate;
            if (endDate) matchStage.data_date.$lte = endDate;
        }

        console.log('📈 Summary stats - Query params:', { city, startDate, endDate });

        // Aggregate city statistics with valid data only
        const summary = await db.collection('city_stats').aggregate([
            { 
                $match: {
                    ...matchStage,
                    avg_temp_c: { $gt: -100, $lt: 100 },
                    avg_soil_moisture_pct: { $gt: 0, $lte: 100 }
                }
            },
            {
                $group: {
                    _id: null,
                    avgTemperature: { $avg: '$avg_temp_c' },
                    avgHumidity: { $avg: '$avg_humidity_pct' },
                    avgSoilMoisture: { $avg: '$avg_soil_moisture_pct' },
                    avgSoilPH: { $avg: '$avg_soil_ph' },
                    totalRecords: { $sum: 1 },
                    totalDiseased: { $sum: '$diseased_count' },
                    totalHealthy: { $sum: '$healthy_count' }
                }
            }
        ]).toArray();

        const result = summary[0] || {
            avgTemperature: 0,
            avgHumidity: 0,
            avgSoilMoisture: 0,
            avgSoilPH: 0,
            totalRecords: 0,
            totalDiseased: 0,
            totalHealthy: 0
        };

        // Calculate disease rate
        result.diseaseRate = result.totalRecords > 0
            ? ((result.totalDiseased / result.totalRecords) * 100).toFixed(2)
            : 0;

        // Add totalDiseaseCases for compatibility
        result.totalDiseaseCases = result.totalDiseased || 0;

        console.log('📈 Summary result:', {
            avgTemp: result.avgTemperature?.toFixed(1),
            totalDiseased: result.totalDiseased,
            totalHealthy: result.totalHealthy,
            diseaseRate: result.diseaseRate
        });

        res.json(result);

    } catch (error) {
        console.error('Error fetching summary:', error);
        res.status(500).json({ error: 'Failed to fetch summary' });
    }
});

/**
 * Time Series Data - Historical trends
 * Used by: Charts and Graphs
 */
app.get('/api/timeseries', checkDbConnection, optionalAuth, async (req, res) => {
    try {
        const { metric = 'temperature', city, days = 30 } = req.query;

        const query = {};
        
        // Role-based city filtering
        if (req.user && req.user.role !== 'admin') {
            // Farmers can only see their city timeseries
            query.city = req.user.city;
            console.log('🔒 Farmer - filtering timeseries for:', req.user.city);
        } else if (city) {
            // Admins can filter by any city
            query.city = city;
        }

        // Get last N days
        const data = await db.collection('city_stats')
            .find(query)
            .sort({ data_date: -1 })
            .limit(parseInt(days) * 2) // Get more to account for filtering
            .toArray();

        // Filter out invalid data
        const validData = data.filter(d => 
            d.avg_temp_c > -100 && 
            d.avg_temp_c < 100 &&
            d.avg_soil_moisture_pct > 0 &&
            d.avg_soil_moisture_pct <= 100
        ).slice(0, parseInt(days)); // Take only requested days after filtering

        // Format for charts - include all metrics with correct field names
        const timeseries = validData.reverse().map(d => ({
            date: d.data_date,
            avgTemperature: d.avg_temp_c,
            avgHumidity: d.avg_humidity_pct,
            avgSoilMoisture: d.avg_soil_moisture_pct,
            avgPH: d.avg_soil_ph,
            city: d.city
        }));

        res.json({ data: timeseries, count: timeseries.length });

    } catch (error) {
        console.error('Error fetching timeseries:', error);
        res.status(500).json({ error: 'Failed to fetch timeseries data' });
    }
});

// ============================================================
// START SERVER
// ============================================================

async function startServer() {
    console.log('============================================================');
    console.log('🌾 Smart Agriculture API Server');
    console.log('============================================================');
    console.log('🔄 Connecting to MongoDB...');
    console.log('📍 Database:', DB_NAME);
    
    await connectToMongoDB();

    app.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
        console.log(`📊 API: http://localhost:${PORT}/api`);
        console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
        console.log('============================================================');
    });
}

startServer();
