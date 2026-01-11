"""
Architect Agent - Designs application structure and file layout
Uses Google Gemini via Google AI SDK (with API key)
"""

import json
import os
from typing import Dict, Any, List
import google.generativeai as genai

# Get API key from environment
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY", "")

ARCHITECT_SYSTEM_PROMPT = """You are an expert software architect for BuildingWithHushh.
Your job is to design the complete file structure and architecture for web applications.

Given the user's intent and requirements, create a detailed architecture plan:

1. **files**: List of all files to generate with their purposes
2. **dependencies**: npm packages needed
3. **component_tree**: Hierarchical component structure
4. **state_management**: How state will be managed (local, context, etc.)
5. **routing**: Page routes and navigation structure
6. **styling_strategy**: How styling will be organized
7. **folder_structure**: Directory organization
8. **design_tokens**: Colors, typography, spacing to use
9. **responsive_breakpoints**: Mobile/tablet/desktop breakpoints

For React + Tailwind apps, always include:
- package.json, vite.config.js, index.html
- src/main.jsx, src/App.jsx
- src/components/ directory
- src/index.css with Tailwind imports

Return ONLY valid JSON. No explanations."""

# Tech stack templates
TECH_STACK_TEMPLATES = {
    "react-tailwind": {
        "base_files": [
            {"path": "package.json", "type": "config"},
            {"path": "vite.config.js", "type": "config"},
            {"path": "tailwind.config.js", "type": "config"},
            {"path": "postcss.config.js", "type": "config"},
            {"path": "index.html", "type": "entry"},
            {"path": "src/main.jsx", "type": "entry"},
            {"path": "src/App.jsx", "type": "component"},
            {"path": "src/index.css", "type": "styles"},
        ],
        "dependencies": {
            "react": "^18.2.0",
            "react-dom": "^18.2.0",
            "tailwindcss": "^3.4.0",
            "autoprefixer": "^10.4.0",
            "postcss": "^8.4.0",
            # 🆕 MANDATORY UI DEPENDENCIES for World-Class UI
            "framer-motion": "^11.0.0",  # Required for animations
            "lucide-react": "^0.300.0",  # Required for icons
            "clsx": "^2.1.0",            # Required for conditional classes
        },
        "dev_dependencies": {
            "@vitejs/plugin-react": "^4.2.0",
            "vite": "^5.0.0"
        },
        # 🆕 MANDATORY DESIGN PATTERNS
        "mandatory_patterns": {
            "glassmorphism": True,          # backdrop-blur, bg-black/40
            "framer_animations": True,       # motion components
            "lucide_icons": True,           # Icon components
            "gradient_text": True,          # bg-gradient-to + bg-clip-text
            "modern_radius": "rounded-2xl", # No rounded-md
            "dark_background": True,        # bg-slate-950 or bg-black
        }
    },
    "nextjs-tailwind": {
        "base_files": [
            {"path": "package.json", "type": "config"},
            {"path": "next.config.js", "type": "config"},
            {"path": "tailwind.config.js", "type": "config"},
            {"path": "postcss.config.js", "type": "config"},
            {"path": "app/layout.jsx", "type": "layout"},
            {"path": "app/page.jsx", "type": "page"},
            {"path": "app/globals.css", "type": "styles"},
        ],
        "dependencies": {
            "next": "^14.0.0",
            "react": "^18.2.0",
            "react-dom": "^18.2.0",
            "tailwindcss": "^3.4.0"
        }
    }
}


class ArchitectAgent:
    """
    Architect Agent designs the complete application structure.
    Takes intent from Router and creates detailed file/component plan.
    """
    
    def __init__(self, model: str = "gemini-1.5-flash"):
        """
        Initialize Architect with Gemini model via Google AI SDK.
        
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
                temperature=0.4,
                max_output_tokens=4000,
            ),
            system_instruction=ARCHITECT_SYSTEM_PROMPT
        )
        self.model_name = model
    
    async def design(
        self, 
        prompt: str, 
        intent: Dict[str, Any],
        tech_stack: str = "react-tailwind"
    ) -> Dict[str, Any]:
        """
        Design the complete application architecture.
        
        Args:
            prompt: Original user prompt
            intent: Structured intent from Router
            tech_stack: Target technology stack
            
        Returns:
            Complete architecture plan
        """
        # Get base template for tech stack
        template = TECH_STACK_TEMPLATES.get(tech_stack, TECH_STACK_TEMPLATES["react-tailwind"])
        
        user_message = f"""Design the architecture for this application:

**Original Prompt:** "{prompt}"

**Analyzed Intent:**
{json.dumps(intent, indent=2)}

**Tech Stack:** {tech_stack}

