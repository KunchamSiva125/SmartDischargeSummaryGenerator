from appwrite.client import Client
from appwrite.services.account import Account
from appwrite.services.users import Users
from app.core.config import settings
from typing import Dict, Any, Optional

class AppwriteAuthService:
    def __init__(self):
        self.client = Client()
        self.client.set_endpoint(settings.APPWRITE_ENDPOINT)
        self.client.set_project(settings.APPWRITE_PROJECT_ID)
        if settings.APPWRITE_API_KEY:
            self.client.set_key(settings.APPWRITE_API_KEY)
        
        self.account = Account(self.client)
        self.users = Users(self.client)

    async def get_user(self, user_id: str) -> Dict[str, Any]:
        """Fetch user details from Appwrite."""
        return self.users.get(user_id=user_id)

    async def update_user_prefs(self, user_id: str, prefs: Dict[str, Any]):
        """Update user preferences (e.g., role mapping)."""
        return self.users.update_prefs(user_id=user_id, prefs=prefs)

    async def verify_jwt(self, jwt: str) -> Optional[Dict[str, Any]]:
        """
        Verify the Appwrite JWT by attempting to fetch the account details.
        Returns the user dictionary if valid, None otherwise.
        """
        try:
            # Create a temporary client context for this request
            # We don't use the global self.client because that uses the API Key (Admin context)
            client = Client()
            client.set_endpoint(settings.APPWRITE_ENDPOINT)
            client.set_project(settings.APPWRITE_PROJECT_ID)
            client.set_jwt(jwt)
            
            account = Account(client)
            # If the JWT is invalid, this will raise an exception
            user = account.get()
            return user
        except Exception as e:
            print(f"JWT Verification Failed: {e}")
            return None

    async def get_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """Fetch user by email using Admin API key."""
        try:
            result = self.users.list(queries=[f'email="{email}"'])
            if result['total'] > 0:
                return result['users'][0]
            return None
        except Exception as e:
            print(f"Get User Failed: {e}")
            return None

    async def verify_session(self, session_id: str) -> Optional[Dict[str, Any]]:
        """Verify an active session. Note: Backend usually verifies via API key for server-side ops."""
        try:
            # This is a placeholder for logic that might be needed if the backend 
            # needs to validate a frontend-provided session token directly.
            # In Appwrite, you typically use the users service to check user status.
            return None 
        except Exception:
            return None

appwrite_service = AppwriteAuthService()
