
import React, { useEffect, useRef } from 'react';
import { Message } from '../types';

interface StudioCoderProps {
  messages: Message[];
  isLoading: boolean;
}

const StudioCoder: React.FC<StudioCoderProps> = ({ messages, isLoading }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on content updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isLoading]);

  const renderContent = (content: string) => {
    if (!content) return null;
    
    // Improved regex to handle incomplete code blocks during streaming
    const parts = content.split(/(```lua|```)/g);
    let isCode = false;

    return parts.map((part, i) => {
      if (part === '```lua') {
        isCode = true;
        return null;
      }
      if (part === '```') {
        isCode = false;
        return null;
      }

      if (isCode) {
        return (
          <div key={i} className="my-6 relative group">
            <div className="absolute -inset-y-2 -inset-x-4 bg-white/[0.02] rounded-xl border border-white/5 pointer-events-none" />
            <div className="flex items-center justify-between mb-2 relative px-1">
              <span className="text-[10px] tracking-[0.3em] text-neutral-500 uppercase">Luau Scripting Engine</span>
              <button 
                onClick={() => navigator.clipboard.writeText(part.trim())}
                className="text-[9px] tracking-widest text-neutral-600 hover:text-white transition-colors uppercase border border-white/5 px-2 py-1 rounded bg-black/40"
              >
                Copy Raw
              </button>
            </div>
            <pre className="mono text-sm text-blue-100/90 leading-relaxed overflow-x-auto p-4 bg-black/20 rounded-lg border border-white/5 scrollbar-thin scrollbar-thumb-neutral-800">
              <code>{part.trim()}</code>
            </pre>
          </div>
        );
      }

      return part.trim() ? (
        <p key={i} className="text-sm leading-relaxed text-neutral-400 mb-4 tracking-wide whitespace-pre-wrap">
          {part}
        </p>
      ) : null;
    });
  };

  return (
    <div className="flex flex-col h-full w-full overflow-hidden relative">
      <div 
        ref={scrollRef}
        className="flex-grow overflow-y-auto px-8 py-8 space-y-12 scroll-smooth scrollbar-thin scrollbar-thumb-white/5"
      >
        {messages.length === 0 && !isLoading && (
          <div className="h-full flex flex-col items-center justify-center opacity-20">
            <svg className="w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <p className="text-[10px] tracking-[0.5em] uppercase">Void Luau Interface Initialized</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex flex-col animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center space-x-3 mb-2">
              <span className={`text-[9px] tracking-[0.4em] uppercase ${msg.role === 'user' ? 'text-neutral-500 order-2 ml-3' : 'text-blue-400'}`}>
                {msg.role === 'user' ? 'Operator' : 'Void AI'}
              </span>
              <div className={`w-1 h-1 rounded-full ${msg.role === 'user' ? 'bg-neutral-700' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'}`} />
            </div>
            
            <div className={`max-w-[90%] ${msg.role === 'user' ? 'text-right' : 'text-left w-full'}`}>
              {msg.role === 'user' ? (
                <p className="text-sm tracking-wide text-white/90 bg-white/5 px-5 py-3 rounded-2xl inline-block border border-white/5">
                  {msg.content}
                </p>
              ) : (
                <div className="w-full">
                  {renderContent(msg.content)}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={anchorRef} className="h-1" />
      </div>
    </div>
  );
};

export default StudioCoder;
