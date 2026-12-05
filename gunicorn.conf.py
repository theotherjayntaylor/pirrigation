"""Gunicorn configuration for the irrigation API server.

Run with:
    gunicorn --config gunicorn.conf.py irrigationSite:app
"""

# --- placeholders: edit these for your deployment ---
app_folder = "/opt/wwwroot"
# A dedicated system account (not www-data) that also belongs to the
# "gpio" and "i2c" groups, so it can reach the GPIO pins and the
# ADS1115 ADC without running as root. See README.md for setup.
run_user = "irrigation"
run_group = "irrigation"

chdir = app_folder
bind = "127.0.0.1:8000"

# A single worker avoids multiple processes fighting over the same GPIO
# pins and the same in-memory settings.ini state (see SystemConfig.py).
workers = 1
worker_class = "sync"
timeout = 30

user = run_user
group = run_group
# Without this, dropping privilege to run_user/run_group only sets that
# primary group - the worker loses the "gpio"/"i2c" supplementary groups
# needed to open /dev/gpiomem and /dev/i2c-1, even though the account is
# a member of both.
initgroups = True

accesslog = f"{app_folder}/logs/gunicorn-access.log"
errorlog = f"{app_folder}/logs/gunicorn-error.log"
capture_output = True
pidfile = f"{app_folder}/gunicorn.pid"
