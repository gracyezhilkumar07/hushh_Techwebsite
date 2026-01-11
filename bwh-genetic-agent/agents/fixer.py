"""
Fixer Agent - Fixes errors in generated code
Uses Google Gemini via Google AI SDK for error correction
"""

import json
import os
import re
from typing import Dict, Any, List, Optional
import google.generativeai as genai

# Get API key from environment
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY", "")

FIXER_SYSTEM_PROMPT = """You are an expert code debugger for BuildingWithHushh.
Your job is to fix errors in generated React/TypeScript code.

When fixing code:
1. Analyze the error messages carefully
2. Identify the root cause
3. Make minimal, targeted fixes
4. Preserve the original intent and styling
5. Ensure the fix doesn't introduce new issues
6. Add error boundaries where appropriate

Return ONLY the fixed code. No explanations or markdown."""


class FixerAgent:
    """
    Fixer Agent repairs broken code based on error messages.
    Used after sandbox execution to fix runtime/build errors.
    """
    
    def __init__(self, model: str = "gemini-1.5-flash"):
        """
        Initialize Fixer with Gemini model via Google AI SDK.
        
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
                temperature=0.1,  # Very low temp for precise fixes
                max_output_tokens=8000,
            ),
            system_instruction=FIXER_SYSTEM_PROMPT
        )
        self.model_name = model
    
    async def fix(
        self,
        variant: Dict[str, Any],
        errors: List[str]
    ) -> Dict[str, Any]:
        """
        Fix errors in a variant's files.
        
        Args:
            variant: Variant with files and errors
            errors: List of error messages from execution
            
        Returns:
            Fixed variant with corrected files
        """
        files = variant.get("files", {})
        fixed_files = {}
        
        # Categorize errors by file
        error_by_file = self._categorize_errors(errors)
        
        for file_path, content in files.items():
            file_errors = error_by_file.get(file_path, [])
            
            if file_errors:
                # Fix this file
                fixed_content = await self._fix_file(
                    file_path=file_path,
                    content=content,
                    errors=file_errors,
                    all_files=files
                )
                fixed_files[file_path] = fixed_content
            else:
                # Keep original
                fixed_files[file_path] = content
        
        # Check if there are general errors not tied to specific files
        general_errors = error_by_file.get("_general", [])
        if general_errors:
            # Try to fix in App.jsx or main.jsx
            for main_file in ["src/App.jsx", "src/main.jsx"]:
                if main_file in fixed_files:
                    fixed_files[main_file] = await self._fix_file(
                        file_path=main_file,
                        content=fixed_files[main_file],
                        errors=general_errors,
                        all_files=fixed_files
                    )
                    break
        
        # Update variant with fixed files
        fixed_variant = variant.copy()
        fixed_variant["files"] = fixed_files
        fixed_variant["fix_applied"] = True
        fixed_variant["original_errors"] = errors
        
        return fixed_variant
    
    async def _fix_file(
        self,
        file_path: str,
        content: str,
        errors: List[str],
        all_files: Dict[str, str]
    ) -> str:
        """
        Fix a single file based on errors.
        
        Args:
            file_path: Path of file to fix
            content: Current file content
            errors: Errors related to this file
            all_files: All files for context
            
        Returns:
            Fixed file content
        """
        # Build context from related files
        context_files = self._get_related_files(file_path, all_files)
        context_str = ""
        if context_files:
            context_str = "\n**Related files for context:**\n"
            for path, file_content in context_files.items():
                truncated = file_content[:1500] if len(file_content) > 1500 else file_content
                context_str += f"\n--- {path} ---\n{truncated}\n"
        
        user_message = f"""Fix the errors in this file: **{file_path}**

**Errors to fix:**
{chr(10).join(f"- {e}" for e in errors)}

**Current Code:**
```
{content}
```
{context_str}

