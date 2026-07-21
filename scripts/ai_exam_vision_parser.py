#!/usr/bin/env python3
"""
AI Multimodal Vision Exam Processing Module
-------------------------------------------
Uses Gemini / OpenAI Vision models to automatically extract diagram bounding boxes,
clean mathematical formatting, option text, and answer rationale from exam PDF pages.
"""

import os
import sys
import json
from pathlib import Path
from typing import List, Dict, Any, Optional

try:
    import google.generativeai as genai
    HAS_GEMINI = True
except ImportError:
    HAS_GEMINI = False

try:
    import openai
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False


def parse_exam_page_with_ai(
    image_path: str,
    api_key: Optional[str] = None,
    provider: str = "gemini"
) -> Dict[str, Any]:
    """
    Calls multimodal vision model to parse visual diagrams, questions, options, 
    and answer keys from an exam page image.
    """
    key = api_key or os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY")
    if not key:
        print("[!] No AI API Key found (GEMINI_API_KEY / OPENAI_API_KEY). Skipping LLM enhancement.")
        return {}

    prompt = """
    You are an expert IT Exam Digitization Assistant for PhilNITS / FE / IP examinations.
    Analyze this exam page image and extract structured data for all questions visible.

    Return JSON array of questions with schema:
    [
      {
        "questionNumber": 1,
        "topic": "Technology & Fundamental Theory",
        "difficulty": "Medium",
        "questionHtml": "<p>Exact question text with code/math</p>",
        "hasDiagram": true,
        "diagramType": "flowchart",
        "options": [
          {"id": "A", "text": "Option A"},
          {"id": "B", "text": "Option B"},
          {"id": "C", "text": "Option C"},
          {"id": "D", "text": "Option D"}
        ],
        "explanation": "Rationale for the question solution"
      }
    ]
    """

    if provider == "gemini" and HAS_GEMINI:
        try:
            genai.configure(api_key=key)
            model = genai.GenerativeModel("gemini-1.5-pro")
            img = genai.upload_file(image_path)
            response = model.generate_content([img, prompt])
            return json.loads(response.text)
        except Exception as e:
            print(f"[!] Gemini processing error: {e}")
            return {}

    return {}


if __name__ == "__main__":
    print("AI Vision Exam Parsing Module initialized.")
