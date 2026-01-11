import resources from "../../resources/resources";

// Storage key for post-auth redirect
const REDIRECT_STORAGE_KEY = 'hushh_auth_redirect';

// Use Supabase OAuth flow for Google sign-in.
// Optional redirectPath parameter allows modules to specify where to go after auth
export default async function googleSignIn(redirectPath?: string) {
  try {
    const supabase = resources.config.supabaseClient;
    if (!supabase) {
      console.error("Supabase client is not initialized");
      return;
    }

    // Use provided redirectPath, or check URL params, or use default
    let finalRedirectPath = redirectPath;
    if (!finalRedirectPath) {
      const currentParams = new URLSearchParams(window.location.search);
      finalRedirectPath = currentParams.get('redirect') || undefined;
    }
    
    // Store redirect path in localStorage (most reliable for OAuth flows)
    if (finalRedirectPath) {
      localStorage.setItem(REDIRECT_STORAGE_KEY, finalRedirectPath);
      console.info('[Hushh][GoogleSignIn] Stored redirect path:', finalRedirectPath);
    }
    
    let redirectTo = resources.config.redirect_url || `${window.location.origin}/auth/callback`;
    
    // Also append to URL as backup (may not survive PKCE code exchange)
    if (finalRedirectPath) {
      redirectTo = `${window.location.origin}/auth/callback?redirect=${encodeURIComponent(finalRedirectPath)}`;
    }

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: { access_type: "offline", prompt: "consent" },
      },
    });

    if (error) {
      console.error("Supabase Google sign-in failed:", error);
      return;
    }

    if (data?.url) {
      window.location.assign(data.url);
    }
  } catch (error) {
    console.error("Supabase Google Sign-In failed:", error);
  }
}
