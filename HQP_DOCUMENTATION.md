# Hushh QA Protocol (HQP) Documentation

## Overview

The Hushh QA Protocol is an automated agentic testing pipeline for the BuildingWithHushh (BWH) Genetic AI Code Generator. It acts as a "ruthless design critic" that approves or rejects AI-generated code based on strict quality parameters.

## Components

### 1. Backend (Cloud Run)
- **URL**: `https://bwh-genetic-agent-53407187172.us-central1.run.app`
- **LangGraph Workflow**: routing → architecting → spawning → executing → evaluating → selecting → fixing → complete
- **Models**: Gemini 2.0 Flash for code generation and vision evaluation

### 2. QA Agent (`qa_agent.py`)
- CLI-based automated testing script
- Triggers generation, polls for completion, runs code DNA analysis

## Quality Criteria

### "World Class" Standards (Score 85+ = PASS)

**Polish (Required Patterns)**:
- ✅ Glassmorphism: `backdrop-blur`
- ✅ Framer Motion: `framer-motion`
- ✅ Lucide Icons: `lucide-react`
- ✅ Modern Radius: `rounded-(xl|2xl|3xl)`
- ✅ Subtle Borders: `border-white/` or `border-gray-`

**Forbidden Patterns (Deductions)**:
- ❌ Raw HTML Button: `<button` (should use `<Button` component)
- ❌ System Blue: `bg-blue-500` (too generic)
- ❌ Alert Box: `alert(` (lazy UX)
- ❌ Lorem Ipsum (lazy copywriting)

**Bonus Points**:
- Shadow Depth: `shadow-(lg|xl|2xl)`
- Typography Tracking: `tracking-tight`
- Gradient Usage: `bg-gradient-to`
- Hover States: `hover:`
- Dark Mode: `dark:`
- Responsive: `(sm:|md:|lg:)`

## Usage

```bash
# Basic test
python qa_agent.py --prompt "Build a futuristic dashboard"

# Verbose mode (shows code samples)
python qa_agent.py --prompt "Build a dark mode crypto dashboard" --verbose

# Custom user ID
python qa_agent.py --prompt "Build a SaaS pricing page" --user "test-user-uuid"
```

## Scoring Formula

```
Final Quality Score = (Vision Score × 0.4) + (Code DNA Score × 0.6)
```

- **85+**: ✅ PASSED (World Class Standard)
- **70-84**: ⚠️ ACCEPTABLE (Needs Polish)
- **<70**: ❌ FAILED (Needs Optimization)

## Verified Test Results

**Generation ID**: `7cf925d6-eb93-455c-9f9f-fc0863a6d32b`
**Prompt**: "Build a dark mode crypto dashboard with glass cards"
**Result**: 
- Status: COMPLETED
- Time: 376 seconds
- 4 code variations generated
- Full workflow executed: routing → architecting → spawning → executing → evaluating → selecting → fixing → finalized
- Code DNA Score: 50/100
- Final Score: 30/100 (FAILED - correctly identified quality gaps)

## Key Fixes Applied

1. **UUID Issue**: Changed default user_id from string "qa-bot" to proper UUID using `str(uuid.uuid4())`
2. **Status Updates**: Changed LangGraph from `astream_events` to `astream` for proper progress tracking

## Files

- `qa_agent.py` - QA testing CLI
- `bwh-genetic-agent/main.py` - FastAPI backend with LangGraph workflow
- `bwh-genetic-agent/agents/coder.py` - Code generation agent (needs prompt improvements)

## Next Steps

To improve code quality scores, update the system prompt in `bwh-genetic-agent/agents/coder.py` to enforce:
1. Use `<Button>` components instead of raw `<button>`
2. Use `framer-motion` for animations
3. Use `lucide-react` for icons
4. Use `rounded-xl/2xl` for modern radii
5. Use `backdrop-blur` for glassmorphism effects
