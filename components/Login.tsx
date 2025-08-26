import React, { useState, useEffect } from 'react';
import { GoogleIcon } from './Icons';
import { supabase } from '../services/supabase';

const GUEST_SESSION_LIMIT = 2;

interface LoginProps {
    onGuestLogin: () => void;
    supabaseDisabled?: boolean;
}

const Login: React.FC<LoginProps> = ({ onGuestLogin, supabaseDisabled = false }) => {
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [guestUses, setGuestUses] = useState(0);
  
  useEffect(() => {
    // Check for OAuth errors
    if (window.location.hash.includes('error')) {
      const params = new URLSearchParams(window.location.hash.substring(1));
      const errorDescription = params.get('error_description');
      setError(`// Error: ${errorDescription?.replace(/_/g, ' ') || 'Unknown authentication error.'}`);
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    
    // Check for guest sessions
    try {
        const storedUses = localStorage.getItem('jarvis-ai-guest-uses');
        setGuestUses(storedUses ? parseInt(storedUses, 10) : 0);
    } catch (e) { console.error("Could not read from localStorage", e); }

  }, []);

  const handleGoogleSignIn = async () => {
    if (supabaseDisabled || !supabase) return;
    setError(''); setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin },
      });
      if (error) throw error;
    } catch (err: any) {
       setError(`// Error: ${err.message || 'An unknown error occurred.'}`);
       setIsLoading(false);
    }
  };

  const handleGuestLogin = () => {
    if (guestUses < GUEST_SESSION_LIMIT) {
        const newUses = guestUses + 1;
        try { localStorage.setItem('jarvis-ai-guest-uses', newUses.toString()); }
        catch (e) { console.error("Could not write to localStorage", e); }
        setGuestUses(newUses);
        onGuestLogin();
    }
  };
  
  const guestSessionsLeft = GUEST_SESSION_LIMIT - guestUses;
  const commandButtonClasses = "w-full text-left p-2 hover:bg-accent-primary hover:text-text-on-accent transition-colors duration-150 focus:outline-none focus:bg-accent-primary focus:text-text-on-accent disabled:text-text-secondary disabled:hover:bg-transparent";

  return (
    <div className="flex-1 flex items-center justify-center font-mono p-4 text-text-primary">
      <div className="w-full max-w-md">
          <div className="p-4 sm:p-6 border-2 border-border-color bg-[var(--background-secondary)]/80 backdrop-blur-sm">
            <div style={{ fontFamily: "'VT323', monospace" }} className="text-2xl text-system-text mb-4 text-center">
              <p>Jarvis AI | Identify Yourself, Human</p>
            </div>
            
            <div>
                {error && <p className="text-red-400 text-sm my-4">{error}</p>}
                
                {supabaseDisabled && (
                    <p className="text-yellow-400 text-xs my-4 text-center">
                        // User authentication is currently unavailable due to a system configuration issue.
                    </p>
                )}

                <div className="space-y-2 mt-4">
                    <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        disabled={isLoading || supabaseDisabled}
                        className={commandButtonClasses}
                    >
                        <GoogleIcon className="w-4 h-4 inline-block mr-2 -mt-1"/>
                        {isLoading ? '...CONNECTING TO GOOGLE' : '> Authenticate with Google'}
                    </button>
                    
                    <button
                        type="button"
                        onClick={handleGuestLogin}
                        disabled={guestSessionsLeft <= 0}
                        className={commandButtonClasses}
                    >
                        {'>'} Continue as Guest
                    </button>
                </div>
                <p className="text-text-secondary text-xs mt-4">
                  // Guest sessions left: {guestSessionsLeft}
                </p>
            </div>
          </div>
        </div>
    </div>
  );
};

export default Login;