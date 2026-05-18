"""
app/utils/mailer.py — All SEHIS email functions.

Uses Flask-Mail with Gmail SMTP.
Every send_* function is SAFE — errors are logged, never crash the API.
Imports mail from extensions.py to avoid circular imports.
"""
import logging
from flask_mail import Message
from app.extensions import mail

logger = logging.getLogger(__name__)


# ── Internal send helper ─────────────────────────────────────────
def _send(subject: str, recipients: list, html_body: str) -> bool:
    try:
        msg = Message(subject=subject, recipients=recipients, html=html_body)
        mail.send(msg)
        logger.info(f"Email sent: '{subject}' → {recipients}")
        return True
    except Exception as exc:
        logger.warning(f"Email failed ('{subject}' → {recipients}): {exc}")
        return False


# ── HTML shell ───────────────────────────────────────────────────
def _base(title: str, content: str) -> str:
    return f"""<!DOCTYPE html><html lang="en"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7fb;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
<tr><td align="center">
<table width="580" cellpadding="0" cellspacing="0"
  style="background:#fff;border-radius:16px;overflow:hidden;
         box-shadow:0 4px 24px rgba(0,0,0,.09);">
  <tr><td style="background:linear-gradient(135deg,#0a2d5e,#1a56db);
                 padding:28px 36px;text-align:center;">
    <div style="font-size:26px;font-weight:800;color:#fff;">&#10084; SEHIS</div>
    <div style="font-size:12px;color:#93c5fd;margin-top:4px;">
      Smart Emergency Health Identity System</div>
  </td></tr>
  <tr><td style="padding:32px 36px;">{content}</td></tr>
  <tr><td style="background:#f8fafc;padding:16px 36px;text-align:center;
                 border-top:1px solid #e2e8f0;">
    <p style="margin:0;font-size:11px;color:#94a3b8;">
      &copy; 2025 SEHIS &bull; Automated email &mdash; do not reply.</p>
  </td></tr>
</table>
</td></tr></table></body></html>"""


# ── 1. Email Verification ────────────────────────────────────────
def send_verification_email(user_name: str, user_email: str,
                             verification_url: str) -> bool:
    """
    Send account verification email after registration.
    verification_url = full URL the user clicks to verify.
    """
    content = f"""
<h2 style="margin:0 0 8px;font-size:21px;color:#0a2d5e;">
  Verify Your Email Address
</h2>
<p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.7;">
  Hello <strong>{user_name}</strong>! Thank you for registering on SEHIS.
  Please verify your email address to activate your account and access
  all features.
</p>

<!-- CTA Button -->
<div style="text-align:center;margin:28px 0;">
  <a href="{verification_url}"
     style="display:inline-block;padding:14px 36px;
            background:linear-gradient(135deg,#1a56db,#0a2d5e);
            color:#ffffff;font-size:16px;font-weight:700;
            text-decoration:none;border-radius:10px;
            box-shadow:0 4px 16px rgba(26,86,219,.35);">
    ✓ &nbsp; Verify My Email
  </a>
</div>

<!-- URL fallback -->
<p style="font-size:12px;color:#94a3b8;text-align:center;margin:0 0 20px;">
  Or copy and paste this link in your browser:<br>
  <span style="color:#1a56db;word-break:break-all;">{verification_url}</span>
</p>

<!-- Expiry warning -->
<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;
            padding:12px 16px;font-size:12px;color:#c2410c;">
  &#9888; This link expires in <strong>24 hours</strong>.
  If it expires, you can request a new one from the login page.
</div>

<p style="margin-top:20px;font-size:12px;color:#94a3b8;">
  If you did not create a SEHIS account, you can safely ignore this email.
</p>"""
    return _send(
        subject    = "SEHIS — Please Verify Your Email Address",
        recipients = [user_email],
        html_body  = _base("Verify Your Email", content),
    )


# ── 2. Verification Success ──────────────────────────────────────
def send_verification_success_email(user_name: str, user_email: str,
                                     health_id: str) -> bool:
    """Sent once email is verified — confirms account is active."""
    content = f"""
<h2 style="margin:0 0 8px;font-size:21px;color:#15803d;">
  ✅ Email Verified Successfully!
</h2>
<p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.7;">
  Hello <strong>{user_name}</strong>! Your email has been verified and
  your SEHIS account is now fully active.
</p>
<div style="background:#f0fdf4;border:1.5px solid #bbf7d0;border-radius:12px;
            padding:18px;text-align:center;margin-bottom:20px;">
  <div style="font-size:11px;font-weight:700;color:#15803d;
              text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">
    Your Smart Health ID
  </div>
  <div style="font-size:26px;font-weight:800;color:#0a2d5e;
              font-family:'Courier New',monospace;">{health_id}</div>
</div>
<p style="font-size:13px;color:#475569;line-height:1.7;">
  You can now log in and complete your medical profile. In an emergency,
  doctors can access your health card using your Health ID or QR code.
</p>"""
    return _send(
        subject    = "SEHIS — Account Verified & Ready",
        recipients = [user_email],
        html_body  = _base("Account Verified", content),
    )


