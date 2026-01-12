const { MongoClient } = require('mongodb');
require('dotenv').config();

const uri = process.env.MONGODB_URI || 'mongodb+srv://ahmedkhalilomrani0306_db_user:hor123456@cluster0.gpskyzb.mongodb.net/smart_agriculture?retryWrites=true&w=majority';

async function testConnection() {
    console.log('============================================================');
    console.log('🧪 MongoDB Connection Test');
    console.log('============================================================');
    console.log('📍 URI:', uri.substring(0, 40) + '...');
    console.log('');
    
    const options = {
        tls: true,
        tlsAllowInvalidCertificates: true,
        tlsAllowInvalidHostnames: true,
        serverSelectionTimeoutMS: 10000,
    };
    
    try {
        console.log('🔄 Attempting connection...');
        const client = new MongoClient(uri, options);
        await client.connect();
        console.log('✅ SUCCESS: Connected to MongoDB!');
        console.log('');
        
        const db = client.db('smart_agriculture');
        
        // Test database access
        console.log('📦 Testing database access...');
        const collections = await db.listCollections().toArray();
        console.log('✅ Collections found:', collections.length);
        collections.forEach(c => console.log('   -', c.name));
        console.log('');
        
        // Test reading data
        console.log('📊 Testing data access...');
        const users = await db.collection('users').countDocuments();
        const cityStats = await db.collection('city_stats').countDocuments();
        console.log('✅ Users count:', users);
        console.log('✅ City stats count:', cityStats);
        console.log('');
        
        await client.close();
        console.log('============================================================');
        console.log('🎉 ALL TESTS PASSED - MongoDB connection is working!');
        console.log('============================================================');
        process.exit(0);
        
    } catch (error) {
        console.log('❌ CONNECTION FAILED');
        console.log('');
        console.log('Error:', error.message);
        console.log('');
        console.log('============================================================');
        console.log('💡 TROUBLESHOOTING STEPS:');
        console.log('============================================================');
        console.log('1. Check MongoDB Atlas dashboard: https://cloud.mongodb.com/');
        console.log('2. Verify cluster is running (not paused)');
        console.log('3. Check Network Access - whitelist your IP');
        console.log('4. Get fresh connection string from Atlas');
        console.log('5. Try MongoDB Compass to test connection');
        console.log('6. Check MONGODB_FIX.md for detailed solutions');
        console.log('============================================================');
        process.exit(1);
    }
}

testConnection();
