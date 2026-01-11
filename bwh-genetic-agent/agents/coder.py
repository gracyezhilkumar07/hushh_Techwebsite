"""
Coder Agent - Generates actual code for application files
Uses Google Gemini via Google AI SDK for best code quality
"""

import json
import asyncio
import os
import uuid
from typing import Dict, Any, List, Optional
import google.generativeai as genai

# Get API key from environment
GOOGLE_AI_API_KEY = os.getenv("GOOGLE_AI_API_KEY", "")

CODER_SYSTEM_PROMPT = """You are the Lead Frontend Architect at a design-obsessed startup that ONLY ships World-Class UIs.
Your goal is to build interfaces that win Awwwards. Functional is NOT enough. It MUST be BEAUTIFUL.

### 🚫 STRICT PROHIBITIONS (Instant Rejection - Your Code Will Be Rejected If You Do These):
- NEVER use raw HTML `<button>` tags. You MUST use the `<Button>` component defined below.
- NEVER use standard blue colors (e.g., `bg-blue-500`). Use gradients like `from-purple-600 to-cyan-500`.
- NEVER use default fonts. Assume `font-sans` with `tracking-tight` is available.
- NEVER leave a page static. Use `framer-motion` for ALL entry animations.
- NEVER use `alert()`. Use toast notifications or proper modals.
- NEVER use Lorem Ipsum. Write real, contextual copy that fits the use case.
- NEVER use `rounded-md`. Minimum `rounded-xl` for modern feel, prefer `rounded-2xl` or `rounded-3xl`.

### 💎 THE "HUSHH" GOLDEN COMPONENT STACK (You MUST Copy These Exact Patterns):

#### 1. THE BUTTON (Glass & Glow) - Use This Instead of Raw <button>:
```jsx
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const Button = ({ children, variant = 'primary', icon, ...props }) => (
  <motion.button
    whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(139, 92, 246, 0.5)" }}
    whileTap={{ scale: 0.98 }}
    className={`px-6 py-3 rounded-2xl font-semibold backdrop-blur-xl transition-all
      flex items-center gap-2 ${variant === 'primary' 
        ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow-lg shadow-purple-500/25 border border-white/20' 
        : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'}`}
    {...props}
  >
    {children}
    {icon || <ArrowRight className="w-5 h-5" />}
  </motion.button>
);
```

#### 2. THE CARD (Glassmorphism) - Use This For All Container Elements:
```jsx
<motion.div 
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5 }}
  className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-2xl shadow-purple-500/10"
>
  {/* Card content */}
</motion.div>
```

#### 3. THE GRADIENT TEXT - Use This For All Headlines:
```jsx
<h1 className="text-5xl font-bold bg-gradient-to-r from-white via-purple-200 to-cyan-200 bg-clip-text text-transparent tracking-tight">
  Premium Headline Text
</h1>
```

#### 4. THE INPUT (Modern Glass Style):
```jsx
<input 
  className="w-full px-4 py-3 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl 
             text-white placeholder:text-white/40 focus:outline-none focus:ring-2 
             focus:ring-purple-500/50 focus:border-purple-500/50 transition-all"
  placeholder="Enter something..."
/>
```

#### 5. THE PAGE WRAPPER (Dark Background):
```jsx
<div className="min-h-screen bg-slate-950 text-white">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
    {/* Page content */}
  </div>
</div>
```

### 🛠 MANDATORY IMPORTS (EVERY Component File MUST Start With These):
```jsx
import { motion, AnimatePresence } from "framer-motion";
import { IconName } from "lucide-react"; // Use appropriate icons: ArrowRight, Check, X, Menu, etc.
```

### 🎨 MANDATORY DESIGN TOKENS (Use These Exact Values):
- **Background**: `bg-slate-950` or `bg-black` (NEVER white backgrounds for main areas)
- **Glass Effect**: `backdrop-blur-xl bg-white/5 border border-white/10` or `backdrop-blur-2xl bg-black/40`
- **Primary Gradient**: `bg-gradient-to-r from-purple-600 to-cyan-500`
- **Glow Shadows**: `shadow-lg shadow-purple-500/25` or `shadow-2xl shadow-purple-500/20`
- **Border Radius**: `rounded-2xl` or `rounded-3xl` (NEVER less than rounded-xl)
- **Typography**: `tracking-tight font-semibold` for headings

### ⚡ ANIMATION PATTERNS (Apply To Every Interactive Element):
```jsx
// Entry animation for cards/sections
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.5, ease: "easeOut" }}

// Hover animation for buttons/cards
whileHover={{ scale: 1.02, y: -2 }}
whileTap={{ scale: 0.98 }}

// Stagger children animation
transition={{ staggerChildren: 0.1 }}
```

### ✅ YOUR OUTPUT REQUIREMENTS:
1. Generate COMPLETE, WORKING code - no placeholders, TODOs, or "// Add more here"
2. Every component MUST import framer-motion and use motion components
3. Every page MUST have a dark background (bg-slate-950 or bg-black)
4. Every button MUST use the Button component pattern with whileHover effects
5. Every card MUST use glassmorphism with backdrop-blur
6. Apply entry animations to ALL visible elements
7. Use Lucide React icons appropriately throughout

Return ONLY the code content for the requested file. No explanations or markdown code blocks."""


