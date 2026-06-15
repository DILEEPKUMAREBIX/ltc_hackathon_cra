from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List

from . import models, schemas, crud
from .database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Customer Risk Assessment (CRA) API",
    description="Hackathon demo: KYC-based customer risk scoring",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Customer Risk Assessment API is running"}


@app.get("/api/customers", response_model=List[schemas.CustomerOut])
def read_customers(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_customers(db, skip=skip, limit=limit)


@app.get("/api/customers/{customer_id}", response_model=schemas.CustomerOut)
def read_customer(customer_id: int, db: Session = Depends(get_db)):
    db_customer = crud.get_customer(db, customer_id)
    if db_customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return db_customer


@app.post("/api/customers", response_model=schemas.CustomerOut, status_code=201)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(get_db)):
    return crud.create_customer(db, customer)


@app.put("/api/customers/{customer_id}", response_model=schemas.CustomerOut)
def update_customer(
    customer_id: int, customer: schemas.CustomerUpdate, db: Session = Depends(get_db)
):
    db_customer = crud.update_customer(db, customer_id, customer)
    if db_customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return db_customer


@app.delete("/api/customers/{customer_id}", status_code=204)
def delete_customer(customer_id: int, db: Session = Depends(get_db)):
    db_customer = crud.delete_customer(db, customer_id)
    if db_customer is None:
        raise HTTPException(status_code=404, detail="Customer not found")
    return None


@app.get("/api/risk-reference")
def risk_reference():
    """Returns reference lists used by the UI for dropdowns and the risk engine."""
    from . import risk_engine

    return {
        "high_risk_countries": sorted(risk_engine.HIGH_RISK_COUNTRIES),
        "medium_risk_countries": sorted(risk_engine.MEDIUM_RISK_COUNTRIES),
        "high_risk_products": sorted(risk_engine.HIGH_RISK_PRODUCTS),
        "medium_risk_products": sorted(risk_engine.MEDIUM_RISK_PRODUCTS),
        "high_risk_occupations": sorted(risk_engine.HIGH_RISK_OCCUPATIONS),
        "medium_risk_occupations": sorted(risk_engine.MEDIUM_RISK_OCCUPATIONS),
        "individual_types": list(risk_engine.INDIVIDUAL_TYPE_BASE.keys()),
    }
