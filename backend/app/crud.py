from sqlalchemy.orm import Session
from . import models, schemas
from .risk_engine import calculate_risk


def _apply_risk(customer: schemas.CustomerBase) -> tuple[int, str]:
    return calculate_risk(
        country=customer.country,
        individual_type=customer.individual_type,
        product_portfolio=customer.product_portfolio,
        occupation=customer.occupation,
        red_flags=customer.red_flags,
        pep=customer.pep,
        sanction=customer.sanction,
        annual_income=customer.annual_income,
    )


def get_customers(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Customer).offset(skip).limit(limit).all()


def get_customer(db: Session, customer_id: int):
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()


def create_customer(db: Session, customer: schemas.CustomerCreate):
    score, level = _apply_risk(customer)
    db_customer = models.Customer(
        **customer.model_dump(),
        risk_score=score,
        risk_level=level,
    )
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer


def update_customer(db: Session, customer_id: int, customer: schemas.CustomerUpdate):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        return None

    score, level = _apply_risk(customer)

    for field, value in customer.model_dump().items():
        setattr(db_customer, field, value)
    db_customer.risk_score = score
    db_customer.risk_level = level

    db.commit()
    db.refresh(db_customer)
    return db_customer


def delete_customer(db: Session, customer_id: int):
    db_customer = get_customer(db, customer_id)
    if not db_customer:
        return None
    db.delete(db_customer)
    db.commit()
    return db_customer
