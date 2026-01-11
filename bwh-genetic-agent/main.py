"""
BuildingWithHushh - Genetic Evolutionary AI Code Generator
FastAPI Entry Point with LangGraph Orchestration

Uses ONLY GCP (Vertex AI) + Supabase - No external third-party services
"""

import os
import uuid
import asyncio
from datetime import datetime
from typing import Optional, List, Dict, Any
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse
from dotenv import load_dotenv

# Google Cloud - only need auth for Cloud Run access
import google.auth

# Supabase - use async client
from supabase import create_client
from supabase._async.client import AsyncClient, create_client as create_async_client

# LangGraph imports
from langgraph.graph import StateGraph, END
from typing import TypedDict
import re

# Local imports
from agents.router import RouterAgent
from agents.architect import ArchitectAgent
from agents.coder import CoderAgent
from agents.reviewer import ReviewerAgent
from agents.fixer import FixerAgent
from genetic.population import PopulationSpawner
from genetic.fitness import FitnessEvaluator
from genetic.selector import EvolutionarySelector
from sandbox.executor import CloudRunSandbox
from render.screenshot import ScreenshotRenderer

load_dotenv()

# ============================================================================
# Configuration
# ============================================================================

GCP_PROJECT = os.getenv("GCP_PROJECT", "hushone-app")
GCP_REGION = os.getenv("GCP_REGION", "us-central1")
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("SUPABASE_ANON_KEY")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

# LLM Models via Google AI SDK
# Using Gemini 2.0 Flash for all operations (gemini-1.5-flash is deprecated)
# Available models: gemini-2.0-flash, gemini-2.5-flash, gemini-flash-latest
CLAUDE_MODEL = "gemini-2.0-flash"  # Code generation (fallback from Claude)
GEMINI_MODEL = "gemini-2.0-flash"  # Vision judge

# Genetic Evolution Config
POPULATION_SIZE = 4  # Spawn 4 variations per generation
MAX_GENERATIONS = 3  # Maximum evolution cycles
FITNESS_THRESHOLD = 0.85  # Stop if fitness exceeds this


# ============================================================================
# Pydantic Models
# ============================================================================

class GenerateRequest(BaseModel):
    """Request to generate a new website/app"""
    prompt: str = Field(..., description="User's natural language description")
    project_id: Optional[str] = Field(None, description="Existing project ID for iteration")
    user_id: str = Field(..., description="Authenticated user ID")
    style_preferences: Optional[Dict[str, Any]] = Field(default_factory=dict)
    tech_stack: Optional[str] = Field("react-tailwind", description="Target tech stack")


class GenerationStatus(BaseModel):
    """Status of an ongoing generation"""
    generation_id: str
    status: str  # pending, spawning, evaluating, evolving, complete, error
    current_phase: str
    progress: float  # 0.0 to 1.0
    population: List[Dict[str, Any]]  # Current population with fitness scores
    best_variant: Optional[Dict[str, Any]]
    message: str
    created_at: datetime
    updated_at: datetime


class ProjectResponse(BaseModel):
    """Response containing project details"""
    project_id: str
    name: str
    files: Dict[str, str]
    preview_url: Optional[str]
    generation_history: List[str]


# ============================================================================
# State Definition for LangGraph
# ============================================================================

class GeneticState(TypedDict, total=False):
    """State passed through the LangGraph workflow - must be TypedDict for LangGraph"""
    prompt: str
    user_id: str
    project_id: str
    generation_id: str
    tech_stack: str
    
    # Architect outputs
    architecture_plan: Dict[str, Any]
    file_structure: List[str]
    
    # Population (genetic variations)
    population: List[Dict[str, Any]]
    fitness_scores: Dict[str, float]
    
    # Evolution tracking
    generation_count: int
    best_variant: Optional[Dict[str, Any]]
    best_fitness: float
    
    # Error handling
    errors: List[str]
    needs_fix: bool
    
    # Final output
    final_files: Dict[str, str]
    preview_url: str
    status: str


def create_initial_state(
    prompt: str,
    user_id: str,
    project_id: str,
    generation_id: str,
    tech_stack: str = "react-tailwind"
) -> GeneticState:
    """Create initial state with default values"""
    return GeneticState(
        prompt=prompt,
        user_id=user_id,
        project_id=project_id,
        generation_id=generation_id,
        tech_stack=tech_stack,
        architecture_plan={},
        file_structure=[],
        population=[],
        fitness_scores={},
        generation_count=0,
        best_variant=None,
        best_fitness=0.0,
        errors=[],
        needs_fix=False,
        final_files={},
        preview_url="",
        status="pending"
    )


