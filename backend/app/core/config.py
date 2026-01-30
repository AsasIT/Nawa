from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Nawa"
    MONGODB_URL: str = "mongodb://localhost:27017" # Default to localhost
    DATABASE_NAME: str = "nawa_db"
    SECRET_KEY: str = "YOUR_SECRET_KEY" # Change this in production!
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15 # 15 minutes (Short-lived)
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7 # 7 days (Long-lived)

    # Instagram / Meta Settings
    INSTAGRAM_VERIFY_TOKEN: str = "nawa_webhook_secret_2024"
    INSTAGRAM_APP_SECRET: str = "e6f6fe4423c841e1684aaee669cf3fb7"
    INSTAGRAM_APP_ID: str = "4412572108988493"
    INSTAGRAM_REDIRECT_URI: str = "https://api.nawaiq.com/auth/instagram/callback"

    # Email Settings
    MAIL_USERNAME: str = "support@nawaiq.com"
    MAIL_PASSWORD: str = "xFj!nP#k8hqNN85t"
    MAIL_FROM: str = "support@nawaiq.com"
    MAIL_PORT: int = 587 # STARTTLS
    MAIL_SERVER: str = "mail.privateemail.com"
    MAIL_FROM_NAME: str = "Nawa Support"
    MAIL_STARTTLS: bool = True
    MAIL_SSL_TLS: bool = False
    SUPPRESS_SEND: int = 0 # 0 = Send real email, 1 = Console only

    class Config:
        env_file = ".env"

settings = Settings()
