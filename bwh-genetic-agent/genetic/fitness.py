"""
Fitness Evaluator - Evaluates code quality using Gemini
Scores variants based on visual quality and prompt adherence
Uses Google AI SDK (with API key) instead of Vertex AI
"""

import asyncio
import json
import os
from typing import Dict, Any, List, Optional
import google.generativeai as genai

# Get API key from environment
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY", "")


class FitnessEvaluator:
    """
    Fitness Evaluator uses Gemini to score generated UIs.
    Provides multi-dimensional fitness scores for genetic selection.
    """
    
    def __init__(self, model: str = "gemini-2.0-flash"):
        """
        Initialize evaluator with Gemini model via Google AI SDK.
        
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
                temperature=0.3,
                max_output_tokens=2000,
            )
        )
        self.model_name = model
        
        # Default fitness criteria weights
        self.default_criteria = {
            "visual_quality": 0.25,
            "prompt_adherence": 0.30,
            "code_quality": 0.20,
            "responsiveness": 0.15,
            "accessibility": 0.10
        }
    
    async def evaluate_population(
        self,
        population: List[Dict[str, Any]],
        original_prompt: str,
        criteria: Optional[Dict[str, float]] = None
    ) -> Dict[str, float]:
        """
        Evaluate fitness for all variants in population.
        
        Args:
            population: List of code variants
            original_prompt: User's original request
            criteria: Custom fitness criteria weights
            
        Returns:
            Dictionary mapping variant ID to fitness score
        """
        criteria = criteria or self.default_criteria
        
        # Evaluate variants in parallel
        tasks = []
        for variant in population:
            tasks.append(
                self._evaluate_variant(
                    variant=variant,
                    original_prompt=original_prompt,
                    criteria=criteria
                )
            )
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        # Build fitness scores dictionary
        fitness_scores = {}
        for variant, result in zip(population, results):
            variant_id = variant.get("id", "unknown")
            
            if isinstance(result, Exception):
                print(f"  ⚠️ Evaluation failed for {variant_id}: {str(result)}")
                fitness_scores[variant_id] = 0.5  # Default neutral score
            else:
                fitness_scores[variant_id] = result
        
        return fitness_scores
    
    async def _evaluate_variant(
        self,
        variant: Dict[str, Any],
        original_prompt: str,
        criteria: Dict[str, float]
    ) -> float:
        """
        Evaluate a single variant.
        
        Args:
            variant: Code variant with files
            original_prompt: User's request
            criteria: Fitness criteria weights
            
        Returns:
            Fitness score (0-1)
        """
        variant_id = variant.get("id", "unknown")[:8]
        
        # If we have a screenshot, use vision evaluation
        if variant.get("screenshot_base64"):
            return await self._vision_evaluate(
                screenshot_base64=variant["screenshot_base64"],
                original_prompt=original_prompt,
                criteria=criteria
            )
        
        # Otherwise, fall back to code analysis
        return await self._code_evaluate(
            files=variant.get("files", {}),
            original_prompt=original_prompt,
            criteria=criteria
        )
    
    async def _vision_evaluate(
        self,
        screenshot_base64: str,
        original_prompt: str,
        criteria: Dict[str, float]
    ) -> float:
        """
        Evaluate using Gemini Vision on screenshot.
        
        Args:
            screenshot_base64: Base64 encoded screenshot
            original_prompt: User's request
            criteria: Fitness criteria weights
            
        Returns:
            Fitness score (0-1)
        """
        prompt = f"""You are a UI quality evaluator. 
Score the UI screenshot on each criterion from 0-100.
Return JSON only with scores for each criterion.

Evaluate this UI for the request: "{original_prompt}"

Score each criterion (0-100):
- visual_quality: Overall visual polish and appeal
- prompt_adherence: How well it matches the request
- code_quality: Implied from visible structure
- responsiveness: Mobile-friendly design signals
- accessibility: Contrast, text size, clarity

