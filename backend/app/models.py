from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from datetime import datetime
from .database import Base

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    hcp_name = Column(String(255))
    specialty = Column(String(255))
    interaction_type = Column(String(100))
    products_discussed = Column(String(255))
    summary = Column(Text)
    concerns = Column(Text)
    follow_up = Column(String(255))
    compliant = Column(Boolean)
    created_at = Column(DateTime, default=datetime.utcnow)