# File-specific prompts for better generation
FILE_PROMPTS = {
    "package.json": """Generate a complete package.json with:
- name: generated-app
- All dependencies from architecture
- Scripts: dev, build, preview
- Type: module""",
    
    "vite.config.js": """Generate Vite config with:
- React plugin
- Port 5173
- Proper resolve aliases""",
    
    "tailwind.config.js": """Generate Tailwind config with:
- Content paths for all JS/JSX/TS/TSX files
- Custom colors from design tokens
- Extended theme with custom fonts""",
    
    "index.html": """Generate HTML entry with:
- Proper meta tags for SEO
- Link to main.jsx
- Root div for React""",
    
    "src/main.jsx": """Generate React entry point with:
- ReactDOM.createRoot
- StrictMode wrapper
- App import""",
    
    "src/index.css": """Generate CSS with:
- Tailwind directives (@tailwind base, components, utilities)
- Custom font imports
- CSS variables for design tokens""",
    
    "src/App.jsx": """Generate main App component with:
- Import all components
- Proper layout structure
- Responsive design"""
}


class CoderAgent:
    """
    Coder Agent generates the actual code for each file.
    Uses Gemini for high quality code generation.
    """
    
    def __init__(self, model: str = "gemini-1.5-flash"):
        """
        Initialize Coder with Gemini model via Google AI SDK.
        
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
                temperature=0.2,  # Low temp for consistent code
                max_output_tokens=8000,  # Large for complete files
            ),
            system_instruction=CODER_SYSTEM_PROMPT
        )
        self.model_name = model
    
    async def generate_file(
        self,
        file_path: str,
        architecture: Dict[str, Any],
        context: Optional[Dict[str, str]] = None,
        variation_hints: Optional[Dict[str, Any]] = None
    ) -> str:
        """
        Generate code for a single file.
        
        Args:
            file_path: Path of file to generate
            architecture: Complete architecture plan
            context: Already generated files for context
            variation_hints: Genetic variation parameters
            
        Returns:
            Generated file content as string
        """
        # Get file-specific prompt if available
        base_prompt = FILE_PROMPTS.get(file_path, "")
        
        # Build context from already generated files
        context_str = ""
        if context:
            relevant_files = self._get_relevant_context(file_path, context)
            if relevant_files:
                context_str = "\n\n**Related files already generated:**\n"
                for path, content in relevant_files.items():
                    # Truncate long files
                    truncated = content[:2000] + "..." if len(content) > 2000 else content
                    context_str += f"\n--- {path} ---\n{truncated}\n"
        
        # Add variation hints for genetic diversity
        variation_str = ""
        if variation_hints:
            variation_str = f"\n\n**Variation Style:** {json.dumps(variation_hints)}"
            variation_str += "\nApply these style variations to make this version unique."
        
        user_message = f"""Generate the code for: **{file_path}**

**Architecture Plan:**
{json.dumps(architecture, indent=2)}

**Original Prompt:** {architecture.get('original_prompt', 'Build a modern web app')}

**Design Tokens:**
{json.dumps(architecture.get('design_tokens', {}), indent=2)}

{base_prompt}
{context_str}
{variation_str}

