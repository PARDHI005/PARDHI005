import React from 'react';

// In older versions of Supabase, the User type might not be exported.
// A minimal interface is defined for compatibility.
interface User {
  id:string;
  email?: string;
}

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  onClearChat: () => void;
}

const CommandButton: React.FC<{ onClick: () => void; label: string; active?: boolean }> = ({ onClick, label, active = false }) => (
  <button 
    onClick={onClick}
    className={`px-2 py-1 text-sm transition-colors duration-200 ${active ? 'bg-accent-primary text-text-on-accent' : 'text-accent-primary hover:bg-accent-primary hover:text-text-on-accent'}`}
    aria-label={`${label} command`}
  >
    [{label}]
  </button>
);


const Header: React.FC<HeaderProps> = ({ user, onLogout, onClearChat }) => {
  return (
    <header className="bg-transparent p-2 z-10 flex items-center justify-between gap-4 text-sm flex-shrink-0 border-b-2 border-border-color">
      <div className="flex items-center gap-2 truncate">
        <span className="text-text-secondary hidden sm:inline">USER:</span>
        <span className="font-bold text-text-primary truncate">{user ? user.email : "GUEST"}</span>
      </div>

      <div className="flex items-center justify-end gap-1 sm:gap-2">
        <CommandButton onClick={onClearChat} label="CLEAR CHAT" />
        <CommandButton onClick={onLogout} label="LOGOUT" />
      </div>
    </header>
  );
};

export default Header;