# ============================================================================
# Initialize Clients
# ============================================================================

_async_supabase: AsyncClient = None

async def get_async_supabase() -> AsyncClient:
    """Get async Supabase client with service key for backend operations"""
    global _async_supabase
    if _async_supabase is None:
        _async_supabase = await create_async_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)
    return _async_supabase


def get_supabase_sync():
    """Get sync Supabase client for non-async contexts"""
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)


def init_google_ai():
    """Initialize Google AI SDK - uses GOOGLE_AI_API_KEY from environment"""
    # The google-generativeai library automatically picks up GOOGLE_AI_API_KEY
    # from the environment, so we just need to verify it's set
    api_key = os.getenv("GOOGLE_AI_API_KEY")
    if not api_key:
        print("⚠️ Warning: GOOGLE_AI_API_KEY not set, LLM calls will fail")
    else:
        print(f"✅ Google AI API key configured (length: {len(api_key)})")


# ============================================================================
# LangGraph Workflow Definition
# ============================================================================

def build_genetic_graph() -> StateGraph:
    """
    Build the LangGraph workflow for genetic code evolution.
    
    Flow:
    Router → Architect → PopulationSpawner (parallel) → 
    Executor (parallel) → FitnessEvaluator → Selector →
    [Loop if not converged] → Fixer (if errors) → Final
    """
    
    graph = StateGraph(GeneticState)
    
    # Initialize agents
    router = RouterAgent(model=CLAUDE_MODEL)
    architect = ArchitectAgent(model=CLAUDE_MODEL)
    coder = CoderAgent(model=CLAUDE_MODEL)
    reviewer = ReviewerAgent(model=GEMINI_MODEL)  # Vision model for judging
    fixer = FixerAgent(model=CLAUDE_MODEL)
    
    # Initialize genetic components
    spawner = PopulationSpawner(coder=coder, population_size=POPULATION_SIZE)
    evaluator = FitnessEvaluator(model=GEMINI_MODEL)
    selector = EvolutionarySelector()
    
    # Initialize sandbox and renderer
    sandbox = CloudRunSandbox(project=GCP_PROJECT, region=GCP_REGION)
    renderer = ScreenshotRenderer()
    
    # ========== Node Definitions ==========
    # Note: TypedDict is accessed like a dict with bracket notation
    
    async def route_node(state: GeneticState) -> GeneticState:
        """Route the prompt and extract intent"""
        state["status"] = "routing"
        intent = await router.analyze(state["prompt"], state.get("tech_stack", "react-tailwind"))
        arch_plan = state.get("architecture_plan", {})
        arch_plan["intent"] = intent
        state["architecture_plan"] = arch_plan
        return state
    
    async def architect_node(state: GeneticState) -> GeneticState:
        """Create architecture plan and file structure"""
        state["status"] = "architecting"
        plan = await architect.design(
            prompt=state["prompt"],
            intent=state.get("architecture_plan", {}).get("intent", {}),
            tech_stack=state.get("tech_stack", "react-tailwind")
        )
        state["architecture_plan"] = plan
        state["file_structure"] = plan.get("files", [])
        return state
    
    async def spawn_population_node(state: GeneticState) -> GeneticState:
        """Spawn multiple code variations in parallel"""
        state["status"] = "spawning"
        state["generation_count"] = state.get("generation_count", 0) + 1
        
        # Generate variations in parallel
        population = await spawner.spawn(
            architecture=state.get("architecture_plan", {}),
            previous_best=state.get("best_variant"),
            generation=state["generation_count"]
        )
        state["population"] = population
        return state
    
    async def execute_population_node(state: GeneticState) -> GeneticState:
        """Execute each variant in Cloud Run sandbox, capture screenshots"""
        state["status"] = "executing"
        
        population = state.get("population", [])
        
        # Run all variants in parallel sandboxes
        results = await asyncio.gather(*[
            sandbox.execute_and_capture(variant)
            for variant in population
        ])
        
        # Attach execution results and screenshots
        for i, (variant, result) in enumerate(zip(population, results)):
            variant["execution_result"] = result
            variant["screenshot_url"] = result.get("screenshot_url")
            variant["console_errors"] = result.get("errors", [])
        
        state["population"] = population
        return state
    
    async def evaluate_fitness_node(state: GeneticState) -> GeneticState:
        """Use Gemini Vision to evaluate each variant's fitness"""
        state["status"] = "evaluating"
        
        population = state.get("population", [])
        
        fitness_scores = await evaluator.evaluate_population(
            population=population,
            original_prompt=state["prompt"],
            criteria={
                "visual_quality": 0.3,
                "prompt_adherence": 0.3,
                "code_quality": 0.2,
                "responsiveness": 0.2
            }
        )
        
        state["fitness_scores"] = fitness_scores
        
        # Update population with scores
        for variant in population:
            variant["fitness"] = fitness_scores.get(variant.get("id", ""), 0.0)
        
        state["population"] = population
        return state
    
    async def select_and_evolve_node(state: GeneticState) -> GeneticState:
        """Select best variant, decide if evolution continues"""
        state["status"] = "selecting"
        
        population = state.get("population", [])
        
        # Find best variant
        best = selector.select_best(population)
        state["best_variant"] = best
        state["best_fitness"] = best.get("fitness", 0.0) if best else 0.0
        
        # Check for errors that need fixing
        if best and best.get("console_errors"):
            state["needs_fix"] = True
            state["errors"] = best["console_errors"]
        
        return state
    
    async def quality_gate_node(state: GeneticState) -> GeneticState:
        """
        Quality Gate - Rejects generic/lazy code and forces re-generation.
        This is the "Iron Fist" that ensures World-Class UI quality.
        """
        state["status"] = "quality_checking"
        
        best_variant = state.get("best_variant", {})
        files = best_variant.get("files", {})
        
        # Combine all code for analysis
        all_code = "\n".join(str(content) for content in files.values())
        
        issues = []
        
        # ========== CHECK FOR MANDATORY PATTERNS ==========
        required_patterns = {
            "framer-motion import": r"from\s+['\"]framer-motion['\"]",
            "backdrop-blur (glassmorphism)": r"backdrop-blur",
            "lucide-react icons": r"from\s+['\"]lucide-react['\"]",
            "motion component": r"<motion\.",
            "modern radius (2xl/3xl)": r"rounded-(2xl|3xl)",
            "gradient usage": r"bg-gradient-to",
            "dark background": r"bg-(slate-950|black)",
        }
        
        for name, pattern in required_patterns.items():
            if not re.search(pattern, all_code):
                issues.append(f"❌ Missing: {name}")
        
        # ========== CHECK FOR FORBIDDEN PATTERNS ==========
        forbidden_patterns = {
            "raw HTML <button>": r"<button[^>]*>(?!.*motion)",
            "generic bg-blue-500": r"bg-blue-500",
            "Lorem ipsum placeholder": r"lorem\s+ipsum",
            "alert() function": r"alert\s*\(",
            "small radius (rounded-md)": r"rounded-md(?![\w-])",
        }
        
        for name, pattern in forbidden_patterns.items():
            if re.search(pattern, all_code, re.IGNORECASE):
                issues.append(f"🚫 Forbidden: {name}")
        
        # ========== VERDICT ==========
        if issues:
            state["needs_fix"] = True
            state["errors"] = state.get("errors", []) + issues
            quality_feedback = f"QUALITY GATE REJECTED: {', '.join(issues)}"
            state["quality_gate_feedback"] = quality_feedback
            print(f"   ❌ Quality Gate REJECTED: {len(issues)} issues found")
            for issue in issues:
                print(f"      {issue}")
        else:
            state["needs_fix"] = False
            state["quality_gate_feedback"] = "✅ PASSED - World Class UI detected"
            print(f"   ✅ Quality Gate PASSED - Code meets Hushh standards")
        
        return state
    
    async def fix_errors_node(state: GeneticState) -> GeneticState:
        """Fix any errors in the best variant"""
        state["status"] = "fixing"
        
        if state.get("needs_fix") and state.get("best_variant"):
            fixed = await fixer.fix(
                variant=state["best_variant"],
                errors=state.get("errors", [])
            )
            state["best_variant"] = fixed
            state["needs_fix"] = False
            state["errors"] = []
        
        return state
    
    async def finalize_node(state: GeneticState) -> GeneticState:
        """Finalize the best variant as the output"""
        state["status"] = "complete"
        
        best_variant = state.get("best_variant")
        if best_variant:
            state["final_files"] = best_variant.get("files", {})
            state["preview_url"] = best_variant.get("preview_url", "")
        
        return state
    
    # ========== Conditional Edges ==========
    
    def should_continue_evolution(state: GeneticState) -> str:
        """Decide if we should continue evolving or finalize"""
        # Stop if we've hit max generations
        if state.get("generation_count", 0) >= MAX_GENERATIONS:
            return "check_errors"
        
        # Stop if fitness is good enough
        if state.get("best_fitness", 0.0) >= FITNESS_THRESHOLD:
            return "check_errors"
        
        # Continue evolution
        return "spawn"
    
    def should_fix_errors(state: GeneticState) -> str:
        """Decide if we need to fix errors"""
        if state.get("needs_fix"):
            return "fix"
        return "finalize"
    
    # ========== Build Graph ==========
    
    # Add nodes
    graph.add_node("route", route_node)
    graph.add_node("architect", architect_node)
    graph.add_node("spawn", spawn_population_node)
    graph.add_node("execute", execute_population_node)
    graph.add_node("evaluate", evaluate_fitness_node)
    graph.add_node("select", select_and_evolve_node)
    graph.add_node("quality_gate", quality_gate_node)  # 🆕 Quality Gate Node
    graph.add_node("fix", fix_errors_node)
    graph.add_node("finalize", finalize_node)
    
    # Set entry point
    graph.set_entry_point("route")
    
    # Add edges
    graph.add_edge("route", "architect")
    graph.add_edge("architect", "spawn")
    graph.add_edge("spawn", "execute")
    graph.add_edge("execute", "evaluate")
    graph.add_edge("evaluate", "select")
    
    # Conditional edges for evolution loop
    graph.add_conditional_edges(
        "select",
        should_continue_evolution,
        {
            "spawn": "spawn",  # Loop back for more evolution
            "check_errors": "quality_gate"  # 🆕 Go to quality gate before fix/finalize
        }
    )
    
    # 🆕 Quality Gate decides if we need to fix or finalize
    graph.add_conditional_edges(
        "quality_gate",
        should_fix_errors,
        {
            "fix": "fix",
            "finalize": "finalize"
        }
    )
    
    graph.add_edge("fix", "finalize")
    graph.add_edge("finalize", END)
    
    return graph.compile()


