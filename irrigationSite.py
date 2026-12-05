from flask import Flask, request

app = Flask(__name__)

import irrigationUtils as utils

MAX_PUMP_RUN_SECONDS = 60

@app.route("/api/settings", methods = ['GET', 'POST'])
def settings():
  if request.method == 'POST':
    return utils.setSettings(request.get_json(silent=True))
  else:
    section = request.args.get('section')
    if not section or not utils.settingsSectionExists(section):
      return {'result': 'failure', 'message': 'Unknown or missing section parameter.'}, 400
    return utils.getSettingJson(section)

@app.route('/api/sensors', methods = ['GET'])
def sensors():
  return utils.getSensorData()

@app.route("/api/run", methods = ['POST'])
def runMotors():
  data = request.get_json(silent=True)
  if data is None:
    return {'result': 'failure', 'message': 'Invalid or missing JSON body.'}, 400

  try:
    pumpId = int(data["pumpid"])
    pumpTime = int(data["time"])
  except (KeyError, TypeError, ValueError):
    return {'result': 'failure', 'message': 'pumpid and time must be provided as numbers.'}, 400

  pumpCount = utils.getPumpCount()
  if not (0 <= pumpId < pumpCount):
    return {'result': 'failure', 'message': f'pumpid must be between 0 and {pumpCount - 1}.'}, 400
  if not (0 < pumpTime <= MAX_PUMP_RUN_SECONDS):
    return {'result': 'failure', 'message': f'time must be between 1 and {MAX_PUMP_RUN_SECONDS} seconds.'}, 400

  utils.runSinglePump(pumpId, pumpTime)
  return {'result': 'success'}

@app.route("/api/rundaily", methods = ['GET'])
def runDaily():
  return utils.runAll()

@app.route("/api/dailylogs", methods = ['GET'])
def getDailyLogs():
  return utils.getDailyLogs();

if __name__ == "__main__":
  app.run(host='0.0.0.0',debug=False)