# ── 3. Welcome Email (after registration, before verify) ─────────
def send_welcome_email(user_name: str, user_email: str,
                        health_id: str) -> bool:
    """Welcome email sent alongside the verification email."""
    content = f"""
<h2 style="margin:0 0 8px;font-size:21px;color:#0a2d5e;">Welcome, {user_name}! 🎉</h2>
<p style="margin:0 0 16px;font-size:14px;color:#475569;line-height:1.7;">
  Your SEHIS account has been created. Your Health ID is reserved below.
  <strong>Please check your email for a verification link</strong> to activate
  your account.
</p>
<div style="background:#eff6ff;border:1.5px solid #bfdbfe;border-radius:12px;
            padding:18px;text-align:center;margin-bottom:20px;">
  <div style="font-size:11px;font-weight:700;color:#1d4ed8;
              text-transform:uppercase;letter-spacing:.08em;margin-bottom:6px;">
    Your Smart Health ID (Pending Verification)
  </div>
  <div style="font-size:26px;font-weight:800;color:#0a2d5e;
              font-family:'Courier New',monospace;">{health_id}</div>
</div>
<div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;
            padding:12px 16px;font-size:12px;color:#15803d;">
  &#128274; Data encrypted with AES-256.
  Only authorised personnel can view your emergency card.
</div>"""
    return _send(
        subject    = f"Welcome to SEHIS — Health ID: {health_id}",
        recipients = [user_email],
        html_body  = _base("Welcome to SEHIS", content),
    )


# ── 4. Login Alert ───────────────────────────────────────────────
def send_login_alert_email(user_name: str, user_email: str) -> bool:
    from datetime import datetime
    now = datetime.utcnow().strftime("%d %B %Y, %H:%M UTC")
    content = f"""
<h2 style="margin:0 0 8px;font-size:21px;color:#0a2d5e;">New Login Detected</h2>
<p style="margin:0 0 18px;font-size:14px;color:#475569;">
  Hello <strong>{user_name}</strong>, your SEHIS account was just accessed.</p>
<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;
            padding:16px;margin-bottom:18px;font-size:13px;color:#475569;">
  <strong>Time:</strong> {now}<br>
  <strong>Status:</strong>
  <span style="color:#16a34a;font-weight:700;">&#10003; Successful</span>
</div>
<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;
            padding:12px 16px;font-size:12px;color:#c2410c;">
  &#9888; Not you? Change your password immediately by contacting admin.
</div>"""
    return _send(
        subject    = "SEHIS — New Login to Your Account",
        recipients = [user_email],
        html_body  = _base("Login Alert", content),
    )


# ── 5. Emergency Access Alert ────────────────────────────────────
def send_emergency_access_email(patient_name: str, patient_email: str,
                                 accessor_role: str) -> bool:
    from datetime import datetime
    now = datetime.utcnow().strftime("%d %B %Y, %H:%M UTC")
    content = f"""
<h2 style="margin:0 0 8px;font-size:21px;color:#c0392b;">
  &#9888; Emergency Card Accessed
</h2>
<p style="margin:0 0 18px;font-size:14px;color:#475569;">
  Hello <strong>{patient_name}</strong>, your SEHIS emergency card was accessed.</p>
<div style="background:#fff1f2;border:1.5px solid #fecaca;border-radius:10px;
            padding:16px;margin-bottom:18px;font-size:13px;color:#475569;">
  <strong>Accessed by:</strong>
  <span style="text-transform:capitalize;">{accessor_role}</span><br>
  <strong>Time:</strong> {now}
</div>
<p style="font-size:12px;color:#475569;">
  This access is recorded in our secure audit log. Contact admin if unexpected.
</p>"""
    return _send(
        subject    = "SEHIS — Your Emergency Card Was Accessed",
        recipients = [patient_email],
        html_body  = _base("Emergency Card Access Alert", content),
    )
