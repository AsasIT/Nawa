from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Nawa"
    MONGODB_URL: str = "mongodb://localhost:27017" # Default to localhost
    DATABASE_NAME: str = "nawa_db"
    SECRET_KEY: str = "YOUR_SECRET_KEY" # Change this in production!
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 # 24 hours

    class Config:
        env_file = ".env"

settings = Settings()
