import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import Login from './components/Login';
import { useChat } from './hooks/useChat';
import { supabase, supabaseConfigError } from './services/supabase';
import { geminiConfigError } from './services/geminiClient';

interface User {
  id: string;
  email?: string;
}

const ConfigErrorDisplay: React.FC<{ errors: string[] }> = ({ errors }) => (
    <div className="h-full w-full bg-[var(--background-primary)]/95 text-text-primary flex flex-col items-center justify-center font-mono p-4">
        <div className="w-full max-w-2xl p-4 border-2 border-red-500/50 bg-[var(--background-secondary)]/80">
            <h2 className="text-xl text-red-400 mb-4" style={{ fontFamily: "'VT323', monospace" }}>
                // SYSTEM CONFIGURATION ERROR //
            </h2>
            <p className="text-text-secondary mb-3">
                The application cannot start because required environment variables are missing.
            </p>
            <div className="text-red-400 space-y-1 text-sm bg-black/20 p-3 rounded-sm">
                {errors.map((error, i) => <p key={i}>- {error}</p>)}
            </div>
            <p className="text-text-secondary mt-4 text-xs">
                Please contact the system administrator to configure the deployment environment. The application will not function until these variables are set.
            </p>
        </div>
    </div>
);


const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  // Gemini API is essential for the app to function. This is a fatal error.
  if (geminiConfigError) {
    return <ConfigErrorDisplay errors={[geminiConfigError]} />;
  }

  // Supabase is for user authentication, which is optional. The app can run in guest mode.
  const isSupabaseConfigured = !supabaseConfigError;

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoadingSession(false);
      return;
    }

    const getInitialSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
      setIsLoadingSession(false);
    };

    getInitialSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        if (!session) {
          setIsGuest(false);
        }
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, [isSupabaseConfigured]);

  const handleLogout = useCallback(async () => {
    if (user && supabase) {
      await supabase.auth.signOut();
    }
    setIsGuest(false);
    setUser(null);
  }, [user]);
  
  const {
    messages,
    isLoading,
    sendMessage,
    clearChat,
  } = useChat();

  if (isLoadingSession) {
    return null;
  }

  if (!user && !isGuest) {
    return (
      <div className="h-full w-full bg-[var(--background-primary)]/95 text-text-primary flex flex-col font-mono overflow-hidden">
        <Login onGuestLogin={() => setIsGuest(true)} supabaseDisabled={!isSupabaseConfigured} />
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[var(--background-primary)]/95 text-text-primary flex flex-col font-mono overflow-hidden">
        <Header 
          user={user}
          onLogout={handleLogout}
          onClearChat={clearChat}
        />
        <main className="flex-1 overflow-hidden">
            <ChatWindow
              messages={messages}
              isLoading={isLoading}
              onSendMessage={sendMessage}
            />
        </main>
    </div>
  );
};

export default App;