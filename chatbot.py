from flask import Flask, request, jsonify
from flask_cors import CORS
from pyswip import Prolog

app = Flask(__name__)
CORS(app)  # Izinkan akses dari frontend

prolog = Prolog()
prolog.consult("chatbot.pl")  # Konsultasikan dengan file Prolog

@app.route("/chat", methods=["POST"])
def chat():
    data = request.json
    user_input = data.get("message", "").lower().strip()

    response = list(prolog.query(f'response("{user_input}", Reply)'))
    reply = response[0]["Reply"].decode("utf-8") if response else "Maaf, saya tidak mengerti. Gagal terhubung ke database!"

    return jsonify({"reply": reply})

if __name__ == "__main__":
    app.run(debug=True)