#!/usr/bin/env python3
"""
Hushh QA Protocol (HQP) - Automated Agentic Testing Pipeline

This script acts as a "ruthless design critic" that approves or rejects
the AI's generated code based on strict quality parameters.

Usage:
    python qa_agent.py --prompt "Build a futuristic dashboard" --user "qa-bot"
"""

import argparse
import requests
import time
import sys
import json
import re
import uuid

# CONFIGURATION
API_URL = "https://bwh-genetic-agent-53407187172.us-central1.run.app"

# ---------------------------------------------------------
# LAYER 1: STATIC CODE ANALYSIS (The Linter)
# ---------------------------------------------------------
def analyze_code_dna(code):
    """
    Analyze the generated code for "World Class" quality patterns.
    Returns a report with score, issues, and passed checks.
    """
    report = {"score": 0, "issues": [], "passed": []}
    
    # CRITERIA 1: The "Premium" Stack
    required_patterns = {
        "Glassmorphism": r"backdrop-blur",
        "Framer Motion": r"framer-motion",
        "Lucide Icons": r"lucide-react",
        "Modern Radius": r"rounded-(xl|2xl|3xl)",
        "Subtle Borders": r"border-white/|border-gray-",
    }
    
    for name, pattern in required_patterns.items():
        if re.search(pattern, code):
            report["score"] += 10
            report["passed"].append(name)
        else:
            report["issues"].append(f"Missing {name}")

    # CRITERIA 2: The "Amateur" Ban List
    forbidden_patterns = {
        "Raw HTML Button": r"<button",  # Should use <Button> component
        "System Blue": r"bg-blue-500",  # Too generic
        "Alert Box": r"alert\(",        # Lazy UX
        "Lorem Ipsum": r"Lorem ipsum",  # Lazy Copywriting
    }

    for name, pattern in forbidden_patterns.items():
        if re.search(pattern, code):
            report["score"] -= 15
            report["issues"].append(f"Found Forbidden: {name}")

    return report

# ---------------------------------------------------------
# LAYER 2: EXTENDED QUALITY CHECKS
# ---------------------------------------------------------
def extended_quality_checks(code):
    """
    Additional quality checks for premium patterns.
    """
    checks = {
        "Shadow Depth": (r"shadow-(lg|xl|2xl)", +5),
        "Typography Tracking": (r"tracking-tight", +5),
        "Gradient Usage": (r"bg-gradient-to", +5),
        "Hover States": (r"hover:", +5),
        "Dark Mode Support": (r"dark:", +3),
        "Responsive Design": (r"(sm:|md:|lg:)", +5),
        "Component Imports": (r"import.*from", +2),
        "TypeScript Types": (r"(interface|type)\s+\w+", +3),
    }
    
    bonus_score = 0
    bonus_passed = []
    
    for name, (pattern, points) in checks.items():
        if re.search(pattern, code):
            bonus_score += points
            bonus_passed.append(name)
    
    return bonus_score, bonus_passed

