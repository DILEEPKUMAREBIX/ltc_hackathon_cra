"""
Unit tests for the risk scoring engine.
Run with: pytest tests/test_risk_engine.py -v
"""
from app.risk_engine import calculate_risk


def test_low_risk_individual():
    score, level = calculate_risk(
        country="India",
        individual_type="Individual",
        product_portfolio="Savings",
        occupation="Software Engineer",
        red_flags=False,
        pep=False,
        sanction=False,
        annual_income=500000,
    )
    assert level == "Low"
    assert score < 30


def test_high_risk_country_increases_score():
    low, _ = calculate_risk(
        "India", "Individual", "Savings", "Software Engineer", False, False, False
    )
    high, level = calculate_risk(
        "Afghanistan", "Individual", "Savings", "Software Engineer", False, False, False
    )
    assert high > low
    assert level in ("Medium", "High")


def test_sanction_forces_high_risk_regardless_of_score():
    score, level = calculate_risk(
        country="India",
        individual_type="Individual",
        product_portfolio="Savings",
        occupation="Software Engineer",
        red_flags=False,
        pep=False,
        sanction=True,
        annual_income=0,
    )
    assert level == "High"


def test_pep_and_red_flags_increase_score():
    base_score, _ = calculate_risk(
        "India", "Individual", "Savings", "Software Engineer", False, False, False
    )
    flagged_score, _ = calculate_risk(
        "India", "Individual", "Savings", "Software Engineer", True, True, False
    )
    assert flagged_score == base_score + 30 + 25


def test_high_risk_product_and_occupation():
    score, level = calculate_risk(
        country="UAE",
        individual_type="Corporate",
        product_portfolio="Trade Finance",
        occupation="Money Service Business",
        red_flags=False,
        pep=False,
        sanction=False,
        annual_income=2000000,
    )
    # Corporate(10) + UAE medium(15) + Trade Finance high(20)
    # + Money Service Business high(20) + income 1M-10M(5) = 70
    assert score == 70
    assert level == "High"


def test_score_caps_at_100():
    score, level = calculate_risk(
        country="Afghanistan",
        individual_type="Trust",
        product_portfolio="Crypto",
        occupation="Arms Dealer",
        red_flags=True,
        pep=True,
        sanction=True,
        annual_income=20000000,
    )
    assert score == 100
    assert level == "High"


def test_medium_risk_band():
    score, level = calculate_risk(
        country="Russia",
        individual_type="Individual",
        product_portfolio="Loans",
        occupation="Real Estate Agent",
        red_flags=False,
        pep=False,
        sanction=False,
        annual_income=0,
    )
    # Individual(5) + Russia medium(15) + Loans medium(10) + Real Estate medium(10) = 40
    assert score == 40
    assert level == "Medium"
