"""
Router Agent - Analyzes user prompt and extracts intent
Uses Google Gemini via Google AI SDK (with API key)
"""

import json
import os
from typing import Dict, Any
import google.generativeai as genai

# Get API key from environment
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY", "")

ROUTER_SYSTEM_PROMPT = """You are an expert UI/UX analyst for BuildingWithHushh, a genetic AI code generator.
Your job is to analyze user prompts and extract structured intent for web application generation.

Analyze the prompt and extract:
1. **app_type**: landing_page | dashboard | portfolio | e-commerce | blog | saas | mobile_app | other
2. **complexity**: simple (1-3 pages) | medium (4-8 pages) | complex (9+ pages)
3. **features**: List of specific features mentioned or implied
4. **style_hints**: Visual style preferences (modern, minimal, colorful, professional, playful, etc.)
5. **target_audience**: Who is this app for?
6. **key_components**: Main UI components needed (navbar, hero, cards, forms, tables, charts, etc.)
7. **interactions**: Special interactions (animations, modals, drag-drop, real-time, etc.)
8. **data_requirements**: What kind of data/state management is needed

Return ONLY valid JSON with these fields. No explanations."""


class RouterAgent:
    """
    Router Agent analyzes user prompts and extracts structured intent.
    First step in the genetic workflow.
    """
    
    def __init__(self, model: str = "gemini-2.0-flash"):
        """
        Initialize Router with Gemini model via Google AI SDK.
        
        Args:
            model: Gemini model ID (e.g., gemini-1.5-flash, gemini-1.5-pro)
        """
        # Configure the API key
        if GOOGLE_AI_API_KEY:
            genai.configure(api_key=GOOGLE_AI_API_KEY)
        else:
            raise RuntimeError("GOOGLE_AI_API_KEY environment variable is not set")
        
        # Initialize the model
        self.model = genai.GenerativeModel(
            model_name=model,
            generation_config=genai.GenerationConfig(
                temperature=0.3,  # Low temp for structured extraction
                max_output_tokens=2000,
            ),
            system_instruction=ROUTER_SYSTEM_PROMPT
        )
        self.model_name = model
    
    async def analyze(self, prompt: str, tech_stack: str = "react-tailwind") -> Dict[str, Any]:
        """
        Analyze user prompt and extract structured intent.
        
        Args:
            prompt: User's natural language description
            tech_stack: Target technology stack
            
        Returns:
            Structured intent dictionary
        """
        user_message = f"""Analyze this prompt for a {tech_stack} application:

"{prompt}"

Extract the intent and return JSON only."""
        
        try:
            # Use generate_content_async for async operation
            response = await self.model.generate_content_async(user_message)
            content = response.text.strip()
            
            # Parse JSON from response
            if content.startswith("```json"):
                content = content[7:]
            if content.startswith("```"):
                content = content[3:]
            if content.endswith("```"):
                content = content[:-3]
            
            intent = json.loads(content.strip())
            
            # Add metadata
            intent["original_prompt"] = prompt
            intent["tech_stack"] = tech_stack
            intent["routing_complete"] = True
            
            return intent
            
        except json.JSONDecodeError as e:
            # Return basic intent on parse failure
            return {
                "app_type": "landing_page",
                "complexity": "simple",
                "features": ["basic layout"],
                "style_hints": ["modern"],
                "target_audience": "general",
                "key_components": ["navbar", "hero", "footer"],
                "interactions": [],
                "data_requirements": "minimal",
                "original_prompt": prompt,
                "tech_stack": tech_stack,
                "routing_complete": True,
                "parse_error": str(e)
            }
        except Exception as e:
            raise RuntimeError(f"Router analysis failed: {str(e)}")
    
    def validate_intent(self, intent: Dict[str, Any]) -> bool:
        """Validate that intent has required fields"""
        required = ["app_type", "complexity", "key_components"]
        return all(field in intent for field in required)
