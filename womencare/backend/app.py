# app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from predictor import predict_period

app = Flask(__name__)
CORS(app)

@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json(force=True)
    result = predict_period(data)
    return jsonify(result)

if __name__ == "__main__":
    app.run(debug=True)