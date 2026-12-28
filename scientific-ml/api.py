from pathlib import Path
import torch
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pinn_model import PINN
from heat_equation import denormalize_temperature

app = FastAPI(
    title="AeroTwin PINN API",
    description="API for predicting turbine blade temperatures using PINN",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 
# Load trained model
# ---------------------------------

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "checkpoints" / "pinn_model.pth"
device = torch.device("cpu")
model = PINN().to(device)

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"Model checkpoint not found: {MODEL_PATH}"
    )

model.load_state_dict(
    torch.load(
        MODEL_PATH,
        map_location=device,
        weights_only=True
    )
)

model.eval()


# ---------------------------------
# Request formats
# ---------------------------------

class Coordinate(BaseModel):
    x: float = Field(ge=0, le=1)
    y: float = Field(ge=0, le=1)
    z: float = Field(ge=0, le=1)
    t: float = Field(ge=0, le=1)


class BatchCoordinates(BaseModel):
    points: list[Coordinate] = Field(
        min_length=1,
        max_length=10000
    )


# ---------------------------------
# Prediction function
# ---------------------------------

def predict_temperatures(points):
    coordinates = torch.tensor(
        [
            [p.x, p.y, p.z, p.t]
            for p in points
        ],
        dtype=torch.float32,
        device=device
    )

    with torch.no_grad():
        normalized = model(coordinates)

        temperatures = denormalize_temperature(
            normalized
        )

    return temperatures.squeeze(1).tolist()


# ---------------------------------
# API endpoints
# ---------------------------------

@app.get("/")
def home():
    return {
        "message": "AeroTwin PINN API is running",
        "model_loaded": True
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True,
        "device": str(device)
    }


@app.post("/predict")
def predict(point: Coordinate):

    try:
        temperature = predict_temperatures([point])[0]

        return {
            "input": point.model_dump(),
            "predicted_temperature": temperature,
            "unit": "K"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


@app.post("/predict-batch")
def predict_batch(request: BatchCoordinates):

    try:
        temperatures = predict_temperatures(
            request.points
        )

        return {
            "count": len(temperatures),
            "temperatures": temperatures,
            "unit": "K"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
