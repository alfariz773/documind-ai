
import json

from app.services.engine_monitor import get_engine_status


result = get_engine_status()

print("\n--- DOCUMIND ENGINE STATUS ---")

print(json.dumps(result, indent=4))
