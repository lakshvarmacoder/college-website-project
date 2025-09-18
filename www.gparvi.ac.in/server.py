from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json

app = Flask(__name__)
CORS(app)

API_KEY = 'AIzaSyA8kbyzPnCe6gJTC_tDbCoWwIkKRiyOlcs'
API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

@app.route('/')
def home():
    return 'Flask server is running! Use POST /chat for chatbot.'

@app.route('/chat', methods=['GET', 'POST'])
def chat():
    if request.method == 'GET':
        return 'Chat API is working. Send POST with {"message": "your text"}'
    
    try:
        data = request.json
        message = data.get('message', '')
        
        payload = {
            "contents": [{
                "parts": [{"text": message}]
            }]
        }
        
        headers = {
            'Content-Type': 'application/json',
            'x-goog-api-key': API_KEY
        }
        
        response = requests.post(API_URL, headers=headers, json=payload)
        return jsonify(response.json())
        
    except Exception as e:
        return jsonify({'error': str(e)})

@app.route('/test/<path:message>')
def test_chat(message):
    try:
        payload = {
            "contents": [{
                "parts": [{"text": message}]
            }]
        }
        
        headers = {
            'Content-Type': 'application/json',
            'x-goog-api-key': API_KEY
        }
        
        response = requests.post(API_URL, headers=headers, json=payload)
        data = response.json()
        
        if data.get('candidates') and data['candidates'][0].get('content'):
            return data['candidates'][0]['content']['parts'][0]['text']
        else:
            return f'Error: {json.dumps(data, indent=2)}'
        
    except Exception as e:
        return f'Error: {str(e)}'

if __name__ == '__main__':
    app.run(debug=True, port=5000)