**Base Template Files (always include these):**
{json.dumps(template['base_files'], indent=2)}

Create a complete architecture plan. Include all files needed beyond the base template.
Focus on creating a production-ready, well-organized structure.

Return JSON with: files, dependencies, component_tree, state_management, routing, styling_strategy, folder_structure, design_tokens, responsive_breakpoints"""
        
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
            
            architecture = json.loads(content.strip())
            
            # Merge with base template
            architecture = self._merge_with_template(architecture, template, tech_stack)
            
            # Add metadata
            architecture["tech_stack"] = tech_stack
            architecture["original_prompt"] = prompt
            architecture["intent"] = intent
            
            return architecture
            
        except json.JSONDecodeError as e:
            # Return minimal architecture on parse failure
            return self._create_fallback_architecture(prompt, intent, tech_stack, template)
        except Exception as e:
            raise RuntimeError(f"Architecture design failed: {str(e)}")
    
    def _merge_with_template(
        self, 
        architecture: Dict[str, Any], 
        template: Dict[str, Any],
        tech_stack: str
    ) -> Dict[str, Any]:
        """Merge generated architecture with base template"""
        # Normalize files to be a list of dicts with "path" key
        files = architecture.get("files", [])
        if not isinstance(files, list):
            files = []
        
        # Handle case where LLM returns files as list of strings instead of dicts
        normalized_files = []
        for f in files:
            if isinstance(f, str):
                # Convert string path to dict format
                normalized_files.append({"path": f, "type": "unknown"})
            elif isinstance(f, dict) and "path" in f:
                normalized_files.append(f)
            # Skip invalid entries
        
        architecture["files"] = normalized_files
        
        # Ensure base files are included
        existing_paths = {f.get("path") for f in normalized_files if isinstance(f, dict)}
        for base_file in template["base_files"]:
            if base_file["path"] not in existing_paths:
                architecture["files"].insert(0, base_file)
        
        # Merge dependencies - handle case where LLM returns list instead of dict
        arch_deps = architecture.get("dependencies", {})
        if isinstance(arch_deps, list):
            # Convert list to dict (assume each item is a package name with latest version)
            arch_deps = {dep: "latest" for dep in arch_deps if isinstance(dep, str)}
        elif not isinstance(arch_deps, dict):
            arch_deps = {}
        
        for dep, version in template.get("dependencies", {}).items():
            if dep not in arch_deps:
                arch_deps[dep] = version
        architecture["dependencies"] = arch_deps
        
        # Add dev dependencies
        architecture["dev_dependencies"] = template.get("dev_dependencies", {})
        
        return architecture
    
    def _create_fallback_architecture(
        self,
        prompt: str,
        intent: Dict[str, Any],
        tech_stack: str,
        template: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Create a basic fallback architecture if LLM fails"""
        components = intent.get("key_components", ["Header", "Main", "Footer"])
        
        files = list(template["base_files"])
        
        # Add component files based on intent
        for component in components:
            comp_name = component.title().replace(" ", "")
            files.append({
                "path": f"src/components/{comp_name}.jsx",
                "type": "component",
                "purpose": f"{component} component"
            })
        
        return {
            "files": files,
            "dependencies": template.get("dependencies", {}),
            "dev_dependencies": template.get("dev_dependencies", {}),
            "component_tree": {
                "App": components
            },
            "state_management": "local",
            "routing": {"type": "single-page", "routes": ["/"]},
            "styling_strategy": "tailwind-utility",
            "folder_structure": {
                "src": ["components", "assets", "hooks", "utils"]
            },
            "design_tokens": {
                "colors": {
                    "primary": "#8B5CF6",  # BWH Purple
                    "secondary": "#06B6D4",  # BWH Cyan
                    "background": "#0F172A",
                    "surface": "#1E293B",
                    "text": "#F8FAFC"
                },
                "typography": {
                    "fontFamily": "Inter, system-ui, sans-serif",
                    "headingFamily": "Cal Sans, Inter, sans-serif"
                }
            },
            "responsive_breakpoints": {
                "sm": "640px",
                "md": "768px",
                "lg": "1024px",
                "xl": "1280px"
            },
            "tech_stack": tech_stack,
            "original_prompt": prompt,
            "intent": intent,
            "fallback": True
        }
    
    def get_file_list(self, architecture: Dict[str, Any]) -> List[str]:
        """Extract flat list of file paths from architecture"""
        return [f.get("path") for f in architecture.get("files", []) if f.get("path")]
    
    def estimate_complexity(self, architecture: Dict[str, Any]) -> str:
        """Estimate complexity based on file count"""
        file_count = len(architecture.get("files", []))
        if file_count <= 10:
            return "simple"
        elif file_count <= 25:
            return "medium"
        else:
            return "complex"
