"""Gunicorn configuration for the irrigation API server.

Run with:
    gunicorn --config gunicorn.conf.py irrigationSite:app
"""

# --- placeholders: edit these for your deployment ---
app_folder = "/opt/wwwroot"
run_user = "www-data"
run_group = "www-data"

chdir = app_folder
bind = "127.0.0.1:8000"

# A single worker avoids multiple processes fighting over the same GPIO
# pins and the same in-memory settings.ini state (see SystemConfig.py).
workers = 1
worker_class = "sync"
timeout = 30

user = run_user
group = run_group

accesslog = f"{app_folder}/logs/gunicorn-access.log"
errorlog = f"{app_folder}/logs/gunicorn-error.log"
capture_output = True
pidfile = f"{app_folder}/gunicorn.pid"
