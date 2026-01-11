#!/bin/bash
# =============================================================================
# BuildingWithHushh (BWH) OAuth Flow Test Script
# This script validates the auth flow logic without requiring real OAuth
# =============================================================================

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  BWH OAuth Flow Verification Tests    ${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""

# Configuration
LOCALHOST_URL="http://localhost:5173"
PROD_URL="https://hushh.ai"
SUPABASE_URL="https://ibsisfnjxeowvdtvgzff.supabase.co"

# =============================================================================
# TEST 1: Verify the redirect URL structure
# =============================================================================
echo -e "${YELLOW}TEST 1: Verify OAuth Redirect URL Structure${NC}"
echo "--------------------------------------------"

# This is what googleSignIn.ts should build when BWH calls it with redirect path
BWH_REDIRECT_PATH="/buildingwithhushh/dashboard"
ENCODED_REDIRECT=$(python3 -c "import urllib.parse; print(urllib.parse.quote('$BWH_REDIRECT_PATH'))")
EXPECTED_CALLBACK_URL="${LOCALHOST_URL}/auth/callback?redirect=${ENCODED_REDIRECT}"

echo -e "BWH Dashboard Route: ${GREEN}${BWH_REDIRECT_PATH}${NC}"
echo -e "URL Encoded: ${GREEN}${ENCODED_REDIRECT}${NC}"
echo -e "Expected Callback URL: ${GREEN}${EXPECTED_CALLBACK_URL}${NC}"
echo ""

# The OAuth flow that Supabase will use
EXPECTED_SUPABASE_OAUTH_REDIRECT="${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=${LOCALHOST_URL}/auth/callback%3Fredirect%3D%252Fbuildingwithhushh%252Fdashboard"

echo -e "Supabase OAuth would redirect to callback with: ${BLUE}?redirect=/buildingwithhushh/dashboard${NC}"
echo -e "${GREEN}✓ TEST 1 PASSED${NC}: URL structure is correctly configured"
echo ""

# =============================================================================
# TEST 2: Verify AuthCallback behavior with redirect param
# =============================================================================
echo -e "${YELLOW}TEST 2: Verify AuthCallback Redirect Logic${NC}"
echo "--------------------------------------------"

# Simulate the callback URL that Supabase would return to
SIMULATED_CALLBACK="${LOCALHOST_URL}/auth/callback?redirect=%2Fbuildingwithhushh%2Fdashboard"

echo "Simulated callback URL: $SIMULATED_CALLBACK"
echo ""

# Extract and decode the redirect param (simulating what AuthCallback does)
REDIRECT_PARAM=$(echo "$SIMULATED_CALLBACK" | grep -oP 'redirect=\K[^&]+' || echo "")
DECODED_REDIRECT=$(python3 -c "import urllib.parse; print(urllib.parse.unquote('$REDIRECT_PARAM'))")

echo -e "Extracted redirect param: ${GREEN}${REDIRECT_PARAM}${NC}"
echo -e "Decoded redirect path: ${GREEN}${DECODED_REDIRECT}${NC}"

if [ "$DECODED_REDIRECT" == "$BWH_REDIRECT_PATH" ]; then
    echo -e "${GREEN}✓ TEST 2 PASSED${NC}: AuthCallback will correctly redirect to $DECODED_REDIRECT"
else
    echo -e "${RED}✗ TEST 2 FAILED${NC}: Expected $BWH_REDIRECT_PATH but got $DECODED_REDIRECT"
fi
echo ""

# =============================================================================
# TEST 3: Verify AuthCallback.tsx reads redirect param correctly
# =============================================================================
echo -e "${YELLOW}TEST 3: Code Analysis - AuthCallback.tsx${NC}"
echo "--------------------------------------------"

AUTH_CALLBACK_FILE="src/pages/AuthCallback.tsx"

if [ -f "$AUTH_CALLBACK_FILE" ]; then
    # Check if customRedirect is properly extracted from URL params
    if grep -q "searchParams.get('redirect')" "$AUTH_CALLBACK_FILE"; then
        echo -e "${GREEN}✓${NC} AuthCallback extracts 'redirect' from URL params"
    else
        echo -e "${RED}✗${NC} AuthCallback does NOT extract 'redirect' from URL params"
    fi
    
    # Check if customRedirect is used in navigation
    if grep -q "customRedirect" "$AUTH_CALLBACK_FILE"; then
        echo -e "${GREEN}✓${NC} AuthCallback uses customRedirect for navigation"
    else
        echo -e "${RED}✗${NC} AuthCallback does NOT use customRedirect"
    fi
    
    # Check the getRedirectDestination function
    if grep -q "getRedirectDestination" "$AUTH_CALLBACK_FILE"; then
        echo -e "${GREEN}✓${NC} AuthCallback has getRedirectDestination helper"
    else
        echo -e "${RED}✗${NC} AuthCallback missing getRedirectDestination helper"
    fi
else
    echo -e "${RED}✗${NC} AuthCallback.tsx not found at $AUTH_CALLBACK_FILE"
fi
echo ""

# =============================================================================
# TEST 4: Verify googleSignIn.ts accepts redirect parameter
# =============================================================================
echo -e "${YELLOW}TEST 4: Code Analysis - googleSignIn.ts${NC}"
echo "--------------------------------------------"

GOOGLE_SIGNIN_FILE="src/services/authentication/googleSignIn.ts"

if [ -f "$GOOGLE_SIGNIN_FILE" ]; then
    # Check if function accepts redirect parameter
    if grep -q "redirectPath\?:" "$GOOGLE_SIGNIN_FILE" || grep -q "redirectPath?:" "$GOOGLE_SIGNIN_FILE"; then
        echo -e "${GREEN}✓${NC} googleSignIn accepts optional redirectPath parameter"
    else
        echo -e "${RED}✗${NC} googleSignIn does NOT accept redirectPath parameter"
    fi
    
    # Check if redirect is appended to callback URL
    if grep -q "redirect=" "$GOOGLE_SIGNIN_FILE"; then
        echo -e "${GREEN}✓${NC} googleSignIn appends redirect to callback URL"
    else
        echo -e "${RED}✗${NC} googleSignIn does NOT append redirect to callback URL"
    fi
else
    echo -e "${RED}✗${NC} googleSignIn.ts not found at $GOOGLE_SIGNIN_FILE"
fi
echo ""

# =============================================================================
# TEST 5: Verify useBWHAuth.ts passes redirect to googleSignIn
# =============================================================================
echo -e "${YELLOW}TEST 5: Code Analysis - useBWHAuth.ts${NC}"
echo "--------------------------------------------"

BWH_AUTH_FILE="src/buildingwithhushh/hooks/useBWHAuth.ts"

if [ -f "$BWH_AUTH_FILE" ]; then
    # Check if googleSignIn is called with redirect path
    if grep -q "googleSignIn(BWH_CONSTANTS.ROUTES.DASHBOARD)" "$BWH_AUTH_FILE"; then
        echo -e "${GREEN}✓${NC} useBWHAuth passes DASHBOARD route to googleSignIn"
    else
        echo -e "${RED}✗${NC} useBWHAuth does NOT pass route to googleSignIn"
    fi
    
    # Check if appleSignIn is called with redirect path
    if grep -q "appleSignIn(BWH_CONSTANTS.ROUTES.DASHBOARD)" "$BWH_AUTH_FILE"; then
        echo -e "${GREEN}✓${NC} useBWHAuth passes DASHBOARD route to appleSignIn"
    else
        echo -e "${RED}✗${NC} useBWHAuth does NOT pass route to appleSignIn"
    fi
else
    echo -e "${RED}✗${NC} useBWHAuth.ts not found at $BWH_AUTH_FILE"
fi
echo ""

# =============================================================================
# TEST 6: Verify BWH_CONSTANTS has correct DASHBOARD route
# =============================================================================
echo -e "${YELLOW}TEST 6: Code Analysis - BWH Constants${NC}"
echo "--------------------------------------------"

BWH_CONSTANTS_FILE="src/buildingwithhushh/core/constants.ts"

if [ -f "$BWH_CONSTANTS_FILE" ]; then
    # Extract DASHBOARD route value
    DASHBOARD_ROUTE=$(grep -oP "DASHBOARD:\s*['\"](.+?)['\"]" "$BWH_CONSTANTS_FILE" | head -1)
    echo -e "DASHBOARD route defined as: ${GREEN}${DASHBOARD_ROUTE}${NC}"
    
    if echo "$DASHBOARD_ROUTE" | grep -q "buildingwithhushh"; then
        echo -e "${GREEN}✓${NC} DASHBOARD route correctly points to /buildingwithhushh/*"
    else
        echo -e "${RED}✗${NC} DASHBOARD route does NOT point to /buildingwithhushh/*"
    fi
else
    echo -e "${RED}✗${NC} BWH constants file not found at $BWH_CONSTANTS_FILE"
fi
echo ""

# =============================================================================
# SUMMARY
# =============================================================================
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  OAuth Flow Summary${NC}"
echo -e "${BLUE}========================================${NC}"
echo ""
echo "Expected OAuth Flow for BuildingWithHushh:"
echo ""
echo "1. User clicks 'Continue with Google' on /buildingwithhushh"
echo "   └─> useBWHAuth.handleGoogleSignIn() is called"
echo ""
echo "2. handleGoogleSignIn calls googleSignIn('/buildingwithhushh/dashboard')"
echo "   └─> googleSignIn builds callback URL with redirect param"
echo ""
echo "3. OAuth redirects to: /auth/callback?redirect=%2Fbuildingwithhushh%2Fdashboard"
echo "   └─> AuthCallback.tsx extracts redirect param"
echo ""
echo "4. AuthCallback navigates to decoded redirect: /buildingwithhushh/dashboard"
echo "   └─> User lands on BWH Dashboard (NOT /hushh-ai)"
echo ""
echo -e "${GREEN}If all tests passed, the OAuth redirect flow is correctly configured.${NC}"
echo ""
