"""
run.py — SEHIS entry point.
"""

import os
import sys

from dotenv import load_dotenv

# =====================================================
# LOAD ENV
# =====================================================

BASE_DIR = os.path.dirname(
    os.path.abspath(__file__)
)

ENV_PATH = os.path.join(
    BASE_DIR,
    ".env"
)

if not os.path.exists(ENV_PATH):

    print(
        f"\n❌ .env not found at: {ENV_PATH}"
    )

    sys.exit(1)

load_dotenv(
    ENV_PATH,
    override=True
)

os.environ.setdefault(
    "FLASK_APP",
    "run.py"
)

# =====================================================
# CONFIG LOG
# =====================================================

print("─" * 55)

print("📋 Configuration loaded:")

print(
    f"DB → "
    f"{os.getenv('DB_USER')}@"
    f"{os.getenv('DB_HOST')}:"
    f"{os.getenv('DB_PORT')}/"
    f"{os.getenv('DB_NAME')}"
)

print(
    f"PWD → "
    f"{'(set)' if os.getenv('DB_PASSWORD') else '(blank — OK for XAMPP default)'}"
)

print(
    f"Mail → "
    f"{'configured' if os.getenv('MAIL_USERNAME') else 'dev-mode'}"
)

print("─" * 55)

# =====================================================
# IMPORT APP
# =====================================================

from app import create_app

from app.extensions import (
    db,
    socketio
)

# =====================================================
# CREATE APP
# =====================================================

app = create_app()

application = app

# =====================================================
# MAIN
# =====================================================

if __name__ == "__main__":

    with app.app_context():

        try:

            db.create_all()

            print(
                "✅ Database tables ready."
            )

        except Exception as e:

            print(
                f"\n❌ Database error: {e}"
            )

            sys.exit(1)

    print(
        "🚀 SEHIS API → http://localhost:5000"
    )

    print(
        "⚡ SocketIO Enabled"
    )

    print(
        "Health → http://localhost:5000/api/health"
    )

    print(
        "\nPress CTRL+C to stop.\n"
    )

    socketio.run(
        app,
        debug=True,
        host="0.0.0.0",
        port=5000
    )