const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI;

async function pingDatabase() {
    try {
        const client = new MongoClient(uri);
        await client.connect();
        
        const db = client.db('smart_agriculture');
        await db.command({ ping: 1 });
        
        console.log('✅ Ping successful:', new Date().toLocaleString());
        
        await client.close();
    } catch (error) {
        console.log('❌ Ping failed:', error.message);
    }
}

// Ping every 30 minutes to prevent auto-pause
const INTERVAL = 30 * 60 * 1000; // 30 minutes

console.log('============================================================');
console.log('🔄 MongoDB Keep-Alive Service');
console.log('============================================================');
console.log('📍 This service pings MongoDB every 30 minutes');
console.log('📍 Prevents free tier auto-pause (60 min inactivity)');
console.log('📍 Press Ctrl+C to stop');
console.log('============================================================');
console.log('');

// Initial ping
pingDatabase();

// Schedule recurring pings
setInterval(pingDatabase, INTERVAL);

console.log('⏰ Next ping in 30 minutes');
