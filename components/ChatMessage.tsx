import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Message, Role } from '../types';
import { CopyIcon, CheckIcon, LoadingIcon } from './Icons';

interface OutputBlockProps {
  message: Message;
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(text);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="absolute top-1 right-1 p-1 rounded-sm bg-[var(--background-secondary)]/50 hover:bg-[var(--border-color)] text-text-secondary hover:text-text-primary transition-all duration-200 opacity-0 group-hover:opacity-100"
            aria-label={isCopied ? "Copied" : "Copy"}
        >
            {isCopied ? <CheckIcon className="w-3 h-3 text-system-text" /> : <CopyIcon className="w-3 h-3" />}
        </button>
    );
}

const OutputBlock: React.FC<OutputBlockProps> = ({ message }) => {
  const renderContent = () => {
    if (!message) return null;

    switch (message.role) {
      case Role.User:
        return (
          <div className="flex gap-2">
            <span className="text-accent-primary select-none">$</span>
            <p className="whitespace-pre-wrap break-words">{message.text}</p>
          </div>
        );

      case Role.Agent:
        return (
          <div className="relative group">
            <div className="flex gap-2">
              <span className="text-cyan-400 select-none">JARVIS:</span>
              <div className="prose prose-sm prose-invert max-w-none break-words prose-p:my-0 prose-pre:my-1 prose-pre:bg-[var(--background-secondary)] prose-pre:p-2 prose-pre:rounded-sm prose-code:bg-[var(--border-color)] prose-code:text-accent-primary prose-code:px-1 prose-code:py-0.5 prose-code:rounded-sm">
                {message.text ? (
                   <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.text}
                   </ReactMarkdown>
                ) : (
                  <div className="flex items-center gap-1">
                    <div className="animate-spin h-4 w-4"><LoadingIcon/></div>
                    <span>Thinking...</span>
                  </div>
                )}
              </div>
            </div>
            {message.functionCall && (
              <div className="text-slate-400 mt-1 pl-4 border-l-2 border-slate-700 ml-8">
                  <p className="text-xs font-semibold">Tool Call: {message.functionCall.name}</p>
                  <pre className="text-xs bg-slate-800/80 p-2 rounded-md mt-1 overflow-x-auto">
                      <code>{JSON.stringify(message.functionCall.args, null, 2)}</code>
                  </pre>
              </div>
            )}
            {!message.functionCall && message.text && <CopyButton text={message.text} />}
          </div>
        );

      case Role.System:
        if (message.functionResponse) {
          return (
            <div className="text-slate-400 mt-1 pl-4 border-l-2 border-slate-700 ml-8 group relative">
                <p className="text-xs font-semibold">Tool Response: {message.functionResponse.name}</p>
                <pre className="text-xs bg-slate-800/80 p-2 rounded-md mt-1 overflow-x-auto">
                    <code>{JSON.stringify(message.functionResponse.response, null, 2)}</code>
                </pre>
                <CopyButton text={JSON.stringify(message.functionResponse.response, null, 2)} />
            </div>
          );
        }
        return null;
      
      case Role.Status:
        return (
            <div className="flex items-center gap-2 text-text-secondary">
                <div className="animate-spin h-4 w-4"><LoadingIcon/></div>
                <span>{message.text}</span>
            </div>
        )

      default:
        return null;
    }
  };

  return <div className="animate-[fadeIn_0.3s_ease-out]">{renderContent()}</div>;
};

export default OutputBlock;