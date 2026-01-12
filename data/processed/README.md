# This directory contains processed data from Spark jobs

Results will be saved here after running Spark batch processing.

## Files:
- `sensor_daily_stats_*.csv` - Daily sensor statistics
- `sensor_hourly_agg_*.parquet` - Hourly aggregates
- `disease_frequency_*.csv` - Disease frequency analysis
- `anomalies_*.csv` - Detected anomalies

## Generate:
```powershell
python src\processing\spark_batch_job.py
```
