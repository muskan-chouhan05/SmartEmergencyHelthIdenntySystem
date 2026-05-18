from flask import request, jsonify

def login():

    data = request.json

    return jsonify({
        "success": True,
        "message": "Login successful",
        "user": {
            "name": "Muskan",
            "email": data.get("email")
        }
    }), 200