#!/bin/bash

# Configuration
LOG_DIR="/root/Nawa/logs"
RAW_LOG_DIR="$LOG_DIR/.raw"
mkdir -p "$RAW_LOG_DIR"
# Service log goes to hidden raw dir
SERVICE_LOG="$RAW_LOG_DIR/nawa_services.log"

log() {
    # Tee to the hidden log file
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" | tee -a "$SERVICE_LOG"
}

log "----------------------------------------"
log "Rebooting Nawa System Environment..."
log "----------------------------------------"

# 0. Kill Log Aggregator (to stop locking files)
log "Stopping Log Aggregator..."
pkill -f "log_aggregator.py"

# 1. MongoDB
log "Restarting MongoDB..."
# Force stop and start to ensure fresh state
sudo systemctl restart mongod
if systemctl is-active --quiet mongod; then
    log "MongoDB restarted successfully."
else
    log "ERROR: MongoDB failed to start."
fi

# 2. Nginx
log "Restarting Nginx..."
sudo systemctl restart nginx
if systemctl is-active --quiet nginx; then
    log "Nginx restarted successfully."
else
    log "ERROR: Nginx failed to start."
fi

# 3. Applications (PM2)
log "Restarting Applications (PM2)..."
# Kill all existing PM2 processes to ensure clean slate
pm2 delete all > /dev/null 2>&1
pm2 flush > /dev/null 2>&1

# Start Backend
log "Starting Backend..."
# Using --cwd to ensure Python finds 'app' module
pm2 start "/root/Nawa/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000" --name backend --cwd "/root/Nawa/backend" --log "$RAW_LOG_DIR/backend.log" --merge-logs

# Start Frontend
log "Starting Frontend..."
cd /root/Nawa/frontend
pm2 start npm --name "frontend" --log "$RAW_LOG_DIR/frontend.log" --merge-logs -- run dev -- -p 3000

# Save PM2 list so it persists if the server reboots (optional but good)
pm2 save --force > /dev/null 2>&1
log "Applications started."

# 4. Log Aggregator
log "Starting Log Aggregator..."
# Start fresh aggregator
nohup python3 /root/Nawa/log_aggregator.py > /dev/null 2>&1 &

log "Full System Restart Completed."
log "Unified logs are being generated in $LOG_DIR/merged_..."
