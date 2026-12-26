
import os
import smtplib
import logging

from email.message import EmailMessage

logger = logging.getLogger(__name__)

APP_URL = os.getenv(
    "APP_URL",
    "http://localhost:5173"
).rstrip("/")


def send(to: str, subject: str, text: str) -> bool:
    email = os.getenv("SMTP_EMAIL")
    password = os.getenv("SMTP_APP_PASSWORD")

    if not email or not password:
        logger.error("Gmail SMTP configuration is missing.")
        return False

    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = f"FitVerse <{email}>"
    message["To"] = to
    message.set_content(text)

    try:
        with smtplib.SMTP("smtp.gmail.com", 587, timeout=20) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(email, password)
            server.send_message(message)

        logger.info("Email successfully sent.")
        return True

    except Exception:
        logger.exception("Gmail email delivery failed.")
        return False

_smtp_send = send

def send(to: str, subject: str, text: str) -> bool:
    """Use Brevo's HTTPS API when configured (Render's free plan blocks SMTP), else Gmail SMTP."""
    key, sender = os.getenv("BREVO_API_KEY"), os.getenv("MAIL_FROM")
    if not key or not sender: return _smtp_send(to, subject, text)
    import httpx
    try:
        httpx.post("https://api.brevo.com/v3/smtp/email", headers={"api-key": key}, timeout=15, json={
            "sender": {"name": "FitVerse", "email": sender}, "to": [{"email": to}],
            "subject": subject, "textContent": text}).raise_for_status()
        return True
    except httpx.HTTPError:
        logger.exception("Brevo email delivery failed.")
        return False
