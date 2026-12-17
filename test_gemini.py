
from google import genai
from app.config import settings

def test_gemini_connection():
    try:
        client = genai.Client(
            api_key= settings.gemini_api_key
        )

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents="Explain what a document intelligence system does in two sentences."
        )

        print("Gemini API connection successful!")
        print("\nGemini response:")
        print(response.text)

    except Exception as error:
        print("Gemini API test failed:", error)


if __name__ == "__main__":
    test_gemini_connection()
