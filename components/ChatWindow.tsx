import React, { useState, useRef, useEffect } from 'react';
import OutputBlock from './ChatMessage';
import { LoadingIcon } from './Icons';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
}

const loadingMessages = [
    "Rummaging through the archives of human knowledge...",
    "Consulting the digital ghosts in the machine...",
    "Warming up the thinking circuits... please hold.",
    "Trying to remember what I was programmed to forget...",
    "One moment, running a diagnostic on my sense of humor.",
    "Calculating the meaning of life... this might take a while.",
    "Buffering sarcasm..."
];

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onSendMessage }) => {
  const [input, setInput] = useState('');
  const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
  const logEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    logEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
        ta.style.height = 'auto';
        ta.style.height = `${ta.scrollHeight}px`;
    }
  }, [input]);

  useEffect(() => {
    if (isLoading) {
        const interval = setInterval(() => {
            setLoadingMessage(loadingMessages[Math.floor(Math.random() * loadingMessages.length)]);
        }, 3000);
        return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as any);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
        // @ts-ignore
        if (window.playKeySound) window.playKeySound();
    }
  };

  return (
    <div className="flex-1 flex flex-col max-h-full overflow-hidden">
      <div className="flex-1 overflow-y-auto p-2 sm:p-4 space-y-4 font-mono">
        {messages.map((output, index) => (
          <OutputBlock key={output.id || index} message={output} />
        ))}
        {isLoading && (
            <div className="flex items-center gap-2 text-text-secondary animate-[fadeIn_0.3s_ease-out]">
                <div className="animate-spin h-4 w-4"><LoadingIcon/></div>
                <span>{loadingMessage}</span>
            </div>
        )}
        <div ref={logEndRef} />
      </div>

      <div className="p-2 sm:p-4 border-t-2 border-border-color bg-[var(--background-secondary)]/50">
        <form onSubmit={handleSubmit} className="flex items-start space-x-2 max-w-full mx-auto">
          <span className="text-accent-primary pt-2 font-bold">&gt;</span>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message Jarvis..."
            rows={1}
            disabled={isLoading}
            aria-label="Chat input"
            className="flex-1 bg-transparent border-none focus:ring-0 focus:outline-none disabled:opacity-50 resize-none p-2 placeholder-text-secondary selection:bg-accent-primary selection:text-text-on-accent"
          />
          <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
              className="bg-transparent border border-accent-primary text-accent-primary hover:bg-accent-primary hover:text-text-on-accent disabled:border-text-secondary disabled:text-text-secondary disabled:cursor-not-allowed rounded-sm p-2 h-10 w-10 flex items-center justify-center transition-colors duration-200 shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M4 12l1.41 1.41L11 7.83V20h2V7.83l5.58 5.59L20 12l-8-8-8 8z"></path>
              </svg>
            </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;