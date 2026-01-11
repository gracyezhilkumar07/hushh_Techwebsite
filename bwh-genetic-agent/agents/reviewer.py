"""
Reviewer Agent - Uses Gemini Vision to evaluate generated UI
Uses Gemini via Google AI SDK for visual quality assessment
"""

import os
import json
import base64
from typing import Dict, Any, List, Optional
import google.generativeai as genai

# Configure API key
genai.configure(api_key=os.getenv("GOOGLE_AI_API_KEY"))

REVIEWER_SYSTEM_PROMPT = """You are an expert UI/UX reviewer for BuildingWithHushh.
Your job is to evaluate the visual quality and functionality of generated web applications.

Given a screenshot of a generated UI, evaluate it on these criteria:

1. **visual_quality** (0-100): Overall visual appeal, polish, consistency
2. **prompt_adherence** (0-100): How well it matches the original request
3. **layout_quality** (0-100): Spacing, alignment, hierarchy
4. **color_harmony** (0-100): Color choices, contrast, brand alignment
5. **typography** (0-100): Font choices, readability, hierarchy
6. **responsiveness** (0-100): Mobile-friendly design signals
7. **accessibility** (0-100): Contrast, text size, interactive elements
8. **completeness** (0-100): All requested features visible

Also identify:
- **issues**: List of visual problems or bugs
- **improvements**: Suggested improvements
- **standout_features**: What works particularly well

Return ONLY valid JSON with scores and observations."""


