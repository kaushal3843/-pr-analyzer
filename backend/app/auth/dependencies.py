from fastapi import Security, HTTPException
from fastapi.security import APIKeyHeader

from app.services.jwt_service import verify_token

api_key_header = APIKeyHeader(
    name="Authorization",
    auto_error=False
)


def get_current_user(
    authorization: str = Security(api_key_header)
):

    if not authorization:
        raise HTTPException(
            status_code=401,
            detail="Authorization header missing"
        )

    try:
        scheme, token = authorization.split(" ")

        if scheme.lower() != "bearer":
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication scheme"
            )

    except ValueError:
        raise HTTPException(
            status_code=401,
            detail="Invalid authorization header format"
        )

    payload = verify_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )

    return payload