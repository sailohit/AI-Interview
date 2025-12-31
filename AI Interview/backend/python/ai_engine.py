import warnings
import sys

# Filter warnings immediately
warnings.filterwarnings("ignore", message="FP16 is not supported on CPU")
warnings.filterwarnings("ignore", category=UserWarning)

import json
import os
import io
import base64
import time

# Try to import pyttsx3, fallback to gTTS if critical failure (though gTTS was problematic)
try:
    import pyttsx3
    params = {'engine': 'pyttsx3'}
except ImportError:
    params = {'engine': 'gTTS'}
    from gtts import gTTS

model = None
tts_engine = None

def init_tts():
    global tts_engine
    if tts_engine is None:
        try:
            tts_engine = pyttsx3.init()
            # Optional: Set voice or properties here
            # tts_engine.setProperty('rate', 150)
        except Exception as e:
            sys.stderr.write(f"TTS Init Error: {e}\n")

def load_whisper():
    global model
    if model is None:
        import whisper
        # Use 'tiny' model for CPU speed.
        model = whisper.load_model("tiny")
    return model

def generate_audio_pyttsx3(text):
    """
    Generates audio using pyttsx3 and returns base64 string.
    Since pyttsx3 saves to file, we use a temp file.
    """
    global tts_engine
    if tts_engine is None:
        init_tts()
        
    if tts_engine is None:
         return None

    temp_filename = f"temp_tts_{int(time.time()*1000)}.wav"
    abs_path = os.path.abspath(temp_filename)
    
    try:
        # On Windows, saving to file usually works better than direct stream in loop
        tts_engine.save_to_file(text, abs_path)
        tts_engine.runAndWait()
        
        # Read back
        if os.path.exists(abs_path):
            file_size = os.path.getsize(abs_path)
            sys.stderr.write(f"TTS Generated File Size: {file_size} bytes\n") # DEBUG
            
            with open(abs_path, "rb") as f:
                audio_bytes = f.read()
            
            try:
                os.remove(abs_path)
            except:
                pass
                
            b64 = base64.b64encode(audio_bytes).decode('utf-8')
            sys.stderr.write(f"TTS Base64 Length: {len(b64)}\n") # DEBUG
            return b64
    except Exception as e:
        sys.stderr.write(f"TTS Generation Error: {e}\n")
        
    return None

def process_request(data):
    try:
        action = data.get('action')
        
        if action == 'transcribe':
            audio_path = data.get('audioPath')
            if not os.path.exists(audio_path):
                return {"error": "Audio file not found"}
            
            # Load and Transcribe
            m = load_whisper()
            # Explicitly disable fp16
            result = m.transcribe(audio_path, fp16=False)
            text = result['text']
            
            return {"text": text}

        elif action == 'tts':
            text = data.get('text')
            lang = data.get('lang', 'en')
            
            # Use pyttsx3
            try:
                b64 = generate_audio_pyttsx3(text)
                if not b64:
                    raise Exception("pyttsx3 failed to generate file")
                return {"audio": b64}
                
            except Exception as e:
                # Fallback or error
                # return {"error": f"TTS Error: {str(e)}"}
                
                # Emergency Fallback to dummy silent audio if TTS completely fails 
                # to prevent frontend hanging?
                # But better to show error.
                return {"error": f"TTS Failed: {str(e)}"}

        elif action == 'ping':
            return {"status": "pong", "time": time.time()}

        else:
            return {"error": "Unknown action"}

    except Exception as e:
        import traceback
        tb = traceback.format_exc()
        with open("python_error.log", "w") as f:
            f.write(tb)
        return {"error": f"{str(e)}"}

def main():
    for line in sys.stdin:
        if not line:
            break
        try:
            data = json.loads(line)
            response = process_request(data)
            print(json.dumps(response))
            sys.stdout.flush()
        except json.JSONDecodeError:
            print(json.dumps({"error": "Invalid JSON input"}))
            sys.stdout.flush()

if __name__ == "__main__":
    main()
