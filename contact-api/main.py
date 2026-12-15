import os
import re
import time
import html
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from collections import deque
from typing import Deque, Dict

from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="Yanmaz Studio Contact API", docs_url=None, redoc_url=None)

ALLOWED_ORIGINS = [
    "https://yanmazstudio.com",
    "https://www.yanmazstudio.com",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

# Hash Tablosu (dict) + FIFO Kuyruk (deque) O(1) Rate Limiter
SHORT_WINDOW_SEC = 600      # 10 dakika
SHORT_MAX_REQ = 3           # 10 dakikada en fazla 3 istek
DAILY_WINDOW_SEC = 86400    # 24 saat
DAILY_MAX_REQ = 8           # 24 saatte en fazla 8 istek

ip_short_history: Dict[str, Deque[float]] = {}
ip_daily_history: Dict[str, Deque[float]] = {}

ALLOWED_TOPICS = {
    "SpeakTrek Learn",
    "Lobby Rush (Otelcim)",
    "Privacy & Data",
    "General & Store",
}

EMAIL_REGEX = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
URL_REGEX = re.compile(r"https?://|www\.", re.IGNORECASE)


class ContactPayload(BaseModel):
    name: str = Field(..., min_length=2, max_length=60)
    email: str = Field(..., min_length=5, max_length=120)
    topic: str = Field(default="SpeakTrek Learn", max_length=40)
    message: str = Field(..., min_length=15, max_length=1500)
    website: str = Field(default="", max_length=200)
    elapsed_seconds: int = Field(default=0, ge=0, le=86400)


def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def check_rate_limit(ip: str, now: float) -> bool:
    short_q = ip_short_history.setdefault(ip, deque())
    daily_q = ip_daily_history.setdefault(ip, deque())

    while short_q and (now - short_q[0]) > SHORT_WINDOW_SEC:
        short_q.popleft()
    while daily_q and (now - daily_q[0]) > DAILY_WINDOW_SEC:
        daily_q.popleft()

    if len(short_q) >= SHORT_MAX_REQ or len(daily_q) >= DAILY_MAX_REQ:
        return False

    short_q.append(now)
    daily_q.append(now)
    return True


def send_smtp_email(name: str, sender_email: str, topic: str, message: str, client_ip: str) -> None:
    smtp_host = os.getenv("SMTP_HOST", "smtp.hostinger.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER", "iletisim@yanmazstudio.com")
    smtp_pass = os.getenv("SMTP_PASS", "")
    recipient = os.getenv("RECIPIENT_EMAIL", "iletisim@yanmazstudio.com")

    if not smtp_pass:
        raise RuntimeError("SMTP_PASS environment variable is not configured.")

    safe_name = html.escape(name)
    safe_email = html.escape(sender_email)
    safe_topic = html.escape(topic)
    safe_message = html.escape(message).replace("\n", "<br>")

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"[Yanmaz Studio] {topic} — {name}"
    msg["From"] = f"Yanmaz Studio Web <{smtp_user}>"
    msg["To"] = recipient
    msg["Reply-To"] = sender_email

    plain_body = (
        f"Konu: {topic}\n"
        f"Gönderen: {name} <{sender_email}>\n"
        f"IP: {client_ip}\n"
        f"{'-' * 40}\n"
        f"{message}\n"
    )

    html_body = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827; max-width: 600px;">
      <div style="border-bottom: 2px solid #005EFF; padding-bottom: 12px; margin-bottom: 16px;">
        <strong style="color: #005EFF; font-size: 12px; letter-spacing: 0.06em;">YANMAZ STUDIO İLETİŞİM FORMU</strong>
        <h2 style="margin: 6px 0 0; font-size: 18px; color: #1D3F8F;">{safe_topic}</h2>
      </div>
      <p style="margin: 4px 0;"><strong>Gönderen:</strong> {safe_name}</p>
      <p style="margin: 4px 0;"><strong>E-posta:</strong> <a href="mailto:{safe_email}">{safe_email}</a></p>
      <p style="margin: 4px 0; color: #64748B; font-size: 12px;"><strong>IP:</strong> {client_ip}</p>
      <div style="margin-top: 16px; padding: 16px; background: #F4F7FC; border: 1px solid #DCE5F2; border-radius: 8px; line-height: 1.6;">
        {safe_message}
      </div>
    </div>
    """

    msg.attach(MIMEText(plain_body, "plain", "utf-8"))
    msg.attach(MIMEText(html_body, "html", "utf-8"))

    with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=12) as server:
        server.login(smtp_user, smtp_pass)
        server.sendmail(smtp_user, [recipient], msg.as_string())


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/api/contact")
def handle_contact(payload: ContactPayload, request: Request):
    if payload.website.strip():
        return {"ok": True}

    if payload.elapsed_seconds < 3:
        raise HTTPException(status_code=429, detail="Form submitted too quickly.")

    client_ip = get_client_ip(request)
    if not check_rate_limit(client_ip, time.time()):
        raise HTTPException(status_code=429, detail="Too many requests. Please try again later.")

    clean_email = payload.email.strip()
    if "\r" in clean_email or "\n" in clean_email or not EMAIL_REGEX.match(clean_email):
        raise HTTPException(status_code=400, detail="Invalid email address.")

    topic = payload.topic.strip() if payload.topic.strip() in ALLOWED_TOPICS else "SpeakTrek Learn"

    clean_message = payload.message.strip()
    if len(URL_REGEX.findall(clean_message)) > 2:
        raise HTTPException(status_code=400, detail="Too many links in message.")

    clean_name = " ".join(payload.name.strip().split())

    try:
        send_smtp_email(clean_name, clean_email, topic, clean_message, client_ip)
    except Exception as exc:
        print(f"SMTP Error: {exc}")
        raise HTTPException(status_code=502, detail="Mail delivery failed. Please email iletisim@yanmazstudio.com directly.")

    return {"ok": True}
