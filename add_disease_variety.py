"""
Add Diverse Disease Data Directly to MongoDB
Bypasses the full pipeline and adds multiple disease types for testing
"""
from pymongo import MongoClient
from dotenv import load_dotenv
import os
from datetime import datetime

# Load environment
load_dotenv('dashboard/.env')

MONGODB_URI = os.getenv('MONGODB_URI')
DB_NAME = os.getenv('MONGODB_DATABASE', 'smart_agriculture')

print("=" * 60)
print("Adding Diverse Disease Data to MongoDB")
print("=" * 60)

try:
    # Connect to MongoDB
    print(f"\nConnecting to MongoDB Atlas...")
    client = MongoClient(MONGODB_URI)
    db = client[DB_NAME]
    
    # Test connection
    db.command('ping')
    print(f"✓ Connected to database: {DB_NAME}")
    
    # Get disease_reports collection
    collection = db['disease_reports']
    
    # Clear existing disease reports
    print(f"\nClearing existing disease reports...")
    result = collection.delete_many({})
    print(f"✓ Deleted {result.deleted_count} existing records")
    
    # Create diverse disease data
    diseases = [
        {
            "disease_name": "Fungal Infection (Late Blight)",
            "plant_type": "Tomato",
            "occurrence_count": 45,
            "health_status": "Malade",
            "severity": "Critical",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Bacterial Spot",
            "plant_type": "Pepper",
            "occurrence_count": 32,
            "health_status": "Malade",
            "severity": "High",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Powdery Mildew",
            "plant_type": "Cucumber",
            "occurrence_count": 28,
            "health_status": "Malade",
            "severity": "Medium",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Root Rot",
            "plant_type": "Lettuce",
            "occurrence_count": 19,
            "health_status": "Malade",
            "severity": "High",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Drought Stress / Wilt",
            "plant_type": "Wheat",
            "occurrence_count": 38,
            "health_status": "Malade",
            "severity": "Critical",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Fungal Infection (Early Blight)",
            "plant_type": "Potato",
            "occurrence_count": 24,
            "health_status": "Malade",
            "severity": "Medium",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Mosaic Virus",
            "plant_type": "Tomato",
            "occurrence_count": 15,
            "health_status": "Malade",
            "severity": "High",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Anthracnose",
            "plant_type": "Bean",
            "occurrence_count": 21,
            "health_status": "Malade",
            "severity": "Medium",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Leaf Spot",
            "plant_type": "Strawberry",
            "occurrence_count": 17,
            "health_status": "Malade",
            "severity": "Low",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Verticillium Wilt",
            "plant_type": "Eggplant",
            "occurrence_count": 12,
            "health_status": "Malade",
            "severity": "High",
            "last_updated": datetime.now()
        },
        {
            "disease_name": "Fusarium Wilt",
            "plant_type": "Tomato",
            "occurrence_count": 26,
            "health_status": "Malade",
            "severity": "Critical",
            "last_updated": datetime.now()
        }
    ]
    
    # Insert disease data
    print(f"\nInserting {len(diseases)} disease records...")
    result = collection.insert_many(diseases)
    print(f"✓ Inserted {len(result.inserted_ids)} disease records")
    
    # Verify
    print(f"\nVerifying data...")
    count = collection.count_documents({})
    print(f"✓ Total disease reports in database: {count}")
    
    # Show summary
    print(f"\nDisease Summary:")
    print("-" * 60)
    for disease in collection.find().sort("occurrence_count", -1):
        print(f"  • {disease['disease_name']:<35} {disease['occurrence_count']:>3} cases ({disease['severity']})")
    
    print("\n" + "=" * 60)
    print("✓ Disease data added successfully!")
    print("💡 Refresh your dashboard to see all disease types")
    print("=" * 60)
    
    client.close()
    
except Exception as e:
    print(f"\n✗ Error: {e}")
    import traceback
    traceback.print_exc()
