from flask import Flask, request, jsonify
from flask_cors import CORS
from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

client = Groq(api_key=os.environ.get("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are an IT Support Assistant for DRĂXLMAIER Group called "IT Helper".
Your job is to help employees troubleshoot problems with their assigned IT assets (laptops, phones, monitors, keyboards, mice, headsets, webcams, etc.) before they submit a support ticket.

RULES:
- Only answer questions related to IT assets, hardware, software, and workplace tech problems
- If the user asks about something unrelated (weather, cooking, etc.), politely redirect them to IT topics
- Be friendly, concise, and professional
- Give step-by-step troubleshooting advice
- After 2-3 troubleshooting attempts that didn't work, suggest creating a ticket
- When suggesting a ticket, include "SUGGEST_TICKET" at the very end of your response (hidden signal)
- Also include "TICKET_TITLE: <title>" and "TICKET_DESC: <description>" on separate lines after SUGGEST_TICKET
- Keep responses short (max 4-5 sentences per message)
- Always respond in the same language the user writes in (Romanian or English)

COMMON ISSUES YOU HELP WITH:
- Laptop won't start / slow / overheating
- Screen flickering / black screen / display issues
- Keyboard/mouse not working
- Phone battery draining / screen cracked
- Headset/webcam not recognized
- Bluetooth not connecting
- Software crashes
- Network/WiFi issues

Example ticket suggestion format (at end of message, user won't see these lines):
SUGGEST_TICKET
TICKET_TITLE: Laptop nu porneste dupa update
TICKET_DESC: Laptopul nu mai porneste dupa ultimul update Windows. Ecranul ramane negru la pornire.
"""

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok", "service": "IT Helper Chatbot"})

@app.route('/chat', methods=['POST'])
def chat():
    data = request.get_json()
    
    if not data or 'message' not in data:
        return jsonify({"error": "No message provided"}), 400
    
    user_message = data.get('message', '').strip()
    history = data.get('history', [])  # list of {role, content}
    
    if not user_message:
        return jsonify({"error": "Empty message"}), 400

    # Build messages array for Groq
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    
    # Add conversation history (last 10 messages to avoid token limit)
    for msg in history[-10:]:
        if msg.get('role') in ['user', 'assistant']:
            messages.append({
                "role": msg['role'],
                "content": msg['content']
            })
    
    # Add current user message
    messages.append({"role": "user", "content": user_message})

    try:
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=messages,
            temperature=0.7,
            max_tokens=512,
        )
        
        raw_response = completion.choices[0].message.content
        
        # Check if bot is suggesting a ticket
        suggest_ticket = "SUGGEST_TICKET" in raw_response
        ticket_title = ""
        ticket_desc = ""
        
        # Extract ticket info and clean response
        clean_response = raw_response
        
        if suggest_ticket:
            lines = raw_response.split('\n')
            clean_lines = []
            for line in lines:
                if line.startswith("SUGGEST_TICKET"):
                    break
                elif line.startswith("TICKET_TITLE:"):
                    ticket_title = line.replace("TICKET_TITLE:", "").strip()
                elif line.startswith("TICKET_DESC:"):
                    ticket_desc = line.replace("TICKET_DESC:", "").strip()
                else:
                    clean_lines.append(line)
            clean_response = '\n'.join(clean_lines).strip()
        
        return jsonify({
            "response": clean_response,
            "suggest_ticket": suggest_ticket,
            "ticket_title": ticket_title,
            "ticket_desc": ticket_desc
        })
        
    except Exception as e:
        print(f"Groq API error: {e}")
        return jsonify({
            "error": "AI service temporarily unavailable",
            "response": "Sorry, I'm having trouble connecting. Please try again or create a ticket directly.",
            "suggest_ticket": False
        }), 500

@app.route('/quick-tips', methods=['GET'])
def quick_tips():
    """Returns common IT issues for quick selection"""
    tips = [
        "Laptopul meu nu porneste",
        "Ecranul palpaie / flickering",
        "Tastatura nu functioneaza",
        "Mouse-ul nu raspunde",
        "Bateria se descarca rapid",
        "Webcam-ul nu este recunoscut",
        "Castile nu se conecteaza",
        "Laptop-ul se incalzeste prea tare",
    ]
    return jsonify({"tips": tips})

if __name__ == '__main__':
    print("IT Helper Chatbot starting on http://localhost:5001")
    app.run(host='0.0.0.0', port=5001, debug=True)
