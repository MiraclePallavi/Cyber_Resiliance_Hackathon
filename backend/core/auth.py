from fastapi import Depends, HTTPException, status, Cookie
from jose import JWTError
import logging

# 1. Clean Import: Pull your existing decoder directly from security
from backend.core.security import decode_token
from backend.database.connection import db

logger = logging.getLogger(__name__)

# Direct DB lookup to bypass schema caching bugs
users_col = db["users"]

def get_current_user(access_token: str | None = Cookie(None)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Session invalid or expired",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    # Verify the cookie wrapper arrived
    if not access_token:
        raise credentials_exception

    try:
        # Strip the 'Bearer ' prefix out of the cookie string if present
        if access_token.startswith("Bearer "):
            token = access_token.split(" ")[1]
        else:
            token = access_token

        # 2. Leverage your existing verification engine!
        # This automatically validates expiration, secret key, and algorithm signatures.
        email = decode_token(token)
            
    except HTTPException:
        # Pass through your internal security module exceptions cleanly
        raise credentials_exception
    except Exception as e:
        logger.warning(f"Unexpected session failure: {e}")
        raise credentials_exception
        
    # 3. Look up active profile from MongoDB
    user = users_col.find_one({"email": email})
    if user is None:
        raise credentials_exception
        
    # Standardize MongoDB bson ObjectIds for clean backend route handling
    if user and "_id" in user:
        user["_id"] = str(user["_id"])
        
    return user