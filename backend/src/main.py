from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.auth import router as auth_router
from .api.tasks import router as tasks_router
from .exception_handlers import add_exception_handlers
from .logging_config import LOGGING_CONFIG

app = FastAPI(title="Todo Web Application - Phase II", version="1.0.0")

# Add exception handlers
add_exception_handlers(app)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth_router, prefix="/api")
app.include_router(tasks_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to the Todo Web Application - Phase II API"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}