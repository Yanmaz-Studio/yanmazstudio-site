import os
import re
import time
from datetime import datetime, timedelta, timezone
from urllib.parse import quote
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
    lang: str = Field(default="", max_length=5)


# E-postada gorunecek Turkce konu adlari (sitedeki data-topic degerleri anahtar)
TOPIC_LABELS_TR = {
    "SpeakTrek Learn": "SpeakTrek Learn",
    "Lobby Rush (Otelcim)": "Lobby Rush",
    "Privacy & Data": "Gizlilik ve veri",
    "General & Store": "Genel ve mağaza",
}
# Turkiye saati (UTC+3, yaz saati uygulamasi yok)
TR_TZ = timezone(timedelta(hours=3))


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


def send_smtp_email(name: str, sender_email: str, topic: str, message: str, client_ip: str, lang: str = "") -> None:
    smtp_host = os.getenv("SMTP_HOST", "smtp.hostinger.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER", "iletisim@yanmazstudio.com")
    smtp_pass = os.getenv("SMTP_PASS", "")
    recipient = os.getenv("RECIPIENT_EMAIL", "iletisim@yanmazstudio.com")

    if not smtp_pass:
        raise RuntimeError("SMTP_PASS environment variable is not configured.")

    topic_tr = TOPIC_LABELS_TR.get(topic, topic)
    lang_label = {"tr": "Türkçe", "en": "İngilizce"}.get(lang, "Belirtilmedi")
    sent_at = datetime.now(TR_TZ).strftime("%d.%m.%Y %H:%M")

    safe_name = html.escape(name)
    safe_email = html.escape(sender_email)
    safe_topic = html.escape(topic_tr)
    safe_message = html.escape(message).replace("\n", "<br>")
    reply_href = html.escape(f"mailto:{sender_email}?subject={quote('Re: ' + topic_tr)}")

    msg = MIMEMultipart("alternative")
    msg["Subject"] = f"[Yanmaz Studio] {topic_tr} · {name}"
    msg["From"] = f"Yanmaz Studio Web <{smtp_user}>"
    msg["To"] = recipient
    msg["Reply-To"] = sender_email

    plain_body = (
        f"Konu: {topic_tr}\n"
        f"Gönderen: {name} <{sender_email}>\n"
        f"Site dili: {lang_label}\n"
        f"Tarih: {sent_at}\n"
        f"IP: {client_ip}\n"
        f"{'-' * 40}\n"
        f"{message}\n"
    )

    # Renkler sitedekiyle ayni: krem #f3eee6, murekkep #1c1b19, terra #c4623a, pudra #e9c8b7
    label = "padding: 6px 0; width: 110px; color: #8a8276; font-size: 13px; vertical-align: top;"
    value = "padding: 6px 0; color: #1c1b19; font-size: 15px;"
    html_body = f"""
    <div style="margin: 0; padding: 24px 12px; background: #f3eee6;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e4ddd2; border-radius: 16px; overflow: hidden; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <tr>
          <td style="background: #1c1b19; padding: 22px 28px;">
            <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 20px; color: #f3eee6;">Yanmaz <em>Studio</em></div>
            <div style="margin-top: 4px; font-size: 11px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: #e9c8b7;">İletişim formu</div>
          </td>
        </tr>
        <tr>
          <td style="padding: 26px 28px 8px;">
            <div style="display: inline-block; padding: 5px 12px; border-radius: 99px; background: #f6e3da; color: #c4623a; font-size: 12px; font-weight: 600;">{safe_topic}</div>
            <h1 style="margin: 14px 0 18px; font-family: Georgia, 'Times New Roman', serif; font-weight: 400; font-size: 26px; line-height: 1.2; color: #1c1b19;">{safe_name}</h1>
            <table role="presentation" cellpadding="0" cellspacing="0" style="width: 100%; border-top: 1px solid #eee8de;">
              <tr><td style="{label}">E-posta</td><td style="{value}"><a href="mailto:{safe_email}" style="color: #c4623a;">{safe_email}</a></td></tr>
              <tr><td style="{label}">Site dili</td><td style="{value}">{lang_label}</td></tr>
              <tr><td style="{label}">Tarih</td><td style="{value}">{sent_at}</td></tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding: 12px 28px 8px;">
            <div style="padding: 18px 20px; background: #f8f5f0; border-left: 3px solid #c4623a; border-radius: 8px; font-size: 15px; line-height: 1.65; color: #1c1b19;">{safe_message}</div>
          </td>
        </tr>
        <tr>
          <td style="padding: 18px 28px 26px;">
            <a href="{reply_href}" style="display: inline-block; padding: 12px 22px; border-radius: 99px; background: #1c1b19; color: #f3eee6; font-size: 14px; font-weight: 600; text-decoration: none;">Yanıtla</a>
          </td>
        </tr>
        <tr>
          <td style="padding: 14px 28px; background: #f8f5f0; border-top: 1px solid #eee8de; font-size: 11px; color: #a39b8f;">yanmazstudio.com iletişim formundan gönderildi · IP {html.escape(client_ip)}</td>
        </tr>
      </table>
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
        send_smtp_email(clean_name, clean_email, topic, clean_message, client_ip, payload.lang.strip().lower()[:2])
    except Exception as exc:
        print(f"SMTP Error: {exc}")
        raise HTTPException(status_code=502, detail="Mail delivery failed. Please email iletisim@yanmazstudio.com directly.")

    return {"ok": True}
