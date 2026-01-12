# ============================================================
# BIG DATA SMART AGRICULTURE - COMPLETE PIPELINE
# ============================================================
# This script runs the complete end-to-end data pipeline:
# 1. Check Docker containers
# 2. Collect NASA data
# 3. Upload to HDFS
# 4. Process with Spark
# 5. Sync to MongoDB Atlas
# ============================================================

# Set UTF-8 encoding for emoji support
chcp 65001 | Out-Null
$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  BIG DATA SMART AGRICULTURE - COMPLETE PIPELINE" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

$ErrorCount = 0
$StartTime = Get-Date

# ============================================================
# STEP 1: CHECK DOCKER CONTAINERS
# ============================================================
Write-Host "STEP 1: Checking Docker Containers..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------" -ForegroundColor DarkGray

try {
    $containers = docker ps --format "{{.Names}}" | Select-String "smart-agriculture"
    
    $required = @("namenode", "datanode", "spark-master", "spark-worker")
    $running = @()
    
    foreach ($req in $required) {
        if ($containers -match $req) {
            Write-Host "  ✅ $req is running" -ForegroundColor Green
            $running += $req
        } else {
            Write-Host "  ❌ $req is NOT running" -ForegroundColor Red
            $ErrorCount++
        }
    }
    
    if ($running.Count -eq $required.Count) {
        Write-Host "✅ All containers running ($($running.Count)/$($required.Count))" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Starting missing containers..." -ForegroundColor Yellow
        docker-compose up -d
        Start-Sleep -Seconds 10
        Write-Host "✅ Containers started" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Error checking containers: $_" -ForegroundColor Red
    $ErrorCount++
}

Write-Host ""

# ============================================================
# STEP 2: COLLECT NASA DATA
# ============================================================
Write-Host "STEP 2: Collecting NASA Agricultural Data..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------" -ForegroundColor DarkGray

try {
    python src/ingestion/nasa_producer.py
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ NASA data collection complete" -ForegroundColor Green
    } else {
        Write-Host "⚠️  NASA data collection returned code $LASTEXITCODE" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error collecting NASA data: $_" -ForegroundColor Red
    $ErrorCount++
}

Write-Host ""

# ============================================================
# STEP 3: UPLOAD TO HDFS
# ============================================================
Write-Host "STEP 3: Uploading Data to HDFS..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------" -ForegroundColor DarkGray

try {
    python src/ingestion/docker_hdfs_uploader.py
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ HDFS upload complete" -ForegroundColor Green
    } else {
        Write-Host "❌ HDFS upload failed with code $LASTEXITCODE" -ForegroundColor Red
        $ErrorCount++
    }
} catch {
    Write-Host "❌ Error uploading to HDFS: $_" -ForegroundColor Red
    $ErrorCount++
}

Write-Host ""

# ============================================================
# STEP 4: SPARK BATCH PROCESSING
# ============================================================
Write-Host "STEP 4: Processing Data with Spark..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------" -ForegroundColor DarkGray

try {
    python src/processing/docker_spark_processor.py
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Spark processing complete" -ForegroundColor Green
    } else {
        Write-Host "❌ Spark processing failed with code $LASTEXITCODE" -ForegroundColor Red
        $ErrorCount++
    }
} catch {
    Write-Host "❌ Error during Spark processing: $_" -ForegroundColor Red
    $ErrorCount++
}

Write-Host ""

# ============================================================
# STEP 5: SYNC TO MONGODB ATLAS
# ============================================================
Write-Host "STEP 5: Syncing to MongoDB Atlas..." -ForegroundColor Yellow
Write-Host "------------------------------------------------------------" -ForegroundColor DarkGray

try {
    python src/sync/docker_mongodb_sync.py
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ MongoDB sync complete" -ForegroundColor Green
    } else {
        Write-Host "❌ MongoDB sync failed with code $LASTEXITCODE" -ForegroundColor Red
        $ErrorCount++
    }
} catch {
    Write-Host "❌ Error syncing to MongoDB: $_" -ForegroundColor Red
    $ErrorCount++
}

Write-Host ""

# ============================================================
# PIPELINE SUMMARY
# ============================================================
$EndTime = Get-Date
$Duration = $EndTime - $StartTime

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  PIPELINE COMPLETE" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "⏱️  Total Duration: $($Duration.ToString('mm\:ss'))" -ForegroundColor White
Write-Host ""

if ($ErrorCount -eq 0) {
    Write-Host "✅ ALL STEPS COMPLETED SUCCESSFULLY!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📊 Pipeline Summary:" -ForegroundColor Cyan
    Write-Host "   • NASA data collected and stored" -ForegroundColor White
    Write-Host "   • Data uploaded to HDFS" -ForegroundColor White
    Write-Host "   • Spark analytics generated" -ForegroundColor White
    Write-Host "   • Results synced to MongoDB Atlas" -ForegroundColor White
    Write-Host ""
    Write-Host "🌐 View your data at: https://cloud.mongodb.com" -ForegroundColor Cyan
    Write-Host "📈 HDFS Web UI: http://localhost:9870" -ForegroundColor Cyan
    Write-Host "⚡ Spark Web UI: http://localhost:8080" -ForegroundColor Cyan
} else {
    Write-Host "⚠️  PIPELINE COMPLETED WITH $ErrorCount ERROR(S)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Check the output above for details." -ForegroundColor Yellow
}

Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Return exit code
exit $ErrorCount
