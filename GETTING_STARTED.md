# 🚀 Getting Started with AgroPulse

Welcome to AgroPulse! This guide will help you get up and running in just a few minutes.

## ⚡ Quick Start (5 Minutes)

### Step 1: Run the Automated Setup

Open PowerShell in the project directory and run:

```powershell
.\QUICK_SETUP.ps1
```

This script will:
- ✅ Check if you have Python 3.8+ and Node.js 18+
- ✅ Install all dependencies automatically
- ✅ Set up your environment
- ✅ Guide you through configuration

### Step 2: Configure MongoDB

You need a **free** MongoDB Atlas account:

1. Go to [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Try Free"
3. Create a free M0 cluster (takes ~3 minutes)
4. Click "Connect" → "Connect your application"
5. Copy the connection string
6. Paste it into your `.env` file

**Example .env file:**
```env
MONGODB_URI=mongodb+srv://youruser:yourpass@cluster0.xxxxx.mongodb.net/smart_agriculture?retryWrites=true&w=majority
JWT_SECRET=change-this-to-something-random
PORT=3000
NODE_ENV=development
```

### Step 3: Start the Dashboard

```powershell
cd dashboard
.\START_DASHBOARD.ps1
```

### Step 4: Access the Application

Open your browser and go to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000

### Step 5: Login

Use one of the demo accounts:
- **Email**: `farmer@tunis.tn`
- **Password**: `password123`

---

## 🎯 What You'll See

### Farmer View
- Real-time crop health monitoring
- Temperature, humidity, and soil moisture data
- Disease alerts and recommendations
- Irrigation suggestions

### Admin View
- System-wide analytics
- Disease trends across all cities
- Historical data analysis
- User management

---

## 📊 Running the Data Pipeline (Optional)

To collect fresh data from NASA and process it:

```powershell
# Run the complete pipeline
.\RUN_PIPELINE.ps1
```

This will:
1. Fetch weather data from NASA POWER API
2. Upload to HDFS (if configured)
3. Process with Apache Spark
4. Store in MongoDB Atlas
5. Display in your dashboard

---

## 🛠️ Manual Installation (If Automated Setup Fails)

### Install Python Dependencies
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Install Node.js Dependencies
```powershell
# Backend
cd dashboard
npm install

# Frontend
cd client
npm install
```

### Seed Database
```powershell
cd dashboard
node seed-users.js
```

### Start Services Manually
```powershell
# Terminal 1: Backend
cd dashboard
npm start

# Terminal 2: Frontend
cd dashboard/client
npm run dev
```

---

## 🐛 Common Issues

### "Python not found"
- Install Python 3.8+ from [python.org](https://www.python.org/downloads/)
- Make sure "Add to PATH" is checked during installation

### "Node.js not found"
- Install Node.js 18+ from [nodejs.org](https://nodejs.org/)

### "Port 3000 already in use"
```powershell
# Find and kill the process
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

### "Cannot connect to MongoDB"
- Check your `.env` file has the correct MongoDB URI
- Make sure you added your IP to MongoDB Network Access
- Try using `0.0.0.0/0` for testing (allow all IPs)

### "Module not found"
```powershell
# Reinstall dependencies
cd dashboard
Remove-Item -Recurse node_modules
npm install

cd client
Remove-Item -Recurse node_modules
npm install
```

---

## 📱 Next Steps

1. **Explore the Dashboard**
   - Try different views (Overview, Analytics, Alerts)
   - Filter by city
   - Check disease analytics

2. **Generate Fresh Data**
   - Run `.\RUN_PIPELINE.ps1`
   - Watch new data appear in real-time

3. **Customize for Your Farm**
   - Add your own cities in the configuration
   - Adjust disease detection thresholds
   - Create custom alerts

4. **Learn More**
   - Read the full [README.md](README.md)
   - Check [docs/](docs/) for detailed documentation
   - See [CONTRIBUTING.md](CONTRIBUTING.md) to contribute

---

## 🎓 Understanding the System

### Data Flow
```
NASA API → Python Scripts → HDFS → Spark → MongoDB → Dashboard
```

### Key Components
- **Data Collection**: Fetches weather data from NASA
- **Processing**: Spark analyzes and detects diseases
- **Storage**: MongoDB stores all data
- **Dashboard**: React app displays insights

### Technologies Used
- **Backend**: Node.js, Express, MongoDB
- **Frontend**: React, Vite, Bootstrap, Chart.js
- **Big Data**: Python, Spark, Hadoop
- **Database**: MongoDB Atlas

---

## 💡 Tips

1. **Start Simple**: Begin with the dashboard, then explore data pipeline
2. **Use Demo Data**: The system comes with sample data to explore
3. **Check Logs**: Look in `logs/` folder if something goes wrong
4. **MongoDB Free Tier**: The free M0 cluster is perfect for development
5. **Local Development**: You can run everything locally without Hadoop

---

## 📞 Need Help?

- **Documentation**: See [README.md](README.md)
- **Issues**: Check existing issues or create a new one
- **Discussions**: Join our community discussions

---

## ✅ Checklist

- [ ] Python 3.8+ installed
- [ ] Node.js 18+ installed
- [ ] MongoDB Atlas account created
- [ ] `.env` files configured
- [ ] Dependencies installed
- [ ] Database seeded
- [ ] Dashboard running
- [ ] Logged in successfully

---

**Ready to revolutionize agriculture with data? Let's go! 🌾**
