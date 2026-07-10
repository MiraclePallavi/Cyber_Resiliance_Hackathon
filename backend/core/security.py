# from datetime import datetime, timedelta
# from jose import jwt, JWTError
# from passlib.context import CryptContext
# from fastapi import HTTPException, status
# from backend.core.config import settings

# pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# def hash_password(p: str) -> str:    return pwd_context.hash(p)
# def verify_password(p: str, h: str): return pwd_context.verify(p, h)

# def create_access_token(email: str) -> str:
#     exp = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
#     return jwt.encode({"sub": email, "exp": exp}, settings.secret_key, algorithm=settings.algorithm)

# def decode_token(token: str) -> str:
#     try:
#         return jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm]).get("sub")
#     except JWTError:
#         raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid token")


from datetime import datetime, timedelta
from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import HTTPException, status
from backend.core.config import settings
from jose import JWTError
from fastapi import HTTPException, status

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(p: str) -> str:    return pwd_context.hash(p)
def verify_password(p: str, h: str): return pwd_context.verify(p, h)

def create_access_token(email: str) -> str:
    exp = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    return jwt.encode({"sub": email, "exp": exp}, settings.SECRET_KEY, algorithm=settings.ALGORITHM)



def decode_token(token: str) -> str:
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        email = payload.get("sub")

        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token payload"
            )

        return str(email)

    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )