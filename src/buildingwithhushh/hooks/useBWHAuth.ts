/**
 * BuildingWithHushh Auth Hook
 * REUSES existing authentication services from src/services/authentication
 * Just wraps them with BWH-specific logic (redirect, event tracking)
 */

import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import config from '../../resources/config/config';
import { BWH_CONSTANTS } from '../core/constants';
import { BWHUser, BWHAuthState } from '../core/types';
import { trackBWHEvent } from '../services/trackEvent';

// Import existing auth services - REUSING, not rewriting!
import googleSignIn from '../../services/authentication/googleSignIn';
import appleSignIn from '../../services/authentication/appleSignIn';

export const useBWHAuth = () => {
  const navigate = useNavigate();
  
  const [authState, setAuthState] = useState<BWHAuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    error: null,
  });

  // Check session on mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        const supabase = config.supabaseClient;
        if (!supabase) {
          setAuthState(prev => ({ ...prev, isLoading: false, error: 'Supabase not initialized' }));
          return;
        }

        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (error) {
          setAuthState(prev => ({ ...prev, isLoading: false, error: error.message }));
          return;
        }

        if (session?.user) {
          const bwhUser: BWHUser = {
            id: session.user.id,
            email: session.user.email || '',
            fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            avatarUrl: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
            createdAt: new Date(session.user.created_at),
            lastSignInAt: session.user.last_sign_in_at ? new Date(session.user.last_sign_in_at) : undefined,
          };

          setAuthState({
            user: bwhUser,
            isLoading: false,
            isAuthenticated: true,
            error: null,
          });
        } else {
          setAuthState({
            user: null,
            isLoading: false,
            isAuthenticated: false,
            error: null,
          });
        }
      } catch (err) {
        setAuthState(prev => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : 'Unknown error',
        }));
      }
    };

    checkSession();

    // Listen for auth state changes
    const supabase = config.supabaseClient;
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const bwhUser: BWHUser = {
            id: session.user.id,
            email: session.user.email || '',
            fullName: session.user.user_metadata?.full_name || session.user.user_metadata?.name,
            avatarUrl: session.user.user_metadata?.avatar_url || session.user.user_metadata?.picture,
            createdAt: new Date(session.user.created_at),
            lastSignInAt: session.user.last_sign_in_at ? new Date(session.user.last_sign_in_at) : undefined,
          };

          setAuthState({
            user: bwhUser,
            isLoading: false,
            isAuthenticated: true,
            error: null,
          });

          // Track sign-in event
          await trackBWHEvent({
            userId: session.user.id,
            eventType: BWH_CONSTANTS.EVENTS.USER_SIGNED_IN,
            eventData: {
              provider: session.user.app_metadata?.provider || 'unknown',
              email: session.user.email,
            },
          });
        } else if (event === 'SIGNED_OUT') {
          setAuthState({
            user: null,
            isLoading: false,
            isAuthenticated: false,
            error: null,
          });
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  /**
   * Sign in with Google
   * REUSES existing googleSignIn service, passes BWH redirect path directly
   */
  const handleGoogleSignIn = useCallback(async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Pass the redirect path directly to googleSignIn - no URL manipulation needed!
      await googleSignIn(BWH_CONSTANTS.ROUTES.DASHBOARD);
    } catch (err) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Google sign-in failed',
      }));
    }
  }, []);

  /**
   * Sign in with Apple
   * REUSES existing appleSignIn service, passes BWH redirect path directly
   */
  const handleAppleSignIn = useCallback(async () => {
    try {
      setAuthState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Pass the redirect path directly to appleSignIn - no URL manipulation needed!
      await appleSignIn(BWH_CONSTANTS.ROUTES.DASHBOARD);
    } catch (err) {
      setAuthState(prev => ({
        ...prev,
        isLoading: false,
        error: err instanceof Error ? err.message : 'Apple sign-in failed',
      }));
    }
  }, []);

  /**
   * Sign out
   */
  const handleSignOut = useCallback(async () => {
    try {
      const supabase = config.supabaseClient;
      if (!supabase) return;

      // Track sign out event before signing out
      if (authState.user) {
        await trackBWHEvent({
          userId: authState.user.id,
          eventType: BWH_CONSTANTS.EVENTS.USER_SIGNED_OUT,
        });
      }

      await supabase.auth.signOut();
      navigate(BWH_CONSTANTS.ROUTES.LANDING);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  }, [authState.user, navigate]);

  return {
    ...authState,
    handleGoogleSignIn,
    handleAppleSignIn,
    handleSignOut,
  };
};

export default useBWHAuth;