# ============================================================================
# FastAPI Application
# ============================================================================

# Compiled LangGraph workflow - initialized in lifespan
genetic_graph = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize services on startup"""
    global genetic_graph
    
    # Initialize Google AI SDK
    init_google_ai()
    print(f"✅ Initialized Google AI SDK for project: {GCP_PROJECT}")
    
    # Build and compile the LangGraph workflow
    genetic_graph = build_genetic_graph()
    print("✅ LangGraph genetic workflow compiled")
    
    yield
    
    print("🛑 Shutting down BWH Genetic Agent")


app = FastAPI(
    title="BuildingWithHushh - Genetic AI Code Generator",
    description="Evolutionary code generation using Claude 3.5 + Gemini Vision on GCP",
    version="1.0.0",
    lifespan=lifespan
)

# CORS for frontend - Allow all origins for development and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:4173",
        "http://localhost:4174",
        "http://localhost:3000",
        "http://localhost:3001",
        "https://hushh.ai",
        "https://www.hushh.ai",
        "https://buildingwithhushh.hushh.ai",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# CORS headers for error responses
CORS_HEADERS = {
    "Access-Control-Allow-Origin": "*",  # Will be overridden by middleware for normal requests
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "*",
}


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """
    Custom handler for validation errors that includes CORS headers.
    This ensures CORS headers are present even when Pydantic validation fails.
    """
    # Get the origin from the request
    origin = request.headers.get("origin", "*")
    
    # Build error response with details
    errors = exc.errors()
    error_messages = []
    for error in errors:
        loc = " -> ".join(str(x) for x in error.get("loc", []))
        msg = error.get("msg", "Unknown error")
        error_messages.append(f"{loc}: {msg}")
    
    return JSONResponse(
        status_code=422,
        content={
            "detail": error_messages,
            "message": "Validation error - please check your request body",
            "errors": errors
        },
        headers={
            "Access-Control-Allow-Origin": origin if origin in [
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:4173",
                "http://localhost:4174",
                "http://localhost:3000",
                "http://localhost:3001",
                "https://hushh.ai",
                "https://www.hushh.ai",
                "https://buildingwithhushh.hushh.ai",
            ] else "https://hushh.ai",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        }
    )


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    """
    Custom handler for HTTP exceptions that includes CORS headers.
    """
    origin = request.headers.get("origin", "*")
    
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
        headers={
            "Access-Control-Allow-Origin": origin if origin in [
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:4173",
                "http://localhost:4174",
                "http://localhost:3000",
                "http://localhost:3001",
                "https://hushh.ai",
                "https://www.hushh.ai",
                "https://buildingwithhushh.hushh.ai",
            ] else "https://hushh.ai",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        }
    )


@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """
    Catch-all handler for any unhandled exceptions that includes CORS headers.
    """
    origin = request.headers.get("origin", "*")
    
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error",
            "message": str(exc) if os.getenv("DEBUG", "false").lower() == "true" else "An error occurred"
        },
        headers={
            "Access-Control-Allow-Origin": origin if origin in [
                "http://localhost:5173",
                "http://localhost:5174",
                "http://localhost:4173",
                "http://localhost:4174",
                "http://localhost:3000",
                "http://localhost:3001",
                "https://hushh.ai",
                "https://www.hushh.ai",
                "https://buildingwithhushh.hushh.ai",
            ] else "https://hushh.ai",
            "Access-Control-Allow-Credentials": "true",
            "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
            "Access-Control-Allow-Headers": "*",
        }
    )


# ============================================================================
# API Endpoints
# ============================================================================

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "service": "bwh-genetic-agent",
        "gcp_project": GCP_PROJECT,
        "models": {
            "coder": CLAUDE_MODEL,
            "vision_judge": GEMINI_MODEL
        }
    }


@app.post("/api/v1/generate", response_model=GenerationStatus)
async def generate(
    request: GenerateRequest,
    background_tasks: BackgroundTasks
):
    """
    Start a new genetic code generation.
    Returns immediately with generation_id, runs evolution in background.
    """
    generation_id = str(uuid.uuid4())
    project_id = request.project_id or str(uuid.uuid4())
    
    # Handle user_id - ensure it's always a valid UUID for database storage
    # This allows frontend to send any string (including "anonymous", email, etc.)
    user_id = request.user_id
    if not user_id or user_id == "anonymous":
        # Generate a deterministic UUID for anonymous users
        user_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, "anonymous.buildingwithhushh.ai"))
    else:
        # Check if it's already a valid UUID
        try:
            uuid.UUID(user_id)  # Validate UUID format
        except ValueError:
            # Not a valid UUID - convert the string to a deterministic UUID
            # This handles cases like email addresses, arbitrary strings, etc.
            user_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, user_id))
    
    # Create initial state using helper function
    state = create_initial_state(
        prompt=request.prompt,
        user_id=user_id,
        project_id=project_id,
        generation_id=generation_id,
        tech_stack=request.tech_stack
    )
    
    # Get async Supabase client
    supabase = await get_async_supabase()
    
    # First, create the project if it doesn't exist (required for FK constraint)
    await supabase.table("bwh_projects").upsert({
        "id": project_id,
        "user_id": user_id,  # Use converted UUID, not request.user_id
        "name": f"Project {project_id[:8]}",
        "original_prompt": request.prompt,
        "tech_stack": request.tech_stack,
        "files": {},
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }).execute()
    
    # Store initial generation record
    await supabase.table("bwh_generations").insert({
        "id": generation_id,
        "project_id": project_id,
        "user_id": user_id,  # Use converted UUID, not request.user_id
        "prompt": request.prompt,
        "status": "pending",
        "current_phase": "initializing",
        "progress": 0.0,
        "population": [],
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }).execute()
    
    # Start evolution in background
    background_tasks.add_task(run_evolution, state)
    
    return GenerationStatus(
        generation_id=generation_id,
        status="pending",
        current_phase="initializing",
        progress=0.0,
        population=[],
        best_variant=None,
        message="Generation started. Subscribe to /api/v1/generate/{id}/stream for updates.",
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow()
    )


async def update_generation_status(
    supabase,
    generation_id: str,
    status: str,
    phase: str,
    progress: float,
    population: list = None,
    best_variant: dict = None,
    error_message: str = None
):
    """Helper to update generation status in database"""
    update_data = {
        "status": status,
        "current_phase": phase,
        "progress": progress,
        "updated_at": datetime.utcnow().isoformat()
    }
    if population is not None:
        update_data["population"] = population
    if best_variant is not None:
        update_data["best_variant"] = best_variant
    if error_message:
        update_data["error_message"] = error_message[:1000]
    
    try:
        await supabase.table("bwh_generations").update(update_data).eq("id", generation_id).execute()
        print(f"📊 Updated status: {status}/{phase} ({int(progress*100)}%)")
    except Exception as e:
        print(f"⚠️ Failed to update status: {e}")


async def run_evolution(state: GeneticState):
    """Run the genetic evolution workflow in background with progress updates.
    
    Uses a step-by-step approach with intermediate status updates at each phase
    to ensure the database is always up-to-date with progress.
    """
    supabase = await get_async_supabase()
    generation_id = state.get("generation_id", "")
    project_id = state.get("project_id", "")
    
    try:
        print(f"🧬 Starting evolution for {generation_id}")
        
        # Update to starting
        await update_generation_status(supabase, generation_id, "pending", "starting", 0.02)
        
        # Use astream to get intermediate state updates from LangGraph
        # astream yields (node_name, state) tuples as it progresses
        final_state = state
        async for step_output in genetic_graph.astream(state):
            # step_output is a dict with node_name as key and output state as value
            for node_name, node_output in step_output.items():
                final_state = node_output if isinstance(node_output, dict) else final_state
                
                # Map node names to phases and progress
                # Note: Progress accounts for multi-generation evolution
                # Gen 1: 0-0.33, Gen 2: 0.33-0.66, Gen 3: 0.66-1.0
                gen_count = final_state.get("generation_count", 1) if isinstance(final_state, dict) else 1
                gen_offset = (gen_count - 1) * 0.30  # Each gen adds 30%
                
                phase_map = {
                    "route": ("routing", 0.05),
                    "architect": ("architecting", 0.10),
                    "spawn": ("spawning", min(0.95, 0.15 + gen_offset)),
                    "execute": ("executing", min(0.95, 0.25 + gen_offset)),
                    "evaluate": ("evaluating", min(0.95, 0.35 + gen_offset)),
                    "select": ("selecting", min(0.95, 0.45 + gen_offset)),
                    "quality_gate": ("quality_checking", 0.92),
                    "fix": ("fixing", 0.95),
                    "finalize": ("complete", 1.0)
                }
                
                if node_name in phase_map:
                    phase, progress = phase_map[node_name]
                    status = "completed" if phase == "complete" else "pending"
                    
                    # Extract population and best_variant if available
                    population = final_state.get("population", []) if isinstance(final_state, dict) else []
                    best_variant = final_state.get("best_variant") if isinstance(final_state, dict) else None
                    
                    await update_generation_status(
                        supabase, generation_id,
                        status, phase, progress,
                        population=population if population else None,
                        best_variant=best_variant
                    )
                    print(f"   ✅ Completed {node_name} -> {phase} ({int(progress*100)}%)")
        
        # Ensure final state is a dict
        if not isinstance(final_state, dict):
            final_state = {}
        
        # Final update with complete status
        await supabase.table("bwh_generations").update({
            "status": "completed",
            "current_phase": "finalized",
            "progress": 1.0,
            "population": final_state.get("population", []),
            "best_variant": final_state.get("best_variant"),
            "final_files": final_state.get("final_files", {}),
            "preview_url": final_state.get("preview_url", ""),
            "updated_at": datetime.utcnow().isoformat()
        }).eq("id", generation_id).execute()
        
        # Update project with new files
        await supabase.table("bwh_projects").update({
            "files": final_state.get("final_files", {}),
            "preview_url": final_state.get("preview_url", ""),
            "updated_at": datetime.utcnow().isoformat()
        }).eq("id", project_id).execute()
        
        print(f"✅ Evolution complete for {generation_id}")
        
    except Exception as e:
        # Update generation record with error
        print(f"❌ Evolution error: {str(e)}")
        import traceback
        traceback.print_exc()
        
        try:
            await supabase.table("bwh_generations").update({
                "status": "failed",
                "current_phase": "error",
                "error_message": str(e)[:1000],
                "updated_at": datetime.utcnow().isoformat()
            }).eq("id", generation_id).execute()
        except Exception as db_error:
            print(f"Failed to update DB with error status: {str(db_error)}")
        raise


@app.get("/api/v1/generate/{generation_id}/stream")
async def stream_generation(generation_id: str):
    """
    Stream generation progress via Server-Sent Events.
    Frontend can subscribe to get real-time updates.
    """
    import json as json_module
    
    async def event_generator():
        supabase = await get_async_supabase()
        last_status = None
        poll_count = 0
        max_polls = 600  # 10 minutes max (600 seconds)
        
        while poll_count < max_polls:
            poll_count += 1
            
            try:
                # Fetch current status from Supabase
                result = await supabase.table("bwh_generations").select("*").eq("id", generation_id).single().execute()
                
                if not result.data:
                    yield {
                        "event": "error",
                        "data": json_module.dumps({"message": "Generation not found"})
                    }
                    break
                
                generation = result.data
                
                # Only send if status changed
                if generation["status"] != last_status:
                    last_status = generation["status"]
                    update_data = {
                        "status": generation["status"],
                        "phase": generation["current_phase"],
                        "progress": generation["progress"],
                        "population": generation.get("population", []),
                        "best_variant": generation.get("best_variant"),
                        "message": f"Phase: {generation['current_phase']}"
                    }
                    yield {
                        "event": "update",
                        "data": json_module.dumps(update_data)
                    }
                
                # Check if complete or errored
                if generation["status"] in ["complete", "error"]:
                    # Serialize the entire generation record, handling datetime
                    final_data = {
                        "id": generation.get("id"),
                        "project_id": generation.get("project_id"),
                        "status": generation.get("status"),
                        "current_phase": generation.get("current_phase"),
                        "progress": generation.get("progress"),
                        "population": generation.get("population", []),
                        "best_variant": generation.get("best_variant"),
                        "final_files": generation.get("final_files", {}),
                        "preview_url": generation.get("preview_url"),
                        "error_message": generation.get("error_message"),
                        "created_at": str(generation.get("created_at")),
                        "updated_at": str(generation.get("updated_at"))
                    }
                    yield {
                        "event": "complete" if generation["status"] == "complete" else "error",
                        "data": json_module.dumps(final_data)
                    }
                    break
                
            except Exception as e:
                print(f"SSE poll error: {str(e)}")
                yield {
                    "event": "error",
                    "data": json_module.dumps({"message": f"Stream error: {str(e)}"})
                }
                break
            
            await asyncio.sleep(1)  # Poll every second
        
        # If we hit max polls, send timeout
        if poll_count >= max_polls:
            yield {
                "event": "error",
                "data": json_module.dumps({"message": "Generation timed out"})
            }
    
    return EventSourceResponse(event_generator())


@app.get("/api/v1/generate/{generation_id}", response_model=GenerationStatus)
async def get_generation_status(generation_id: str):
    """Get current status of a generation"""
    supabase = await get_async_supabase()
    result = await supabase.table("bwh_generations").select("*").eq("id", generation_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Generation not found")
    
    gen = result.data
    return GenerationStatus(
        generation_id=gen["id"],
        status=gen["status"],
        current_phase=gen["current_phase"],
        progress=gen["progress"],
        population=gen.get("population", []),
        best_variant=gen.get("best_variant"),
        message=f"Phase: {gen['current_phase']}",
        created_at=gen["created_at"],
        updated_at=gen["updated_at"]
    )


@app.get("/api/v1/projects/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str):
    """Get project details including files"""
    supabase = await get_async_supabase()
    result = await supabase.table("bwh_projects").select("*").eq("id", project_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Project not found")
    
    proj = result.data
    
    # Get generation history
    gens = await supabase.table("bwh_generations").select("id").eq("project_id", project_id).order("created_at", desc=True).execute()
    
    return ProjectResponse(
        project_id=proj["id"],
        name=proj["name"],
        files=proj.get("files", {}),
        preview_url=proj.get("preview_url"),
        generation_history=[g["id"] for g in gens.data] if gens.data else []
    )


@app.post("/api/v1/projects/{project_id}/iterate")
async def iterate_project(
    project_id: str,
    request: GenerateRequest,
    background_tasks: BackgroundTasks
):
    """
    Iterate on an existing project with a new prompt.
    Uses previous best variant as starting point for evolution.
    """
    supabase = await get_async_supabase()
    
    # Fetch existing project
    result = await supabase.table("bwh_projects").select("*").eq("id", project_id).single().execute()
    
    if not result.data:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Create new generation with existing project as base
    request.project_id = project_id
    return await generate(request, background_tasks)


# ============================================================================
# Entry Point
# ============================================================================

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8080,
        reload=True,
        log_level="info"
    )
