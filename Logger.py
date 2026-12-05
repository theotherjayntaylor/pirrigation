import logging
import os

logDir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'logs')
os.makedirs(logDir, exist_ok=True)
logFileLocation = os.path.join(logDir, 'daily.log')

logger = logging.getLogger(__name__)
logging.basicConfig(format='%(asctime)s %(message)s', filename=logFileLocation, encoding='utf-8', level=logging.INFO)

def logInfo(message, args = []):
    logging.info(message, *args)

def logWarning(message, args = []):
    logging.warning(message, *args)

def logError(message, args = []):
    logging.error(message, *args)

def readLogFile():
    file = open(logFileLocation, 'r')
    lines = file.read().splitlines()
    file.close()
    logObject = {
        'logs': lines
    }
    return logObject