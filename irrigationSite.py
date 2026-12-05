from flask import Flask, request

app = Flask(__name__)

import irrigationUtils as utils

@app.route("/api/settings", methods = ['GET', 'POST'])
def settings():
  if request.method == 'POST': 
    return utils.setSettings(request.get_json(silent=True))
  else:
    section = request.args.get('section')
    return utils.getSettingJson(section)

@app.route('/api/sensors', methods = ['GET'])
def sensors():
  return utils.getSensorData()

@app.route("/api/run", methods = ['POST'])
def runMotors():
  data = request.get_json()
  pumpId = int(data["pumpid"])
  pumpTime = int(data["time"])
  if  pumpId >= 0 and pumpTime > 0:
    utils.runSinglePump(pumpId, pumpTime)
    return {'result': 'success'}
  else:
    return {'result': 'failure', 'message': 'Invalid pump id or run time.'}

@app.route("/api/rundaily", methods = ['GET'])
def runDaily():
  return utils.runAll()

@app.route("/api/dailylogs", methods = ['GET'])
def getDailyLogs():
  return utils.getDailyLogs();

if __name__ == "__main__":
  app.run(host='0.0.0.0',debug=False)