# ---------------------------------------------------------
# MAIN EXECUTION FLOW
# ---------------------------------------------------------
def run_audit(prompt, user_id, verbose=False):
    """
    Run the full 3-Layer audit on a generation.
    """
    print(f"\n{'='*60}")
    print(f"🕵️  HUSHH QA AGENT INITIALIZED")
    print(f"{'='*60}")
    print(f"🎯 Target Prompt: '{prompt}'")
    print(f"👤 User ID: {user_id}")
    print("-" * 60)

    # 1. Trigger Generation
    print("\n🚀 [Phase 1] Triggering Genetic Engine...")
    start = time.time()
    try:
        res = requests.post(f"{API_URL}/api/v1/generate", json={
            "prompt": prompt,
            "user_id": user_id,
            "tech_stack": "react-tailwind"
        }, timeout=30)
        res.raise_for_status()
        response_data = res.json()
        gen_id = response_data.get('generation_id')
        if not gen_id:
            print(f"❌ No generation_id in response: {response_data}")
            sys.exit(1)
        print(f"   ✅ Generation triggered: {gen_id}")
    except requests.exceptions.RequestException as e:
        print(f"❌ API Error: {e}")
        sys.exit(1)
    except json.JSONDecodeError as e:
        print(f"❌ JSON Parse Error: {e}")
        print(f"   Response: {res.text[:500]}")
        sys.exit(1)

    # 2. Poll for Completion
    print(f"\n⏳ [Phase 2] Awaiting Evolution (ID: {gen_id})...")
    winner_data = None
    max_wait = 600  # 10 minutes max for complex generations
    poll_interval = 5
    
    while time.time() - start < max_wait:
        try:
            status_res = requests.get(f"{API_URL}/api/v1/generate/{gen_id}", timeout=10)
            data = status_res.json()
            status = data.get('status', 'unknown')
            
            elapsed = int(time.time() - start)
            sys.stdout.write(f"\r   Status: {status.upper()}... ({elapsed}s elapsed)")
            sys.stdout.flush()
            
            if status == 'completed':
                winner_data = data
                print("\n   ✅ Generation completed!")
                break
            elif status == 'failed':
                print(f"\n❌ Generation Failed: {data.get('error', 'Unknown error')}")
                sys.exit(1)
            
            time.sleep(poll_interval)
            
        except Exception as e:
            print(f"\n⚠️ Poll error (retrying): {e}")
            time.sleep(poll_interval)
    
    if not winner_data:
        print(f"\n❌ Timeout: Generation took longer than {max_wait}s")
        sys.exit(1)

    # 3. The Audit
    print("\n🔬 [Phase 3] Running Agentic Inspection...")
    
    # A. Get Data
    # Try multiple possible field names for the code
    code = ""
    for field in ['winner_code', 'code', 'files', 'best_variant']:
        if field in winner_data:
            val = winner_data[field]
            if isinstance(val, dict):
                code = json.dumps(val)
            elif isinstance(val, str):
                code = val
            break
    
    # Also check nested structures
    if not code and 'population' in winner_data:
        pop = winner_data['population']
        if pop and len(pop) > 0:
            best = pop[0]
            if 'files' in best:
                code = json.dumps(best['files'])
    
    vision_score = winner_data.get('fitness_score', winner_data.get('score', 0))
    if isinstance(vision_score, float) and vision_score <= 1:
        vision_score = int(vision_score * 100)
    
    if verbose:
        print(f"\n   📄 Code sample (first 500 chars):")
        print(f"   {code[:500]}...")
    
    # B. Run Static Analysis
    dna_report = analyze_code_dna(code)
    
    # C. Run Extended Checks
    bonus_score, bonus_passed = extended_quality_checks(code)
    
    # D. Calculate Final Quality Score (FQS)
    # Formula: 40% Vision Score + 60% Code DNA Score
    dna_score = max(0, min(100, dna_report['score'] + bonus_score + 50))  # Normalize to 0-100
    final_score = (vision_score * 0.4) + (dna_score * 0.6)

    # ---------------------------------------------------------
    # FINAL REPORT CARD
    # ---------------------------------------------------------
    print("\n" + "="*60)
    print(f"📊 HUSHH QUALITY REPORT CARD")
    print("="*60)
    print(f"🆔 Generation ID: {gen_id}")
    print(f"⏱️ Time Taken:    {int(time.time()-start)}s")
    print("-" * 60)
    
    print(f"\n👁️  VISION AGENT SCORE:  {vision_score}/100")
    print(f"   (Based on Gemini Screenshot Analysis)")
    
    print(f"\n🧬 CODE DNA SCORE:      {dna_score}/100")
    if dna_report['passed']:
        print(f"   ✅ Passed: {', '.join(dna_report['passed'])}")
    if bonus_passed:
        print(f"   ⭐ Bonus:  {', '.join(bonus_passed)}")
    if dna_report['issues']:
        print(f"   ⚠️ Issues: {', '.join(dna_report['issues'])}")
    else:
        print(f"   ✅ CLEAN CODE DETECTED")

    print("-" * 60)
    print(f"🏆 FINAL QUALITY SCORE: {int(final_score)}/100")
    
    # Determine status
    if final_score >= 85:
        print("\n✅ STATUS: PASSED (WORLD CLASS STANDARD)")
        print("   🎉 This code is ready for production!")
        return 0
    elif final_score >= 70:
        print("\n⚠️ STATUS: ACCEPTABLE (NEEDS POLISH)")
        print("   💡 Suggestion: Improve the Code DNA patterns.")
        return 0
    else:
        print("\n❌ STATUS: FAILED (NEEDS OPTIMIZATION)")
        print("   Action: Tweak 'coder.py' system prompt or 'judge.py' criteria.")
        return 1

def main():
    parser = argparse.ArgumentParser(
        description='Hushh QA Agent - Automated Quality Testing',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  python qa_agent.py --prompt "Build a dark mode crypto dashboard"
  python qa_agent.py --prompt "Create a luxury hotel landing page" --verbose
  python qa_agent.py --prompt "Build a SaaS pricing page" --user "test-user"
        """
    )
    parser.add_argument(
        '--prompt', 
        type=str, 
        default="Build a futuristic dashboard with glass cards", 
        help='Prompt to test'
    )
    parser.add_argument(
        '--user', 
        type=str, 
        default=None,  # Will generate a UUID if not provided
        help='User ID for the generation (must be a valid UUID)'
    )
    parser.add_argument(
        '--verbose', 
        action='store_true', 
        help='Show verbose output including code samples'
    )
    args = parser.parse_args()
    
    # Generate a UUID if user not provided
    user_id = args.user if args.user else str(uuid.uuid4())
    exit_code = run_audit(args.prompt, user_id, args.verbose)
    sys.exit(exit_code)

if __name__ == "__main__":
    main()