class ReviewerAgent:
    """
    Reviewer Agent uses Gemini Vision to evaluate generated UIs.
    Takes screenshots and returns quality scores for genetic selection.
    """
    
    def __init__(self, model: str = "gemini-1.5-flash"):
        """
        Initialize Reviewer with Gemini Vision model via Google AI SDK.
        
        Args:
            model: Gemini model ID
        """
        self.model = genai.GenerativeModel(
            model_name=model,
            generation_config={
                "temperature": 0.3,
                "max_output_tokens": 2000,
            },
            system_instruction=REVIEWER_SYSTEM_PROMPT
        )
        self.system_prompt = REVIEWER_SYSTEM_PROMPT
    
    async def review_screenshot(
        self,
        screenshot_base64: str,
        original_prompt: str,
        architecture: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        """
        Review a screenshot using Gemini Vision.
        
        Args:
            screenshot_base64: Base64 encoded screenshot image
            original_prompt: User's original request
            architecture: Architecture plan for context
            
        Returns:
            Review results with scores and observations
        """
        # Build context about what to evaluate
        context = f"""**Original User Request:**
"{original_prompt}"
"""
        if architecture:
            context += f"""
**Expected Features:**
{json.dumps(architecture.get('intent', {}).get('features', []), indent=2)}

**Key Components:**
{json.dumps(architecture.get('intent', {}).get('key_components', []), indent=2)}
"""
        
        prompt = f"""Review this generated UI screenshot.

{context}

Evaluate the UI quality and return JSON with scores (0-100) for each criterion:
visual_quality, prompt_adherence, layout_quality, color_harmony, typography, 
responsiveness, accessibility, completeness

Also include: issues (list), improvements (list), standout_features (list)"""
        
        try:
            # Decode base64 image
            image_bytes = base64.b64decode(screenshot_base64)
            
            # Create image part for Gemini
            image_part = {
                "mime_type": "image/png",
                "data": image_bytes
            }
            
            response = await self.model.generate_content_async([prompt, image_part])
            content = response.text.strip()
            
            # Parse JSON from response
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            
            review = json.loads(content.strip())
            
            # Calculate overall fitness score
            scores = [
                review.get("visual_quality", 0),
                review.get("prompt_adherence", 0),
                review.get("layout_quality", 0),
                review.get("color_harmony", 0),
                review.get("typography", 0),
                review.get("responsiveness", 0),
                review.get("accessibility", 0),
                review.get("completeness", 0)
            ]
            
            review["overall_score"] = sum(scores) / len(scores)
            review["fitness"] = review["overall_score"] / 100  # 0-1 scale
            review["review_complete"] = True
            
            return review
            
        except json.JSONDecodeError as e:
            # Return neutral scores on parse failure
            return {
                "visual_quality": 50,
                "prompt_adherence": 50,
                "layout_quality": 50,
                "color_harmony": 50,
                "typography": 50,
                "responsiveness": 50,
                "accessibility": 50,
                "completeness": 50,
                "overall_score": 50,
                "fitness": 0.5,
                "issues": ["Could not parse review"],
                "improvements": [],
                "standout_features": [],
                "parse_error": str(e),
                "review_complete": True
            }
        except Exception as e:
            raise RuntimeError(f"Visual review failed: {str(e)}")
    
    async def review_without_screenshot(
        self,
        files: Dict[str, str],
        original_prompt: str
    ) -> Dict[str, Any]:
        """
        Review code quality when screenshot is not available.
        Falls back to code analysis.
        
        Args:
            files: Dictionary of generated files
            original_prompt: User's original request
            
        Returns:
            Review results based on code analysis
        """
        # Analyze key files for quality signals
        app_jsx = files.get("src/App.jsx", "")
        index_css = files.get("src/index.css", "")
        
        prompt = f"""You are a code reviewer. Analyze the React code and estimate 
its visual quality based on code patterns. Return JSON scores (0-100).

Review this generated code:

**Original Request:** "{original_prompt}"

**App.jsx:**
```jsx
{app_jsx[:4000]}
```

**index.css:**
```css
{index_css[:1000]}
```

Return JSON with estimated scores for:
visual_quality, prompt_adherence, layout_quality, color_harmony, typography,
responsiveness, accessibility, completeness, issues, improvements"""
        
        try:
            response = await self.model.generate_content_async(prompt)
            content = response.text.strip()
            
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            
            review = json.loads(content.strip())
            
            scores = [
                review.get("visual_quality", 0),
                review.get("prompt_adherence", 0),
                review.get("layout_quality", 0),
                review.get("color_harmony", 0),
                review.get("typography", 0),
                review.get("responsiveness", 0),
                review.get("accessibility", 0),
                review.get("completeness", 0)
            ]
            
            review["overall_score"] = sum(scores) / len(scores)
            review["fitness"] = review["overall_score"] / 100
            review["review_type"] = "code_analysis"
            review["review_complete"] = True
            
            return review
            
        except Exception as e:
            return {
                "visual_quality": 50,
                "prompt_adherence": 50,
                "layout_quality": 50,
                "color_harmony": 50,
                "typography": 50,
                "responsiveness": 50,
                "accessibility": 50,
                "completeness": 50,
                "overall_score": 50,
                "fitness": 0.5,
                "issues": [str(e)],
                "review_type": "fallback",
                "review_complete": True
            }
    
    async def compare_variants(
        self,
        variants: List[Dict[str, Any]],
        original_prompt: str
    ) -> List[Dict[str, Any]]:
        """
        Compare multiple variants and rank them.
        
        Args:
            variants: List of variants with screenshots
            original_prompt: User's original request
            
        Returns:
            Variants sorted by fitness with rankings
        """
        # Review each variant
        for variant in variants:
            if variant.get("screenshot_base64"):
                review = await self.review_screenshot(
                    screenshot_base64=variant["screenshot_base64"],
                    original_prompt=original_prompt,
                    architecture=variant.get("architecture")
                )
            else:
                review = await self.review_without_screenshot(
                    files=variant.get("files", {}),
                    original_prompt=original_prompt
                )
            
            variant["review"] = review
            variant["fitness"] = review.get("fitness", 0.5)
        
        # Sort by fitness descending
        sorted_variants = sorted(variants, key=lambda v: v.get("fitness", 0), reverse=True)
        
        # Add rankings
        for i, variant in enumerate(sorted_variants):
            variant["rank"] = i + 1
        
        return sorted_variants
    
    def calculate_weighted_fitness(
        self,
        review: Dict[str, Any],
        weights: Optional[Dict[str, float]] = None
    ) -> float:
        """
        Calculate fitness with custom weights.
        
        Args:
            review: Review scores
            weights: Custom weights for each criterion
            
        Returns:
            Weighted fitness score (0-1)
        """
        default_weights = {
            "visual_quality": 0.20,
            "prompt_adherence": 0.25,
            "layout_quality": 0.15,
            "color_harmony": 0.10,
            "typography": 0.10,
            "responsiveness": 0.10,
            "accessibility": 0.05,
            "completeness": 0.05
        }
        
        weights = weights or default_weights
        
        weighted_sum = sum(
            review.get(criterion, 0) * weight
            for criterion, weight in weights.items()
        )
        
        return weighted_sum / 100  # Normalize to 0-1
