# Raspberry Pi Watering System

An automated irrigation system for potted plants, built around a Raspberry Pi,
a 4-channel relay board, and capacitive soil moisture sensors read through an
ADS1115 ADC. A daily cron job checks each sensor and waters any pot that's
dried out past its threshold. A small React/TypeScript dashboard lets you
check sensor readings, trigger a pump manually, tweak thresholds and pump
run time, and review watering history.

- **3D-printed enclosure and mounting parts:** [Printables — Raspberry Pi Watering System](https://www.printables.com/model/1942646-raspberry-pi-watering-system)
- **Hardware (relay board, ADC, sensors, pump) used in this build:** [Amazon.ca listing](https://www.amazon.ca/dp/B07WS71JC1)

## How it's organized

```
.                     Flask API server (irrigationSite.py) + GPIO/ADC control
                      logic (irrigationUtils.py), config handling
                      (SystemConfig.py), and logging (Logger.py). Served in
                      production by gunicorn.
scripts/              DoWatering.py - the entry point for the daily cron job.
                      Imports irrigationUtils directly (no HTTP call) and
                      runs the sensor-check/watering routine once.
frontend/             React + TypeScript dashboard (Vite). Talks to the API
                      over /api/*.
```

Settings (GPIO pin assignments, moisture thresholds, pump run time, sensor
labels) live in `settings.ini`, which both the API and the cron job read and
the web UI's Settings page rewrites. It's gitignored because it's
runtime-mutable, hardware-specific state, not code — see `settings.ini.example`
for the template and field descriptions.

## Deploying to a Raspberry Pi

Full standalone step-by-step setup and cron instructions are below. In short,
the pieces are:

1. Python API server (`irrigationSite.py`), run under **gunicorn**
   (`gunicorn.conf.py`), bound to `127.0.0.1:8000`.
2. **nginx** in front of it, serving the built frontend as static files and
   reverse-proxying `/api/*` to gunicorn (`nginx.conf.example`).
3. A **cron job** running `scripts/DoWatering.py` once a day.

### 1. Prerequisites on the Pi

```powershell
sudo apt update
sudo apt install -y python3 python3-venv python3-pip nginx git
sudo raspi-config nonint do_i2c 0   # enable I2C for the ADS1115 ADC
sudo reboot
```

### 2. Get the code and wire up hardware

```powershell
git clone <this-repo-url> /opt/wwwroot
cd /opt/wwwroot
cp settings.ini.example settings.ini
nano settings.ini   # set your GPIO pin numbers, thresholds, pump count
```

Wire the relay board's control pins to the GPIO pins you put in
`settings.ini`, and the moisture sensors to the ADS1115's input channels (see
the Printables page above for the enclosure and mounting layout, and the
Amazon listing for the specific relay/ADC/sensor hardware this was built
against).

### 3. Python environment

```powershell
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 4. Build the frontend

```powershell
cd frontend
npm install
npm run buildprod
cd ..
```

This produces `frontend/dist`, which nginx serves as static files.

### 5. gunicorn

Edit the placeholders at the top of `gunicorn.conf.py` (`app_folder`,
`run_user`, `run_group`) to match your deployment path and the system user
nginx/gunicorn should run as, then install it as a systemd service so it
survives reboots and restarts on crash:

```powershell
sudo cp gunicorn.service.example /etc/systemd/system/watering-system.service
sudo nano /etc/systemd/system/watering-system.service   # fix paths if needed
sudo systemctl daemon-reload
sudo systemctl enable --now watering-system
sudo systemctl status watering-system
```

### 6. nginx

```powershell
sudo cp nginx.conf.example /etc/nginx/sites-available/watering-system
sudo nano /etc/nginx/sites-available/watering-system   # fix the app_folder path
sudo ln -s /etc/nginx/sites-available/watering-system /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

Visit `http://<pi-ip>/` — you should see the dashboard, and it should be able
to read sensors and settings through `/api/*`.

### 7. Cron job

Run the daily watering check once a day with cron, using the venv's own
Python interpreter and absolute paths:

```powershell
crontab -e
```

Add a line like (adjust the time and paths to match your setup):

```
0 7 * * * /opt/wwwroot/venv/bin/python /opt/wwwroot/scripts/DoWatering.py >> /opt/wwwroot/logs/cron.log 2>&1
```

Check `/opt/wwwroot/logs/` afterwards to confirm it ran and watered as
expected.

## License

Apache License 2.0 — see [LICENSE](LICENSE).
