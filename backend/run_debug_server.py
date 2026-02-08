from main import app
import uvicorn
import logging

# Enable debug logging
logging.basicConfig(level=logging.DEBUG)

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="debug")