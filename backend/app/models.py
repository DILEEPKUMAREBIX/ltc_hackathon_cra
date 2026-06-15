from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float
from sqlalchemy.sql import func
from .database import Base


class Customer(Base):
    __tablename__ = "customers"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String, nullable=False)
    country = Column(String, nullable=False)
    individual_type = Column(String, nullable=False)  # Individual / Corporate / Trust
    product_portfolio = Column(String, nullable=False)  # e.g. Savings, Loans, Trade Finance
    occupation = Column(String, nullable=False)
    red_flags = Column(Boolean, default=False)
    pep = Column(Boolean, default=False)  # Politically Exposed Person
    sanction = Column(Boolean, default=False)
    annual_income = Column(Float, default=0.0)

    risk_score = Column(Integer, default=0)
    risk_level = Column(String, default="Low")

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
