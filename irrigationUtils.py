import json
import RPi.GPIO as GPIO
import Adafruit_ADS1x15
import SystemConfig
import Logger as logs

import time

adc = Adafruit_ADS1x15.ADS1115(busnum=1)
GAIN = 1

def setup():
    pumpPins = SystemConfig.getPumpPins()
    for pin in pumpPins:
        GPIO.setmode(GPIO.BOARD)
        GPIO.setup(pin, GPIO.OUT)
        GPIO.output(pin, GPIO.HIGH)

def runAll():
    logs.logInfo("--------- Daily Run Requested ---------")
    setup()
    pumpRunTime = SystemConfig.getPumpRunTime()
    sensorThresholds = SystemConfig.getThresholds()
    sensorPumpCount = SystemConfig.getPumpCount()
    thresholdArray = []
    pumpRuns = []
    for thresholdObj in sensorThresholds["sensorthresholds"]:
        thresholdArray.append(int(thresholdObj["value"]))

    logs.logInfo("Found thresholds: " + json.dumps(thresholdArray))
    for sensor in range(sensorPumpCount):
        sensorReading = readSensor(sensor)
        logSensorReadingForDaily(sensor, sensorReading, thresholdArray[sensor])
        if sensorReading >= thresholdArray[sensor]:
            runPump(sensor, pumpRunTime)
            pumpRuns.append(sensor)
    cleanup()
    logs.logInfo("Ran Pumps: " + json.dumps(pumpRuns))
    logs.logInfo("--------- Daily Run Finished ---------")
    return pumpRuns

def logSensorReadingForDaily(sensor, sensorReading, threshold):
    sensorStr = str(sensor)
    sensorReadingStr = str(sensorReading)
    thresholdStr = str(threshold)
    outcomeStr = "Dry" if (sensorReading >= threshold) else "Wet"
    logs.logInfo("Sensor: " + sensorStr + " Reading: " + sensorReadingStr + " Threshold: " + thresholdStr + " Outcome: " + outcomeStr)

def runSinglePump(pumpId, pumpTime):
    setup()
    runPump(pumpId, pumpTime)
    cleanup()
    return True

def readSensor(sensor):
    checkIterations = 10
    values = [0]*checkIterations
    for i in range(checkIterations):
        values[i] = adc.read_adc(sensor, gain=GAIN)
    return max(values)

def runPump(sensor, runTime):
    pumpPins = SystemConfig.getPumpPins()
    pumpPin = pumpPins[sensor]
    GPIO.output(pumpPin, GPIO.LOW)
    time.sleep(runTime)

    GPIO.output(pumpPin, GPIO.HIGH)

def cleanup():
    pumpPins = SystemConfig.getPumpPins()
    for pin in pumpPins:
        GPIO.output(pin, GPIO.HIGH)
    GPIO.cleanup()

def getPumpCount():
    return SystemConfig.getPumpCount()

def settingsSectionExists(section):
    return SystemConfig.sectionExists(section)

def getSettingJson(section):
    return SystemConfig.getSettings(section)

def setSettings(formJsonObj):
    section = formJsonObj["section"]
    settingsArr = formJsonObj["settings"]
    data = {}
    for setting in settingsArr:
        data[setting["property"]] = setting["value"]
    return {"result": "success", "message": SystemConfig.saveSection(section, data)}

def getSensorData():
    thresholds = SystemConfig.getThresholds()
    sensorPumpCount = SystemConfig.getPumpCount()
    outJson = {"sensors": []}
    for sensor in range(sensorPumpCount):
        thresholdList = thresholds['sensorthresholds']
        thresholdValueArray = [threshold for threshold in thresholdList if threshold.get('property')==str(sensor)]
        if (len(thresholdValueArray) > 0):
            thresholdValue = thresholdValueArray[0]['value']
        else:
            thresholdValue = "error"
        outJson['sensors'].append({"sensorId": sensor, "value": readSensor(sensor), "threshold": thresholdValue})
    return outJson

def getDailyLogs():
    return logs.readLogFile()