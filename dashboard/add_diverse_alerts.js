require('dotenv').config();
const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://ahmedkhalilomran:Ahmedomran123@cluster0.fzinu.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Diverse alert types based on common agricultural issues
const alertTypes = [
    {
        alert_type: 'Low Soil Moisture',
        severity: 'HIGH',
        message: 'Soil moisture levels have dropped below critical threshold',
        recommendation: 'Immediate irrigation required to prevent crop stress',
        risk_probability: 0.92
    },
    {
        alert_type: 'High Temperature Stress',
        severity: 'MEDIUM',
        message: 'Temperature exceeds optimal range for current crops',
        recommendation: 'Consider shade protection and increased watering frequency',
        risk_probability: 0.75
    },
    {
        alert_type: 'Drought Stress / Wilt',
        severity: 'CRITICAL',
        message: 'Multiple indicators suggest severe drought stress',
        recommendation: 'Emergency irrigation and mulching recommended',
        risk_probability: 0.88
    },
    {
        alert_type: 'Powdery Mildew Risk',
        severity: 'MEDIUM',
        message: 'Environmental conditions favorable for powdery mildew development',
        recommendation: 'Apply preventive fungicide, improve air circulation',
        risk_probability: 0.68
    },
    {
        alert_type: 'Bacterial Spot',
        severity: 'HIGH',
        message: 'Bacterial spot disease detected in nearby fields',
        recommendation: 'Remove infected plants, apply copper-based bactericide',
        risk_probability: 0.79
    },
    {
        alert_type: 'Root Rot Risk',
        severity: 'HIGH',
        message: 'Excessive soil moisture creating root rot conditions',
        recommendation: 'Improve drainage, reduce watering frequency',
        risk_probability: 0.82
    },
    {
        alert_type: 'Pest Infestation Warning',
        severity: 'MEDIUM',
        message: 'Increased pest activity reported in the region',
        recommendation: 'Scout fields regularly, consider integrated pest management',
        risk_probability: 0.71
    },
    {
        alert_type: 'Nutrient Deficiency',
        severity: 'MEDIUM',
        message: 'Soil analysis indicates potential nitrogen deficiency',
        recommendation: 'Apply nitrogen-rich fertilizer or organic compost',
        risk_probability: 0.65
    },
    {
        alert_type: 'Frost Warning',
        severity: 'CRITICAL',
        message: 'Temperature expected to drop below freezing point',
        recommendation: 'Protect sensitive crops with covers or row tunnels',
        risk_probability: 0.94
    },
    {
        alert_type: 'Excessive Humidity',
        severity: 'MEDIUM',
        message: 'High humidity levels increase fungal disease risk',
        recommendation: 'Ensure proper ventilation and spacing between plants',
        risk_probability: 0.73
    }
];

const cities = ['Sfax', 'Sousse', 'Tunis', 'Tabarka', 'Kairouan', 'Bizerte', 'Gabès', 'Monastir'];

async function addDiverseAlerts() {
    const client = new MongoClient(MONGODB_URI);
    
    try {
        await client.connect();
        const db = client.db('smart_agriculture');
        const alertsCollection = db.collection('active_alerts');
        
        console.log('🔄 Clearing old alerts...');
        const deleteResult = await alertsCollection.deleteMany({});
        console.log(`✅ Deleted ${deleteResult.deletedCount} old alerts\n`);
        
        console.log('➕ Adding diverse alert types...\n');
        
        const newAlerts = [];
        
        // Generate 10-15 alerts per city with variety
        cities.forEach(city => {
            // Randomly select 5-8 alert types for this city
            const numAlerts = Math.floor(Math.random() * 4) + 5; // 5-8 alerts
            const shuffledTypes = [...alertTypes].sort(() => Math.random() - 0.5);
            
            for (let i = 0; i < numAlerts && i < shuffledTypes.length; i++) {
                const alertType = shuffledTypes[i];
                
                // Create 1-2 instances of this alert type for the city
                const instances = Math.floor(Math.random() * 2) + 1; // 1-2 instances
                
                for (let j = 0; j < instances; j++) {
                    newAlerts.push({
                        city: city,
                        alert_type: alertType.alert_type,
                        severity: alertType.severity,
                        message: alertType.message,
                        recommendation: alertType.recommendation,
                        risk_probability: alertType.risk_probability + (Math.random() * 0.1 - 0.05), // Slight variation
                        timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000), // Random time in last 7 days
                        status: 'ACTIVE',
                        affected_area_hectares: Math.floor(Math.random() * 50) + 10
                    });
                }
            }
        });
        
        console.log(`📊 Inserting ${newAlerts.length} diverse alerts...`);
        const result = await alertsCollection.insertMany(newAlerts);
        console.log(`✅ Successfully inserted ${result.insertedCount} alerts\n`);
        
        // Show summary
        const summary = {};
        newAlerts.forEach(alert => {
            summary[alert.alert_type] = (summary[alert.alert_type] || 0) + 1;
        });
        
        console.log('📋 Alert Distribution:');
        Object.entries(summary)
            .sort((a, b) => b[1] - a[1])
            .forEach(([type, count]) => {
                console.log(`  ${type}: ${count} alerts`);
            });
        
        console.log('\n✨ Database updated successfully!');
        console.log('\n💡 Now your alerts will show variety across:');
        console.log('   - Disease types (Blight, Mildew, Bacterial, Root Rot)');
        console.log('   - Environmental alerts (Moisture, Temperature, Frost)');
        console.log('   - Pest warnings');
        console.log('   - Nutrient issues');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
    }
}

addDiverseAlerts();
