from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class CustomerBase(BaseModel):
    customer_name: str
    country: str
    individual_type: str
    product_portfolio: str
    occupation: str
    red_flags: bool = False
    pep: bool = False
    sanction: bool = False
    annual_income: float = 0.0


class CustomerCreate(CustomerBase):
    pass


class CustomerUpdate(CustomerBase):
    pass


class CustomerOut(CustomerBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    risk_score: int
    risk_level: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "AuthUser"


class AuthUser(BaseModel):
    username: str
    display_name: str


TokenResponse.model_rebuild()
