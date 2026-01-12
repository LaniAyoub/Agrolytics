/**
 * Seed Demo User Accounts
 * Creates sample farmer accounts for testing
 */

const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.MONGODB_DATABASE || 'smart_agriculture';

const demoUsers = [
    {
        email: 'farmer@tunis.tn',
        password: 'password123',
        name: 'Ahmed Ben Ali',
        city: 'Tunis',
        farmZone: 'Zone North',
        phone: '+216 20 123 456',
        role: 'farmer'
    },
    {
        email: 'farmer@sfax.tn',
        password: 'password123',
        name: 'Fatma Trabelsi',
        city: 'Sfax',
        farmZone: 'Zone South',
        phone: '+216 21 234 567',
        role: 'farmer'
    },
    {
        email: 'farmer@sousse.tn',
        password: 'password123',
        name: 'Mohamed Sassi',
        city: 'Sousse',
        farmZone: 'Zone East',
        phone: '+216 22 345 678',
        role: 'farmer'
    },
    {
        email: 'farmer@tabarka.tn',
        password: 'password123',
        name: 'Leila Hammami',
        city: 'Tabarka',
        farmZone: 'Zone West',
        phone: '+216 23 456 789',
        role: 'farmer'
    },
    {
        email: 'admin@agropulse.tn',
        password: 'admin123',
        name: 'System Administrator',
        city: 'Tunis',
        farmZone: null,
        phone: '+216 70 000 000',
        role: 'admin'
    }
];

async function seedUsers() {
    console.log('=' .repeat(60));
    console.log('Seeding Demo User Accounts');
    console.log('=' .repeat(60));

    let client;

    try {
        // Connect to MongoDB
        console.log('\n🔗 Connecting to MongoDB...');
        client = new MongoClient(MONGODB_URI);
        await client.connect();
        
        const db = client.db(DB_NAME);
        const usersCollection = db.collection('users');
        
        console.log(`✅ Connected to database: ${DB_NAME}`);

        // Clear existing demo users
        console.log('\n🗑️  Clearing existing demo users...');
        const deleteResult = await usersCollection.deleteMany({
            email: { $in: demoUsers.map(u => u.email.toLowerCase()) }
        });
        console.log(`✅ Deleted ${deleteResult.deletedCount} existing demo users`);

        // Hash passwords and insert users
        console.log('\n👥 Creating demo users...');
        const salt = await bcrypt.genSalt(10);
        
        const usersToInsert = await Promise.all(
            demoUsers.map(async (user) => ({
                email: user.email.toLowerCase(),
                password: await bcrypt.hash(user.password, salt),
                name: user.name,
                city: user.city,
                farmZone: user.farmZone,
                phone: user.phone,
                role: user.role,
                createdAt: new Date(),
                lastLogin: null,
                isActive: true
            }))
        );

        const insertResult = await usersCollection.insertMany(usersToInsert);
        console.log(`✅ Created ${insertResult.insertedCount} demo users`);

        // Display created accounts
        console.log('\n📋 Demo Accounts Created:');
        console.log('-' .repeat(60));
        for (const user of demoUsers) {
            console.log(`  👤 ${user.name}`);
            console.log(`     Email: ${user.email}`);
            console.log(`     Password: ${user.password}`);
            console.log(`     City: ${user.city}`);
            console.log(`     Role: ${user.role}`);
            console.log('');
        }

        console.log('=' .repeat(60));
        console.log('✅ Demo users seeded successfully!');
        console.log('💡 Use these credentials to login to the dashboard');
        console.log('=' .repeat(60));

    } catch (error) {
        console.error('\n❌ Error seeding users:', error);
        process.exit(1);
    } finally {
        if (client) {
            await client.close();
            console.log('\n🔌 Database connection closed');
        }
    }
}

// Run the seeder
seedUsers();
