import traceback
import sys
import io

print("Starting debug script...")
try:
    from gtts import gTTS
    print("Imported gTTS successfully")
    
    text = "Welcome to the AI Interview."
    print(f"Attempting to generate TTS for: {text}")
    
    tts = gTTS(text=text, lang='en', slow=False)
    print("gTTS object created")
    
    mp3_fp = io.BytesIO()
    tts.write_to_fp(mp3_fp)
    print("Audio written to memory buffer successfully")
    
    print("SUCCESS")
except Exception:
    print("FAILURE")
    traceback.print_exc()
