import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import irrigationUtils as utils


if __name__ == '__main__':
    utils.runAll()
