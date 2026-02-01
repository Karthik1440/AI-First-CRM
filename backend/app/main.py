from fastapi.middleware.cors import CORSMiddleware
from .schemas import InteractionInput
from .langgraph_agent import agent_executor
from fastapi import FastAPI, Depends , HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import json

from .database import SessionLocal, engine, Base
from .models import Interaction
from .schemas import InteractionInput, InteractionResponse
from .langgraph_agent import agent_executor

app = FastAPI(title="AI-First CRM HCP Module")

# -------------------------
# ✅ Add CORS middleware
# -------------------------
origins = [
    "http://localhost:5173",  # Vite frontend
    "http://localhost:3000",  # optional React frontend
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,  # can also use ["*"] for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------
# AI interaction endpoint
# -------------------------
@app.post("/interaction/log")
def log_interaction(data: InteractionInput):
    result = agent_executor.invoke({
        "text": data.text
    })
    return result


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ---------------------------------
# Log Interaction (AI → DB)
# ---------------------------------
@app.post("/interaction/log")
def log_interaction(data: InteractionInput, db: Session = Depends(get_db)):

    ai_raw = agent_executor.invoke({"text": data.text})

    try:
        ai_dict = json.loads(ai_raw)
    except Exception:
        raise HTTPException(status_code=500, detail="AI did not return valid JSON")

    extracted = InteractionResponse(**ai_dict)

    interaction = Interaction(
        hcp_name=extracted.hcp_name,
        summary=extracted.summary,
        follow_up=extracted.follow_up,
        compliant=extracted.compliant
    )

    db.add(interaction)
    db.commit()
    db.refresh(interaction)

    return {
        "message": "Saved successfully",
        "data": extracted
    }

# ---------------------------------
# Fetch interactions (optional)
# ---------------------------------
@app.get("/interactions")
def get_interactions(
    skip: int = 0,
    limit: int = 10,
    db: Session = Depends(get_db)
):
    return db.query(Interaction).offset(skip).limit(limit).all()