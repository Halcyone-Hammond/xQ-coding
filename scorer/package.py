"""Build the standalone scorer with the same file list as the full release."""
from pathlib import Path
import subprocess
import sys

script = Path(__file__).resolve().parents[1] / 'release' / 'showtime.py'
subprocess.run([sys.executable, str(script), '--score-only'], check=True)
