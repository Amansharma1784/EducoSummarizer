

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import json
from google.genai import Client
import base64

from dotenv import load_dotenv
import os

load_dotenv()  # loads the .env file

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

from openai import OpenAI

client1 = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

client = Client(api_key=GOOGLE_API_KEY)


from django.shortcuts import render



from django.template.loader import render_to_string
from django.http import JsonResponse

def get_abc_content(request):
    html = render_to_string('index.html')
    return JsonResponse({"content": html})






def home(request):
    return render(request,'index.html')

def page2(request):
    return render(request,'page2.html')

@csrf_exempt
def summarize_article(request):
    # print("RAW BODY:", request.body)
    # print("CONTENT-TYPE:", request.headers.get("Content-Type"))
    # ALLOW ONLY POST
    if request.method != "POST":
        return JsonResponse({"error": "Invalid method"}, status=405)
  
    try:
        data = json.loads(request.body)
        text_content = data.get("text", "")
        print(text_content)
        if not text_content.strip():
            return JsonResponse({"error": "Empty article"}, status=400)

        # GEMINI SUMMARY
        prompt = f"""
        You are a multilingual AI.

        TASKS:
        1. Detect the language of the following article.
        2. Summarize using short bullet points.
        3. Keep mathematical formulas formatted.
        4. SUMMARIZE in SAME language.
        5. Create a spoken-friendly version for TTS.

        ARTICLE:
        {text_content}
        """
        # print("GOOGLE_API_KEY =", GOOGLE_API_KEY)
        # print("CLIENT =", client)
        ai_response = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt)

        summary = ai_response.text
        # print("data has been sent successfully")
        # print("-----------",summary)
        # print('========================')
        # print(summary)
        # AUDIO GENERATION
        audio_resp = client1.audio.speech.create(
            model="gpt-4o-mini-tts",
            voice="alloy",
            input=summary
        )
         # <-- This contains actual audio bytes
        audio_bytes = audio_resp.read()
        # with open("output.wav", "wb") as f:
        #    f.write(audio_bytes)

        # print("Audio length:", len(audio_bytes))
        # print('************',audio_resp)
        audio_base64 = base64.b64encode(audio_bytes).decode("utf-8")
        audio_url = "data:audio/wav;base64," + audio_base64

        return JsonResponse({
            "status": "success",
            "summary": summary,
            "audio": audio_url
        })

    except Exception as e:
        return JsonResponse({"status": "error", "message": str(e)}, status=400)
