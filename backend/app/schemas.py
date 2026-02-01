from pydantic import BaseModel
from typing import Optional

class InteractionInput(BaseModel):
    text: str


class InteractionResponse(BaseModel):
    hcp_name: Optional[str] = None
    interaction_type: Optional[str] = None
    summary: Optional[str] = None
    concerns: Optional[str] = None
    follow_up: Optional[str] = None
    compliant: Optional[bool] = None
