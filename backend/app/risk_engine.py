"""
Customer Risk Assessment (CRA) scoring engine.

Scoring model (simple, additive, for hackathon demo purposes):
  - Base score depends on Individual Type
  - Country risk: high-risk countries add points
  - Product/Portfolio risk: certain products carry higher AML risk
  - Occupation risk: cash-intensive / high-risk occupations add points
  - Red Flags: +30 if true
  - PEP (Politically Exposed Person): +25 if true
  - Sanction: +50 if true (and forces risk to High regardless of total)
  - Annual income: very high income adds a small risk weight

Final risk_level bands:
  - score >= 60          -> High
  - 30 <= score < 60     -> Medium
  - score < 30           -> Low
"""

HIGH_RISK_COUNTRIES = {
    "Afghanistan", "Iran", "North Korea", "Syria", "Yemen",
    "Myanmar", "Libya", "Somalia", "Venezuela",
}

MEDIUM_RISK_COUNTRIES = {
    "Russia", "Pakistan", "Nigeria", "UAE", "Cyprus",
}

HIGH_RISK_PRODUCTS = {
    "Trade Finance", "Correspondent Banking", "Private Banking", "Crypto",
}

MEDIUM_RISK_PRODUCTS = {
    "Wealth Management", "Loans", "Foreign Exchange",
}

HIGH_RISK_OCCUPATIONS = {
    "Money Service Business", "Casino Operator", "Arms Dealer",
    "Cash Business Owner", "Politician",
}

MEDIUM_RISK_OCCUPATIONS = {
    "Real Estate Agent", "Jeweller", "Lawyer", "Accountant",
}

INDIVIDUAL_TYPE_BASE = {
    "Individual": 5,
    "Corporate": 10,
    "Trust": 15,
    "Non-Profit": 12,
}


def calculate_risk(
    country: str,
    individual_type: str,
    product_portfolio: str,
    occupation: str,
    red_flags: bool,
    pep: bool,
    sanction: bool,
    annual_income: float = 0.0,
) -> tuple[int, str]:
    """Returns (risk_score, risk_level)."""
    score = 0

    # Base score by individual type
    score += INDIVIDUAL_TYPE_BASE.get(individual_type, 5)

    # Country risk
    if country in HIGH_RISK_COUNTRIES:
        score += 30
    elif country in MEDIUM_RISK_COUNTRIES:
        score += 15

    # Product/portfolio risk
    if product_portfolio in HIGH_RISK_PRODUCTS:
        score += 20
    elif product_portfolio in MEDIUM_RISK_PRODUCTS:
        score += 10

    # Occupation risk
    if occupation in HIGH_RISK_OCCUPATIONS:
        score += 20
    elif occupation in MEDIUM_RISK_OCCUPATIONS:
        score += 10

    # Red flags
    if red_flags:
        score += 30

    # PEP
    if pep:
        score += 25

    # Sanction
    if sanction:
        score += 50

    # Income-based risk weight
    if annual_income >= 10_000_000:
        score += 10
    elif annual_income >= 1_000_000:
        score += 5

    # Cap score at 100
    score = min(score, 100)

    # Determine risk level
    if sanction or score >= 60:
        risk_level = "High"
    elif score >= 30:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return score, risk_level
