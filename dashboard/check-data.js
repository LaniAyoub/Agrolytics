const { MongoClient } = require('mongodb');
require('dotenv').config();

(async () => {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    const db = client.db('smart_agriculture');
    
    console.log('🔍 Searching for valid sensor data...\n');
    
    // Check for any valid data
    const validData = await db.collection('city_stats').findOne({
        avg_soil_moisture_pct: { $gt: -900, $ne: null }
    }, { sort: { data_date: -1 } });
    
    if (validData) {
        console.log('✅ Valid data found:');
        console.log('   City:', validData.city);
        console.log('   Moisture:', validData.avg_soil_moisture_pct);
        console.log('   Temp:', validData.avg_temp_c);
        console.log('   Date:', validData.data_date);
    } else {
        console.log('❌ NO VALID DATA FOUND in entire database!');
        console.log('   All records have -999 (NASA missing data placeholder)');
        console.log('\n💡 Solution: Re-run the data seeding script with valid test data');
    }
    
    // Count records
    const total = await db.collection('city_stats').countDocuments();
    const invalid = await db.collection('city_stats').countDocuments({
        avg_soil_moisture_pct: { $lt: -900 }
    });
    
    console.log(`\n📊 Database Statistics:`);
    console.log(`   Total records: ${total}`);
    console.log(`   Invalid records (-999): ${invalid}`);
    console.log(`   Valid records: ${total - invalid}`);
    
    await client.close();
})();
