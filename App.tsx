import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ChatWindow from './components/ChatWindow';
import Login from './components/Login';
import { useChat } from './hooks/useChat';
import { supabase } from './services/supabase';

interface User {
  id: string;
  email?: string;
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [isLoadingSession, setIsLoadingSession] = useState(true);

  useEffect(() => {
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
  }, []);

  const handleLogout = useCallback(async () => {
    if (user) {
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
        <Login onGuestLogin={() => setIsGuest(true)} />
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