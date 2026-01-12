# =========================================
# AgroPulse - Quick Setup Script
# =========================================
# This script will automatically install and configure everything needed
# to run the AgroPulse Smart Agriculture Monitoring System
#
# What it does:
# 1. Checks for Python 3.8+
# 2. Checks for Node.js 18+
# 3. Creates Python virtual environment
# 4. Installs Python dependencies
# 5. Installs Node.js dependencies (backend + frontend)
# 6. Sets up environment configuration
# 7. Initializes database with demo users
# 8. Starts the application
#
# Usage: .\QUICK_SETUP.ps1
# =========================================

# Set error action preference
$ErrorActionPreference = "Stop"

# Colors for output
function Write-Success { Write-Host $args -ForegroundColor Green }
function Write-Info { Write-Host $args -ForegroundColor Cyan }
function Write-Warning { Write-Host $args -ForegroundColor Yellow }
function Write-Error { Write-Host $args -ForegroundColor Red }
function Write-Header { 
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Magenta
    Write-Host $args -ForegroundColor Magenta
    Write-Host "========================================" -ForegroundColor Magenta
    Write-Host ""
}

# Start
Clear-Host
Write-Header "🌾 AgroPulse - Automated Setup"
Write-Info "This script will install and configure everything needed."
Write-Info "Estimated time: 5-10 minutes"
Write-Host ""

# =========================================
# Step 1: Check Python Installation
# =========================================
Write-Header "Step 1: Checking Python Installation"

try {
    $pythonVersion = python --version 2>&1
    if ($pythonVersion -match "Python (\d+)\.(\d+)") {
        $major = [int]$matches[1]
        $minor = [int]$matches[2]
        
        if ($major -ge 3 -and $minor -ge 8) {
            Write-Success "✓ Python $major.$minor found"
        } else {
            Write-Error "✗ Python 3.8+ is required. Found: Python $major.$minor"
            Write-Warning "Please download Python from: https://www.python.org/downloads/"
            exit 1
        }
    }
} catch {
    Write-Error "✗ Python not found!"
    Write-Warning "Please install Python 3.8+ from: https://www.python.org/downloads/"
    Write-Warning "Make sure to check 'Add Python to PATH' during installation"
    exit 1
}

# =========================================
# Step 2: Check Node.js Installation
# =========================================
Write-Header "Step 2: Checking Node.js Installation"

try {
    $nodeVersion = node --version 2>&1
    if ($nodeVersion -match "v(\d+)\.") {
        $major = [int]$matches[1]
        
        if ($major -ge 18) {
            Write-Success "✓ Node.js $nodeVersion found"
        } else {
            Write-Error "✗ Node.js 18+ is required. Found: $nodeVersion"
            Write-Warning "Please download Node.js from: https://nodejs.org/"
            exit 1
        }
    }
} catch {
    Write-Error "✗ Node.js not found!"
    Write-Warning "Please install Node.js 18+ from: https://nodejs.org/"
    exit 1
}

try {
    $npmVersion = npm --version 2>&1
    Write-Success "✓ npm $npmVersion found"
} catch {
    Write-Error "✗ npm not found!"
    exit 1
}

# =========================================
# Step 3: Create Python Virtual Environment
# =========================================
Write-Header "Step 3: Setting up Python Virtual Environment"

if (Test-Path ".venv") {
    Write-Warning "Virtual environment already exists. Removing old one..."
    Remove-Item -Recurse -Force .venv
}

Write-Info "Creating virtual environment..."
python -m venv .venv

if (Test-Path ".venv\Scripts\Activate.ps1") {
    Write-Success "✓ Virtual environment created"
} else {
    Write-Error "✗ Failed to create virtual environment"
    exit 1
}

# =========================================
# Step 4: Install Python Dependencies
# =========================================
Write-Header "Step 4: Installing Python Dependencies"

Write-Info "Activating virtual environment..."
& .\.venv\Scripts\Activate.ps1

Write-Info "Upgrading pip..."
python -m pip install --upgrade pip --quiet

Write-Info "Installing requirements (this may take a few minutes)..."
pip install -r requirements.txt --quiet

if ($LASTEXITCODE -eq 0) {
    Write-Success "✓ Python dependencies installed successfully"
} else {
    Write-Error "✗ Failed to install Python dependencies"
    Write-Warning "Try running manually: pip install -r requirements.txt"
    exit 1
}

# =========================================
# Step 5: Install Backend Dependencies
# =========================================
Write-Header "Step 5: Installing Backend Dependencies"

Set-Location dashboard

Write-Info "Installing backend Node.js packages..."
npm install --silent

if ($LASTEXITCODE -eq 0) {
    Write-Success "✓ Backend dependencies installed successfully"
} else {
    Write-Error "✗ Failed to install backend dependencies"
    exit 1
}

# =========================================
# Step 6: Install Frontend Dependencies
# =========================================
Write-Header "Step 6: Installing Frontend Dependencies"

Set-Location client

Write-Info "Installing frontend React packages (this may take a few minutes)..."
npm install --silent

if ($LASTEXITCODE -eq 0) {
    Write-Success "✓ Frontend dependencies installed successfully"
} else {
    Write-Error "✗ Failed to install frontend dependencies"
    exit 1
}

Set-Location ..\..

# =========================================
# Step 7: Setup Environment Configuration
# =========================================
Write-Header "Step 7: Setting up Environment Configuration"

# Check if .env exists in root
if (-not (Test-Path ".env")) {
    Write-Warning ".env file not found in project root"
    Write-Info "Creating template .env file..."
    
    $envContent = @"
# MongoDB Atlas Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smart_agriculture?retryWrites=true&w=majority
MONGODB_DATABASE=smart_agriculture

# API Configuration
API_PORT=3000
NODE_ENV=development

# JWT Secret (CHANGE THIS!)
JWT_SECRET=your-super-secret-jwt-key-change-this-$(Get-Random)

# NASA POWER API
NASA_API_BASE_URL=https://power.larc.nasa.gov/api/temporal/daily/point
"@
    
    $envContent | Out-File -FilePath ".env" -Encoding UTF8
    Write-Success "✓ Created .env template in project root"
}

# Check if .env exists in dashboard
if (-not (Test-Path "dashboard\.env")) {
    Write-Warning ".env file not found in dashboard directory"
    Write-Info "Creating template .env file for dashboard..."
    
    $dashboardEnvContent = @"
# MongoDB Atlas Configuration
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smart_agriculture?retryWrites=true&w=majority

# JWT Secret (should match root .env)
JWT_SECRET=your-super-secret-jwt-key-change-this-$(Get-Random)

# Server Configuration
PORT=3000
NODE_ENV=development

# CORS Settings
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
"@
    
    $dashboardEnvContent | Out-File -FilePath "dashboard\.env" -Encoding UTF8
    Write-Success "✓ Created .env template in dashboard directory"
}

Write-Host ""
Write-Warning "⚠️ IMPORTANT: You need to configure MongoDB Atlas!"
Write-Host ""
Write-Info "1. Go to: https://www.mongodb.com/cloud/atlas"
Write-Info "2. Sign up for free tier (M0)"
Write-Info "3. Create a cluster"
Write-Info "4. Add network access (0.0.0.0/0 for development)"
Write-Info "5. Create database user"
Write-Info "6. Get connection string"
Write-Info "7. Update MONGODB_URI in both .env files"
Write-Host ""

$configureNow = Read-Host "Do you want to configure MongoDB URI now? (y/n)"

if ($configureNow -eq 'y' -or $configureNow -eq 'Y') {
    Write-Host ""
    $mongoUri = Read-Host "Enter your MongoDB Atlas URI"
    
    if ($mongoUri -ne "") {
        # Update root .env
        $envContent = Get-Content ".env" -Raw
        $envContent = $envContent -replace 'MONGODB_URI=.*', "MONGODB_URI=$mongoUri"
        $envContent | Out-File -FilePath ".env" -Encoding UTF8 -NoNewline
        
        # Update dashboard .env
        $dashboardEnvContent = Get-Content "dashboard\.env" -Raw
        $dashboardEnvContent = $dashboardEnvContent -replace 'MONGODB_URI=.*', "MONGODB_URI=$mongoUri"
        $dashboardEnvContent | Out-File -FilePath "dashboard\.env" -Encoding UTF8 -NoNewline
        
        Write-Success "✓ MongoDB URI updated in both .env files"
    }
} else {
    Write-Warning "⚠️ Remember to update MongoDB URI before running the application!"
}

# =========================================
# Step 8: Initialize Database
# =========================================
Write-Header "Step 8: Initializing Database"

$seedNow = Read-Host "Do you want to seed the database with demo users now? (y/n)"

if ($seedNow -eq 'y' -or $seedNow -eq 'Y') {
    Write-Info "Seeding database with demo users..."
    Set-Location dashboard
    
    try {
        node seed-users.js
        if ($LASTEXITCODE -eq 0) {
            Write-Success "✓ Database seeded successfully"
            Write-Host ""
            Write-Info "Demo Accounts Created:"
            Write-Host "  • Farmer (Tunis): farmer@tunis.tn / password123" -ForegroundColor Yellow
            Write-Host "  • Farmer (Sfax): farmer@sfax.tn / password123" -ForegroundColor Yellow
            Write-Host "  • Admin: admin@agropulse.tn / admin123" -ForegroundColor Yellow
        }
    } catch {
        Write-Warning "⚠️ Could not seed database. Make sure MongoDB URI is configured."
    }
    
    Set-Location ..
} else {
    Write-Warning "⚠️ Run 'node dashboard/seed-users.js' later to create demo users"
}

# =========================================
# Installation Complete
# =========================================
Write-Header "✅ Installation Complete!"

Write-Host ""
Write-Success "All dependencies have been installed successfully!"
Write-Host ""
Write-Info "Next Steps:"
Write-Host ""
Write-Host "1. Configure MongoDB Atlas (if not done already):" -ForegroundColor Cyan
Write-Host "   - Edit .env files with your MongoDB URI" -ForegroundColor White
Write-Host ""
Write-Host "2. Start the Dashboard:" -ForegroundColor Cyan
Write-Host "   cd dashboard" -ForegroundColor White
Write-Host "   .\START_DASHBOARD.ps1" -ForegroundColor White
Write-Host ""
Write-Host "3. Access the Application:" -ForegroundColor Cyan
Write-Host "   Backend:  http://localhost:3000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:5173" -ForegroundColor White
Write-Host ""
Write-Host "4. Run the Data Pipeline (optional):" -ForegroundColor Cyan
Write-Host "   .\RUN_PIPELINE.ps1" -ForegroundColor White
Write-Host ""
Write-Info "📚 For more information, see README.md"
Write-Host ""

$startNow = Read-Host "Do you want to start the dashboard now? (y/n)"

if ($startNow -eq 'y' -or $startNow -eq 'Y') {
    Write-Host ""
    Write-Info "Starting AgroPulse Dashboard..."
    Write-Host ""
    Set-Location dashboard
    & .\START_DASHBOARD.ps1
} else {
    Write-Host ""
    Write-Success "Setup complete! Run '.\START_DASHBOARD.ps1' in the dashboard folder when ready."
    Write-Host ""
}
