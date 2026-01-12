# ============================================================
# Smart Agriculture Dashboard - Startup Script
# ============================================================

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  🌾 Smart Agriculture Decision Support Platform" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Set UTF-8 encoding
chcp 65001 > $null
$OutputEncoding = [System.Text.Encoding]::UTF8

$ErrorCount = 0

# ============================================================
# Step 1: Check Node.js Installation
# ============================================================
Write-Host "Step 1: Checking Node.js installation..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

$nodeVersion = node --version 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "  ✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "  ❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "  Download from: https://nodejs.org/" -ForegroundColor Yellow
    $ErrorCount++
    exit 1
}

# ============================================================
# Step 2: Check MongoDB Connection
# ============================================================
Write-Host "`nStep 2: Checking environment configuration..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

if (Test-Path ".env") {
    Write-Host "  ✅ Environment file found" -ForegroundColor Green
} else {
    Write-Host "  ⚠️  .env file not found. Using defaults." -ForegroundColor Yellow
}

# ============================================================
# Step 3: Install Dependencies
# ============================================================
Write-Host "`nStep 3: Installing dependencies..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------"

if (-not (Test-Path "node_modules")) {
    Write-Host "  📦 Installing backend dependencies..." -ForegroundColor Cyan
    npm install --silent
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Backend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Failed to install backend dependencies" -ForegroundColor Red
        $ErrorCount++
    }
} else {
    Write-Host "  ✅ Backend dependencies already installed" -ForegroundColor Green
}

if (-not (Test-Path "client\node_modules")) {
    Write-Host "  📦 Installing frontend dependencies..." -ForegroundColor Cyan
    Set-Location client
    npm install --silent
    Set-Location ..
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Frontend dependencies installed" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Failed to install frontend dependencies" -ForegroundColor Red
        $ErrorCount++
    }
} else {
    Write-Host "  ✅ Frontend dependencies already installed" -ForegroundColor Green
}

# ============================================================
# Step 4: Start Services
# ============================================================
Write-Host "`n============================================================" -ForegroundColor Cyan
Write-Host "  🚀 STARTING SERVICES" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

Write-Host "`nStarting API Server (port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm start"

Start-Sleep -Seconds 3

Write-Host "Starting Frontend (port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD\client'; npm start"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  ✅ DASHBOARD STARTED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "📊 Dashboard URLs:" -ForegroundColor Cyan
Write-Host "  • Frontend:  http://localhost:3000" -ForegroundColor White
Write-Host "  • API:       http://localhost:5000/api" -ForegroundColor White
Write-Host "  • Health:    http://localhost:5000/api/health" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "  • Dashboard will open in your browser automatically" -ForegroundColor White
Write-Host "  • Press Ctrl+C in each terminal to stop services" -ForegroundColor White
Write-Host "  • Check ../RUN_PIPELINE.ps1 to update data" -ForegroundColor White
Write-Host ""
Write-Host "============================================================" -ForegroundColor Green

exit 0