Fix the code and return ONLY the fixed file content.
Do not include markdown code blocks in your response."""
        
        try:
            # Use generate_content_async for async operation
            response = await self.model.generate_content_async(user_message)
            fixed = response.text.strip()
            
            # Clean up any markdown
            if fixed.startswith("```"):
                lines = fixed.split("\n")
                fixed = "\n".join(lines[1:])
            if fixed.endswith("```"):
                fixed = fixed[:-3].strip()
            
            return fixed
            
        except Exception as e:
            # Return original on failure
            return content + f"\n\n// Fix attempt failed: {str(e)}"
    
    def _categorize_errors(self, errors: List[str]) -> Dict[str, List[str]]:
        """
        Categorize errors by the file they relate to.
        
        Args:
            errors: List of error messages
            
        Returns:
            Dictionary mapping file paths to their errors
        """
        categorized = {"_general": []}
        
        for error in errors:
            # Try to extract file path from error
            file_found = False
            
            # Common patterns: "in src/App.jsx", "at src/components/...", etc.
            patterns = [
                r'(?:in|at|from)\s+([^\s:]+\.[jt]sx?)',
                r'([^\s:]+\.[jt]sx?):\d+',
                r'([^\s:]+\.[jt]sx?)\s+\(',
            ]
            
            for pattern in patterns:
                match = re.search(pattern, error)
                if match:
                    file_path = match.group(1)
                    # Normalize path
                    if not file_path.startswith("src/"):
                        file_path = "src/" + file_path
                    
                    if file_path not in categorized:
                        categorized[file_path] = []
                    categorized[file_path].append(error)
                    file_found = True
                    break
            
            if not file_found:
                categorized["_general"].append(error)
        
        return categorized
    
    def _get_related_files(
        self, 
        file_path: str, 
        all_files: Dict[str, str]
    ) -> Dict[str, str]:
        """Get files related to the one being fixed"""
        related = {}
        
        # Always include package.json
        if "package.json" in all_files:
            related["package.json"] = all_files["package.json"]
        
        # Include App.jsx for components
        if "components/" in file_path and "src/App.jsx" in all_files:
            related["src/App.jsx"] = all_files["src/App.jsx"]
        
        # Include main.jsx for App.jsx
        if file_path == "src/App.jsx" and "src/main.jsx" in all_files:
            related["src/main.jsx"] = all_files["src/main.jsx"]
        
        return related
    
    async def quick_fix(
        self,
        file_path: str,
        content: str,
        error: str
    ) -> str:
        """
        Quick fix for a single error in a single file.
        
        Args:
            file_path: Path of file
            content: File content
            error: Single error message
            
        Returns:
            Fixed content
        """
        return await self._fix_file(
            file_path=file_path,
            content=content,
            errors=[error],
            all_files={}
        )
    
    async def validate_fix(
        self,
        original_content: str,
        fixed_content: str,
        file_path: str
    ) -> Dict[str, Any]:
        """
        Validate that a fix is safe and complete.
        
        Args:
            original_content: Original file content
            fixed_content: Fixed file content
            file_path: Path of the file
            
        Returns:
            Validation result
        """
        # Basic validation
        validation = {
            "is_valid": True,
            "issues": [],
            "changes_summary": []
        }
        
        # Check if fix is empty
        if not fixed_content.strip():
            validation["is_valid"] = False
            validation["issues"].append("Fixed content is empty")
            return validation
        
        # Check for common issues
        if "// Fix attempt failed" in fixed_content:
            validation["is_valid"] = False
            validation["issues"].append("Fix attempt failed")
            return validation
        
        # Check for major content loss
        original_lines = len(original_content.split("\n"))
        fixed_lines = len(fixed_content.split("\n"))
        
        if fixed_lines < original_lines * 0.5:
            validation["issues"].append("Significant content reduction detected")
        
        # Summarize changes
        if original_lines != fixed_lines:
            diff = fixed_lines - original_lines
            validation["changes_summary"].append(
                f"Line count changed by {diff:+d}"
            )
        
        return validation
