from datetime import datetime, timedelta
from fastapi import APIRouter, HTTPException, Depends, Response, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel

from backend.database.repositories.user_repository import authenticate, create_user
from backend.core.security import create_access_token
from backend.core.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterReq(BaseModel):
    email: str
    username: str
    password: str

@router.post("/login")
def login(response: Response, form: OAuth2PasswordRequestForm = Depends()):
    user = authenticate(form.username, form.password)
    if not user: 
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token(user["email"])
    
    # 🍪 Set the JWT inside an HttpOnly Cookie
    response.set_cookie(
        key="access_token",
        value=f"Bearer {token}",  # Kept standard 'Bearer ' prefix format
        httponly=True,            # Prevents JavaScript reading the cookie (Defeats XSS)
        secure=False,              # Forces HTTPS connections only (Set to False ONLY in local dev if not using HTTPS)
        samesite="lax",           # Mitigates Cross-Site Request Forgery (CSRF)
        max_age=28800,            # Cookie lifetime in seconds (8 hours)
    )
    
    return {"message": "Authentication successful", "role": user["role"]}

@router.post("/logout")
def logout(response: Response):
    # 🧹 Wipe the cookie clean on the user's browser
    response.delete_cookie(
        key="access_token",
        httponly=True,
        secure=True,
        samesite="lax"
    )
    return {"message": "Logged out successfully"}

@router.post("/register")
def register(req: RegisterReq):
    u = create_user(req.email, req.username, req.password)
    if not u: 
        raise HTTPException(status_code=400, detail="Email already registered")
    return {"message": "User created"}

@router.get("/me")
def me(user=Depends(get_current_user)):
    return {"email": user["email"], "username": user["username"], "role": user["role"]}