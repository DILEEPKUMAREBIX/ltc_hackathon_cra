from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from . import schemas

security = HTTPBearer(auto_error=False)

DEMO_USERNAME = "admin"
DEMO_PASSWORD = "Password123!"
DEMO_ACCESS_TOKEN = "cra-demo-session-token"


def authenticate_user(username: str, password: str) -> bool:
    return username == DEMO_USERNAME and password == DEMO_PASSWORD


def create_session_token(username: str) -> str:
    if username != DEMO_USERNAME:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return DEMO_ACCESS_TOKEN


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security),
) -> schemas.AuthUser:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if credentials.credentials != DEMO_ACCESS_TOKEN:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return schemas.AuthUser(username=DEMO_USERNAME, display_name="CRA Demo User")