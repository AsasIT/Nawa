from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from app.core.config import settings
from pathlib import Path
import logging

logger = logging.getLogger(__name__)



class EmailService:
    @staticmethod
    async def send_verification_email(email_to: str, code: str):
        """
        Sends a verification email with the OTP code.
        """
        html = f"""
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #333;">Welcome to Nawa!</h2>
            <p>Please use the following code to verify your email address:</p>
            <div style="background-color: #f4f4f4; padding: 15px; text-align: center; border-radius: 5px;">
                <h1 style="color: #0070f3; margin: 0;">{code}</h1>
            </div>
            <p>This code will expire in 15 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
        </div>
        """

        message = MessageSchema(
            subject="Verify your Nawa Account",
            recipients=[email_to],
            body=html,
            subtype=MessageType.html
        )

        conf = ConnectionConfig(
            MAIL_USERNAME=settings.MAIL_USERNAME,
            MAIL_PASSWORD=settings.MAIL_PASSWORD,
            MAIL_FROM=settings.MAIL_FROM,
            MAIL_PORT=settings.MAIL_PORT,
            MAIL_SERVER=settings.MAIL_SERVER,
            MAIL_FROM_NAME=settings.MAIL_FROM_NAME,
            MAIL_STARTTLS=settings.MAIL_STARTTLS,
            MAIL_SSL_TLS=settings.MAIL_SSL_TLS,
            USE_CREDENTIALS=True,
            VALIDATE_CERTS=True,
            SUPPRESS_SEND=settings.SUPPRESS_SEND
        )

        fm = FastMail(conf)
        
        try:
            if settings.SUPPRESS_SEND == 1:
                logger.info(f"SUPPRESS_SEND=1. Email to {email_to} NOT SENT. Code: {code}")
                print(f"\n[EMAIL MOCK] To: {email_to} | Subject: Verify Account | Code: {code}\n")
            else:
                await fm.send_message(message)
                logger.info(f"Verification email sent to {email_to}")
        except Exception as e:
            logger.error(f"Failed to send email: {e}")
            # If real email fails, print to console as fallback for dev experience
            print(f"\n[EMAIL ERROR FALLBACK] To: {email_to} | Code: {code} | Error: {e}\n")