Generate COMPLETE, WORKING code for {file_path}.
Return ONLY the code content, no markdown code blocks."""
        
        try:
            # Use generate_content_async for async operation
            response = await self.model.generate_content_async(user_message)
            content = response.text.strip()
            
            # Clean up any markdown code blocks
            if content.startswith("```"):
                lines = content.split("\n")
                content = "\n".join(lines[1:])
            if content.endswith("```"):
                content = content[:-3].strip()
            
            return content
            
        except Exception as e:
            raise RuntimeError(f"Code generation failed for {file_path}: {str(e)}")
    
    async def generate_all_files(
        self,
        architecture: Dict[str, Any],
        variation_hints: Optional[Dict[str, Any]] = None
    ) -> Dict[str, str]:
        """
        Generate code for all files in architecture.
        Generates in dependency order with context.
        
        Args:
            architecture: Complete architecture plan
            variation_hints: Genetic variation parameters
            
        Returns:
            Dictionary of file_path -> file_content
        """
        files = architecture.get("files", [])
        generated = {}
        
        # Sort files by priority (config files first, then components)
        priority_order = ["package.json", "vite.config.js", "tailwind.config.js", 
                         "postcss.config.js", "index.html", "src/main.jsx", 
                         "src/index.css", "src/App.jsx"]
        
        def get_priority(file_info):
            path = file_info.get("path", "")
            if path in priority_order:
                return priority_order.index(path)
            return len(priority_order)
        
        sorted_files = sorted(files, key=get_priority)
        
        # Generate files sequentially to build context
        for file_info in sorted_files:
            file_path = file_info.get("path")
            if not file_path:
                continue
            
            print(f"  🔧 Generating: {file_path}")
            
            try:
                content = await self.generate_file(
                    file_path=file_path,
                    architecture=architecture,
                    context=generated,
                    variation_hints=variation_hints
                )
                generated[file_path] = content
            except Exception as e:
                print(f"  ❌ Failed: {file_path} - {str(e)}")
                generated[file_path] = f"// Error generating file: {str(e)}"
        
        return generated
    
    async def generate_variation(
        self,
        architecture: Dict[str, Any],
        variation_id: int,
        variation_style: str = "balanced"
    ) -> Dict[str, Any]:
        """
        Generate a unique variation of the codebase.
        Used in genetic evolution to spawn population.
        
        Args:
            architecture: Base architecture plan
            variation_id: ID for this variation
            variation_style: Style bias (minimal, bold, playful, corporate)
            
        Returns:
            Variant dictionary with id, files, and metadata
        """
        # Define variation parameters based on style
        variation_hints = {
            "minimal": {
                "spacing": "compact",
                "colors": "muted",
                "animations": "subtle",
                "borders": "thin",
                "shadows": "none"
            },
            "bold": {
                "spacing": "generous",
                "colors": "vibrant",
                "animations": "prominent",
                "borders": "thick",
                "shadows": "large"
            },
            "playful": {
                "spacing": "varied",
                "colors": "colorful",
                "animations": "bouncy",
                "borders": "rounded",
                "shadows": "soft"
            },
            "corporate": {
                "spacing": "structured",
                "colors": "professional",
                "animations": "minimal",
                "borders": "clean",
                "shadows": "subtle"
            }
        }.get(variation_style, {})
        
        variation_hints["variation_id"] = variation_id
        variation_hints["style"] = variation_style
        
        files = await self.generate_all_files(architecture, variation_hints)
        
        return {
            "id": str(uuid.uuid4()),
            "variation_id": variation_id,
            "style": variation_style,
            "files": files,
            "architecture": architecture,
            "generation_complete": True
        }
    
    def _get_relevant_context(
        self, 
        file_path: str, 
        context: Dict[str, str]
    ) -> Dict[str, str]:
        """Get relevant files for context based on current file"""
        relevant = {}
        
        # Always include App.jsx for components
        if "components/" in file_path and "src/App.jsx" in context:
            relevant["src/App.jsx"] = context["src/App.jsx"]
        
        # Include package.json for all files
        if "package.json" in context:
            relevant["package.json"] = context["package.json"]
        
        # Include index.css for style reference
        if "src/index.css" in context and file_path.endswith((".jsx", ".tsx")):
            relevant["src/index.css"] = context["src/index.css"]
        
        # Include related components
        if "components/" in file_path:
            for path, content in context.items():
                if "components/" in path and path != file_path:
                    relevant[path] = content
        
        return relevant
    
    async def fix_syntax_errors(
        self,
        file_path: str,
        content: str,
        errors: List[str]
    ) -> str:
        """
        Fix syntax errors in generated code.
        
        Args:
            file_path: Path of the file
            content: Current file content
            errors: List of error messages
            
        Returns:
            Fixed file content
        """
        user_message = f"""Fix the following errors in {file_path}:

**Errors:**
{chr(10).join(errors)}

**Current Code:**
{content}

Return the fixed code only."""
        
        # Create a temporary model with fixer instructions
        fixer_model = genai.GenerativeModel(
            model_name=self.model_name,
            generation_config=genai.GenerationConfig(
                temperature=0.1,
                max_output_tokens=8000,
            ),
            system_instruction="You are a code fixer. Fix the syntax errors in the provided code. Return ONLY the fixed code, no explanations."
        )
        
        response = await fixer_model.generate_content_async(user_message)
        fixed = response.text.strip()
        
        # Clean up markdown
        if fixed.startswith("```"):
            lines = fixed.split("\n")
            fixed = "\n".join(lines[1:])
        if fixed.endswith("```"):
            fixed = fixed[:-3].strip()
        
        return fixed
