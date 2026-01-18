from sqlmodel import Session, select
from typing import Optional
from ..models.user import User, UserCreate
from ..auth.password import get_password_hash


class UserService:
    def __init__(self, session: Session):
        self.session = session

    def create_user(self, user_create: UserCreate) -> User:
        """
        Create a new user with hashed password.
        """
        # Hash the password
        hashed_password = get_password_hash(user_create.password)
        
        # Create user object with hashed password
        db_user = User(
            email=user_create.email,
            first_name=user_create.first_name,
            last_name=user_create.last_name,
            password_hash=hashed_password
        )
        
        # Add to session and commit
        self.session.add(db_user)
        self.session.commit()
        self.session.refresh(db_user)
        
        return db_user

    def get_user_by_email(self, email: str) -> Optional[User]:
        """
        Get a user by email.
        """
        statement = select(User).where(User.email == email)
        user = self.session.exec(statement).first()
        return user

    def get_user_by_id(self, user_id: str) -> Optional[User]:
        """
        Get a user by ID.
        """
        statement = select(User).where(User.id == user_id)
        user = self.session.exec(statement).first()
        return user

    def update_user(self, user_id: str, **kwargs) -> Optional[User]:
        """
        Update a user's information.
        """
        statement = select(User).where(User.id == user_id)
        user = self.session.exec(statement).first()
        
        if not user:
            return None
        
        # Update user fields
        for key, value in kwargs.items():
            if hasattr(user, key):
                setattr(user, key, value)
        
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        
        return user

    def delete_user(self, user_id: str) -> bool:
        """
        Delete a user by ID.
        """
        statement = select(User).where(User.id == user_id)
        user = self.session.exec(statement).first()
        
        if not user:
            return False
        
        self.session.delete(user)
        self.session.commit()
        
        return True