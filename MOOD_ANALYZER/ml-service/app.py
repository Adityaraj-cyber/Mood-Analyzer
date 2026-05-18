from flask import Flask, request, jsonify
from flask_cors import CORS
import tempfile
import os
import sys
from PIL import Image
from werkzeug.utils import secure_filename

# Configure stdout for Windows
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

# Import DeepFace
try:
    from deepface import DeepFace
    from deepface.modules.exceptions import FaceNotDetected
    DEEPFACE_AVAILABLE = True
except ImportError:
    print("Warning: DeepFace not installed. Using mock responses.")
    DEEPFACE_AVAILABLE = False

app = Flask(__name__)
CORS(app, origins=["http://localhost:3000", "http://localhost:5001"])

# Configuration
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif'}

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def analyze_emotion(image_path):
    """Analyze emotion from image using DeepFace"""
    if not DEEPFACE_AVAILABLE:
        # Mock response for testing
        return {
            "dominant_emotion": "happy",
            "emotion": {
                "happy": 75,
                "neutral": 15,
                "sad": 5,
                "angry": 3,
                "fear": 1,
                "surprise": 1
            }
        }
    
    try:
        # Use DeepFace for emotion analysis
        analysis = DeepFace.analyze(
            img_path=image_path,
            actions=['emotion'],
            enforce_detection=False
        )
        
        if isinstance(analysis, list) and len(analysis) > 0:
            analysis = analysis[0]
        
        emotions = analysis['emotion']
        dominant_emotion = max(emotions, key=emotions.get)
        
        return {
            "dominant_emotion": dominant_emotion,
            "emotion": emotions
        }
        
    except FaceNotDetected:
        return {
            "dominant_emotion": "neutral",
            "emotion": {
                "neutral": 100,
                "happy": 0,
                "sad": 0,
                "angry": 0,
                "fear": 0,
                "surprise": 0
            }
        }
    except Exception as e:
        print(f"Analysis error: {e}")
        return {
            "dominant_emotion": "neutral",
            "emotion": {
                "neutral": 100,
                "happy": 0,
                "sad": 0,
                "angry": 0,
                "fear": 0,
                "surprise": 0
            }
        }

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        'status': 'ok',
        'service': 'mood-analyzer-ml',
        'deepface_available': DEEPFACE_AVAILABLE
    })

@app.route('/analyze', methods=['POST'])
def analyze():
    try:
        # Check if file is in request
        if 'image' not in request.files:
            return jsonify({
                'success': False,
                'message': 'No image file provided'
            }), 400
        
        file = request.files['image']
        
        if file.filename == '':
            return jsonify({
                'success': False,
                'message': 'No file selected'
            }), 400
        
        if not allowed_file(file.filename):
            return jsonify({
                'success': False,
                'message': 'Invalid file type. Only images are allowed.'
            }), 400
        
        # Check file size
        file.seek(0, os.SEEK_END)
        file_size = file.tell()
        file.seek(0)
        
        if file_size > MAX_FILE_SIZE:
            return jsonify({
                'success': False,
                'message': 'File too large. Maximum size is 5MB.'
            }), 413
        
        # Save file temporarily
        with tempfile.NamedTemporaryFile(delete=False, suffix='.jpg') as tmp_file:
            file.save(tmp_file.name)
            temp_path = tmp_file.name
        
        try:
            # Analyze emotion
            result = analyze_emotion(temp_path)
            
            return jsonify({
                'success': True,
                'dominant_emotion': result['dominant_emotion'],
                'emotion': result['emotion']
            })
            
        finally:
            # Clean up temporary file
            try:
                os.unlink(temp_path)
            except:
                pass
    
    except Exception as e:
        print(f"Server error: {e}")
        return jsonify({
            'success': False,
            'message': 'Internal server error'
        }), 500

if __name__ == '__main__':
    print("Starting Mood Analyzer ML Service...")
    print(f"DeepFace available: {DEEPFACE_AVAILABLE}")
    app.run(host='0.0.0.0', port=5002, debug=True)
