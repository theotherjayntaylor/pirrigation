import configparser
import os

configFileLocation = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'settings.ini')
config = configparser.RawConfigParser()

def sectionExists(section):
    readConfig()
    return config.has_section(section)

def getSettings(section):
    readConfig()
    outJson = {"section": section}
    settingsArray = []
    for item in config.items(section):
        settingsArray.append({"property": item[0], "value": item[1]})

    outJson["settings"] = settingsArray
    return outJson

def getPumpPins():
    readConfig()
    sensorPumpCount = getPumpCount()
    pumpPins = []
    for i in range(sensorPumpCount):
        pumpId = "pump" + str(i)
        pumpPins.append(config.getint("pins", pumpId))
    return pumpPins

def getPumpRunTime():
    readConfig()
    return config.getint("settings", "pumpruntime")

def getPumpCount():
    readConfig()
    return config.getint("settings", "sensorpumppairs")

def getThresholds():
    readConfig()
    sensorPumpCount = getPumpCount()
    thresholdObj = {'sensorthresholds':[]}
    thresholdConfig = config.items("sensorthresholds")
    for i in range(sensorPumpCount):
        thresholdObj["sensorthresholds"].append({"property": thresholdConfig[i][0], "value":thresholdConfig[i][1]})

    return thresholdObj
    
def saveSection(section, fields):
    config[section] = fields
    writeConfigFile()
    return fields

def sectionToJson(section, iniDictionary):
    outJson = {section:[]}
    for item in iniDictionary:
        outJson[section].append({"property": item[0], "value": item[1]})
    return outJson

def readConfig():
    config.read(configFileLocation)

def writeConfigFile():
    with open(configFileLocation, 'w') as configfile:
        config.write(configfile)
