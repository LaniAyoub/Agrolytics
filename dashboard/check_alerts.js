require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://ahmedkhalilomran:Ahmedomran123@cluster0.fzinu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

async function checkAlerts() {
    const client = new MongoClient(MONGODB_URI);
    
    try {
        await client.connect();
        const db = client.db('smart_agriculture');
        
        console.log('🔍 Checking Alerts in Database...\n');
        
        // Get all alerts
        const alerts = await db.collection('active_alerts').find({}).toArray();
        console.log(`📊 Total Alerts: ${alerts.length}\n`);
        
        // Group by alert type
        const alertTypes = {};
        alerts.forEach(alert => {
            const type = alert.alert_type || 'Unknown';
            if (!alertTypes[type]) {
                alertTypes[type] = [];
            }
            alertTypes[type].push(alert);
        });
        
        console.log('📋 Alert Types Distribution:\n');
        Object.entries(alertTypes)
            .sort((a, b) => b[1].length - a[1].length)
            .forEach(([type, items]) => {
                console.log(`  ${type}: ${items.length} alerts`);
                items.forEach(item => {
                    console.log(`    - City: ${item.city}, Severity: ${item.severity}, Risk: ${item.risk_probability}%`);
                });
                console.log('');
            });
        
        // Check disease-related alerts
        const diseaseAlerts = alerts.filter(a => 
            a.alert_type && (
                a.alert_type.toLowerCase().includes('disease') ||
                a.alert_type.toLowerCase().includes('blight') ||
                a.alert_type.toLowerCase().includes('wilt') ||
                a.alert_type.toLowerCase().includes('rot') ||
                a.alert_type.toLowerCase().includes('fungal')
            )
        );
        
        console.log(`\n🦠 Disease-Related Alerts: ${diseaseAlerts.length}`);
        diseaseAlerts.forEach(alert => {
            console.log(`  - ${alert.alert_type} (${alert.city})`);
        });
        
        // Check alert generation logic
        console.log('\n\n💡 Checking Alert Generation Rules:\n');
        
        // Get city stats to see what should trigger alerts
        const stats = await db.collection('city_stats').find({}).sort({ data_date: -1 }).limit(10).toArray();
        
        console.log('Recent City Stats:');
        stats.forEach(stat => {
            console.log(`  ${stat.city} (${stat.data_date}):`);
            console.log(`    Moisture: ${stat.avg_soil_moisture_pct}%`);
            console.log(`    Temp: ${stat.avg_temp_c}°C`);
            console.log(`    Humidity: ${stat.avg_humidity_pct}%`);
            
            // Check if conditions should trigger alerts
            if (stat.avg_soil_moisture_pct < 30) {
                console.log(`    ⚠️ Should trigger: Low Moisture Alert!`);
            }
            if (stat.avg_temp_c > 35) {
                console.log(`    ⚠️ Should trigger: High Temperature Alert!`);
            }
            console.log('');
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

checkAlerts();