Return JSON only: {{"visual_quality": X, "prompt_adherence": X, ...}}"""
        
        try:
            # Create image part for vision
            import base64
            image_data = base64.b64decode(screenshot_base64)
            
            response = await self.model.generate_content_async([
                prompt,
                {"mime_type": "image/png", "data": screenshot_base64}
            ])
            content = response.text.strip()
            
            # Parse JSON
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            
            scores = json.loads(content.strip())
            
            # Calculate weighted fitness
            weighted_sum = 0.0
            total_weight = 0.0
            
            for criterion, weight in criteria.items():
                score = scores.get(criterion, 50)  # Default to 50 if missing
                weighted_sum += (score / 100) * weight
                total_weight += weight
            
            return weighted_sum / total_weight if total_weight > 0 else 0.5
            
        except Exception as e:
            print(f"  ⚠️ Vision evaluation failed: {str(e)}")
            return 0.5
    
    async def _code_evaluate(
        self,
        files: Dict[str, str],
        original_prompt: str,
        criteria: Dict[str, float]
    ) -> float:
        """
        Evaluate based on code analysis (when no screenshot available).
        
        Args:
            files: Generated code files
            original_prompt: User's request
            criteria: Fitness criteria weights
            
        Returns:
            Fitness score (0-1)
        """
        # Analyze key files
        app_jsx = files.get("src/App.jsx", "")
        
        if not app_jsx:
            return 0.3  # Very low score if no main file
        
        prompt = f"""You are a code quality evaluator.
Analyze the React code and estimate UI quality scores.
Return JSON only with scores (0-100) for each criterion.

Evaluate this code for: "{original_prompt}"

```jsx
{app_jsx[:4000]}
```

Score each criterion (0-100):
- visual_quality: Tailwind usage, layout structure
- prompt_adherence: Does it implement the request?
- code_quality: React patterns, cleanliness
- responsiveness: Responsive classes present?
- accessibility: ARIA, semantic HTML

Return JSON only."""
        
        try:
            response = await self.model.generate_content_async(prompt)
            content = response.text.strip()
            
            if content.startswith("```json"):
                content = content[7:]
            if content.endswith("```"):
                content = content[:-3]
            
            scores = json.loads(content.strip())
            
            weighted_sum = 0.0
            total_weight = 0.0
            
            for criterion, weight in criteria.items():
                score = scores.get(criterion, 50)
                weighted_sum += (score / 100) * weight
                total_weight += weight
            
            return weighted_sum / total_weight if total_weight > 0 else 0.5
            
        except Exception as e:
            print(f"  ⚠️ Code evaluation failed: {str(e)}")
            return 0.5
    
    def quick_heuristic_score(self, files: Dict[str, str]) -> float:
        """
        Quick heuristic scoring without LLM (for speed).
        
        Args:
            files: Generated code files
            
        Returns:
            Heuristic fitness score (0-1)
        """
        score = 0.5  # Start neutral
        
        app_jsx = files.get("src/App.jsx", "")
        
        if not app_jsx:
            return 0.2
        
        # Positive signals
        if "className=" in app_jsx:
            score += 0.1  # Using Tailwind
        if "flex" in app_jsx or "grid" in app_jsx:
            score += 0.05  # Flexbox/Grid layout
        if "md:" in app_jsx or "lg:" in app_jsx:
            score += 0.1  # Responsive classes
        if "aria-" in app_jsx:
            score += 0.05  # Accessibility
        if len(files) > 5:
            score += 0.05  # Good file structure
        
        # Negative signals
        if "TODO" in app_jsx or "FIXME" in app_jsx:
            score -= 0.1
        if "style={{" in app_jsx:
            score -= 0.05  # Inline styles
        if app_jsx.count("import") < 2:
            score -= 0.05  # Too few imports
        
        return max(0.1, min(0.95, score))  # Clamp to reasonable range
