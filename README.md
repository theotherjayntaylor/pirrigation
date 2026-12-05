# Raspberry Pi Watering System

An automated irrigation system for potted plants, built around a Raspberry Pi,
a 4-channel relay board, and capacitive soil moisture sensors read through an
ADS1115 ADC. A daily cron job checks each sensor and waters any pot that's
dried out past its threshold. A small React/TypeScript dashboard lets you
check sensor readings, trigger a pump manually, tweak thresholds and pump
run time, and review watering history.

- **3D-printed enclosure and mounting parts:** [Printables — Raspberry Pi Watering System](https://www.printables.com/model/1942646-raspberry-pi-watering-system)
- **Hardware (relay board, ADC, sensors, pump) used in this build:** [Amazon.ca listing](https://www.amazon.ca/dp/B07WS71JC1)

## Features

- Daily automatic watering based on a per-sensor moisture threshold
- Manual pump run from the dashboard for any sensor, on demand
- Live moisture readings on a radial gauge, one per sensor
- Adjustable pump run time and thresholds from the Settings page, no
  need to touch a config file or restart anything
- Watering history log
- Runs entirely on a Raspberry Pi - no cloud account, app, or
  subscription required

## Screenshots

<!-- Add a photo of the build and a screenshot or two of the dashboard,
     then reference them here, e.g.:
     ![Dashboard](docs/images/dashboard.png)
     ![Enclosure](docs/images/enclosure.jpg) -->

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
   (`gunicorn.conf.py`), bound to `127.0.0.1:8000`, as a dedicated
   low-privilege service account.
2. **nginx** in front of it, serving the built frontend as static files and
   reverse-proxying `/api/*` to gunicorn (`nginx.conf.example`).
3. A **cron job** running `scripts/DoWatering.py` once a day, as that same
   service account.

### 1. Prerequisites on the Pi

```powershell
sudo apt update
sudo apt install -y python3 python3-venv python3-pip nodejs npm nginx git
sudo raspi-config nonint do_i2c 0   # enable I2C for the ADS1115 ADC
sudo reboot
```

The frontend build needs Node 18+ (Vite 5's requirement). Check what the
apt package gave you:

```powershell
node --version
```

If it's older than 18, Debian's repo package is too old - install a current
LTS from NodeSource instead:

```powershell
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2. Get the code and wire up hardware

`/opt` is owned by `root`, so cloning directly into it needs `sudo` - which
leaves the clone owned by `root`. Reclaim it for your own user so the next
few steps (venv, npm build) aren't blocked by permissions; it all gets handed
to the dedicated service account later in step 6 anyway.

```powershell
sudo git clone <this-repo-url> /opt/wwwroot
sudo chown -R $(whoami):$(whoami) /opt/wwwroot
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
. venv/bin/activate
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

### 5. Create a dedicated service account

Gunicorn and the cron job both need to reach GPIO and the ADS1115 over I2C.
Rather than running them as `www-data` or as your login user, create a
minimal system account scoped to just this:

```powershell
sudo useradd --system --no-create-home --home /opt/wwwroot --shell /usr/sbin/nologin irrigation
sudo usermod -aG gpio,i2c irrigation
sudo usermod -aG irrigation $(whoami)
```

That last line puts your own login user in the `irrigation` group, so you
can `git pull` and rebuild the frontend later without any ownership
juggling. It won't take effect in your *current* shell - log out and back
in (or run `newgrp irrigation`) before step 9.

### 6. Ownership and permissions on `/opt/wwwroot`

gunicorn opens its own access/error log files before it ever imports the
Flask app, so `logs/` has to exist beforehand - create it first:

```powershell
sudo -u irrigation mkdir -p /opt/wwwroot/logs
sudo chown -R irrigation:irrigation /opt/wwwroot
sudo chmod -R u=rwX,g=rwX,o= /opt/wwwroot
sudo find /opt/wwwroot -type d -exec chmod g+s {} +
sudo chmod 600 /opt/wwwroot/settings.ini
```

Group gets read/write/traverse (`g=rwX`), not just read - that's what lets
the `irrigation` group (which now includes you) git-pull and rebuild
directly. `g+s` (setgid) on every directory makes new files created inside
- by a future `git pull`, `npm install`, etc. - automatically keep the
`irrigation` group instead of defaulting to your own, so this doesn't have
to be redone after every update. `settings.ini` stays locked to the
`irrigation` *owner* only (not even group-readable) since it's runtime
state normally only touched through the web UI - use
`sudo -u irrigation nano /opt/wwwroot/settings.ini` if you need to hand-edit
it.

nginx (running as `www-data`) still needs to read the two directories it
serves directly, so open just those back up:

```powershell
sudo chmod o+x /opt/wwwroot /opt/wwwroot/frontend /opt/wwwroot/frontend/src /opt/wwwroot/frontend/src/assets
sudo chmod -R o+rX /opt/wwwroot/frontend/dist /opt/wwwroot/frontend/src/assets/static
```

nginx has to traverse every directory on the way to the files it serves, not
just the last one - that's why `frontend/src` and `frontend/src/assets` need
`o+x` too, even though their own contents (other than `static/`) stay
unreadable. The `o+x` (no `o+r`) on those parent directories lets `www-data`
pass through them without being able to list or read anything else in the
project (`settings.ini`, the Python source, etc.).

### 7. gunicorn

`gunicorn.conf.py`'s `run_user`/`run_group` already point at the `irrigation`
account created above — just confirm `app_folder` matches your deployment
path, then install it as a systemd service so it survives reboots and
restarts on crash:

```powershell
sudo cp gunicorn.service.example /etc/systemd/system/watering-system.service
sudo nano /etc/systemd/system/watering-system.service   # fix paths if needed
sudo systemctl daemon-reload
sudo systemctl enable --now watering-system
sudo systemctl status watering-system
```

### 8. nginx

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

### 9. Cron job

Run the daily watering check once a day, as the `irrigation` account created
above (not your login user) — otherwise the cron run and gunicorn end up
with different owners fighting over `settings.ini` and the log files. A
drop-in file under `/etc/cron.d/` lets you set the user directly, rather than
using a personal crontab:

```powershell
sudo tee /etc/cron.d/watering-system <<'EOF'
0 7 * * * irrigation /opt/wwwroot/venv/bin/python /opt/wwwroot/scripts/DoWatering.py >> /opt/wwwroot/logs/cron.log 2>&1
EOF
sudo chmod 644 /etc/cron.d/watering-system
```

Adjust the time to your setup. Check `/opt/wwwroot/logs/` afterwards to
confirm it ran and watered as expected.

## Updating the deployed code

Since step 5 put your login user in the `irrigation` group, and step 6 gave
that group read/write access with setgid directories to keep it that way,
updating doesn't need any ownership changes at all. Git itself still
refuses to touch a repository it doesn't own unless told to trust it - a
one-time, per-user exception:

```powershell
git config --global --add safe.directory /opt/wwwroot
```

Then, each time you update:

```powershell
git -C /opt/wwwroot pull
cd /opt/wwwroot/frontend && npm run buildprod && cd ..
sudo systemctl restart watering-system
```

Skip the `npm run buildprod` step if the change didn't touch `frontend/`.
Skip the restart if it didn't touch the Python API - it's harmless either
way.

If `git pull` or the build ever fails with a permission error anyway (for
example, if you'd set this up before the group-based permissions existed),
the group membership or setgid bits have likely drifted - re-run the
relevant commands from step 5 and step 6 to put them back.

## License

Apache License 2.0 — see [LICENSE](LICENSE).
