from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from backend.database.repositories.user_repository import authenticate, create_user
from backend.core.security import create_access_token
from backend.core.auth import get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])

class RegisterReq(BaseModel):
    email: str; username: str; password: str

@router.post("/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    user = authenticate(form.username, form.password)
    if not user: raise HTTPException(401, "Invalid credentials")
    return {"access_token": create_access_token(user["email"]), "token_type": "bearer"}

@router.post("/register")
def register(req: RegisterReq):
    u = create_user(req.email, req.username, req.password)
    if not u: raise HTTPException(400, "Email already registered")
    return {"message": "User created"}

@router.get("/me")
def me(user=Depends(get_current_user)):
    return {"email": user["email"], "username": user["username"], "role": user["role"]}