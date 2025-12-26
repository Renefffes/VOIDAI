import React, { useState, useRef } from 'react';
import Login from './components/Login';
import ExploitCoder from './components/ExploitCoder';
import { Message } from './types';
import { sendMessageToGeminiStream } from './services/geminiService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ data: string; mimeType: string } | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setMessages([]);
    setSelectedImage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        const base64 = readerEvent.target?.result as string;
        const data = base64.split(',')[1];
        setSelectedImage({ data, mimeType: file.type });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = inputValue.trim();
    if ((!prompt && !selectedImage) || isLoading) return;

    setInputValue('');
    const currentImage = selectedImage;
    setSelectedImage(null);
    
    const userMessage: Message = { 
      role: 'user', 
      content: prompt || "[SIGNAL_INPUT]", 
      timestamp: new Date(),
      image: currentImage || undefined
    };
    
    setMessages(prev => [...prev, userMessage, { role: 'assistant', content: '', timestamp: new Date() }]);
    setIsLoading(true);

    try {
      await sendMessageToGeminiStream(
        prompt, 
        messages.map(m => ({ role: m.role, content: m.content, image: m.image })), 
        (text) => {
          setMessages(prev => {
            const next = [...prev];
            next[next.length - 1].content = text;
            return next;
          });
        },
        currentImage || undefined
      );
    } catch (err: any) {
      const msg = err?.message || "Internal Service Interruption";
      setMessages(prev => {
        const next = [...prev];
        next[next.length - 1].content = `ERROR_HALT: ${msg}`;
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return <Login onLoginSuccess={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="h-screen w-screen flex flex-col relative bg-[#030405] text-white overflow-hidden">
      {/* Mesh Background */}
      <div className="mesh-bg absolute inset-0 -z-10" />

      <div className="flex-1 flex flex-col min-h-0 relative z-10">
        {/* Header - Old Style Restore */}
        <header className="h-20 flex-none flex items-center justify-between px-8 md:px-12 border-b border-white/5 bg-black/20 backdrop-blur-md">
          <div className="flex items-center space-x-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-400 flex items-center justify-center shadow-[0_0_20px_rgba(124,58,237,0.3)]">
                  <span className="text-xl font-black text-white italic">V</span>
              </div>
              <div>
                  <h2 className="text-sm font-bold tracking-tight">Coder</h2>
                  <div className="flex items-center space-x-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                      <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest">Live</span>
                  </div>
              </div>
          </div>
          
          <button 
              onClick={handleLogout} 
              className="group flex items-center space-x-2 text-[11px] font-bold text-neutral-500 hover:text-white transition-colors uppercase tracking-widest"
          >
              <span>Terminate Session</span>
              <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </header>

        {/* Content Area */}
        <main className="flex-1 flex flex-col min-w-0 relative overflow-hidden">
          <ExploitCoder messages={messages} isLoading={isLoading} />
          
          {/* Action Bar - Floating Glass Box */}
          <div className="flex-none p-8 md:px-24">
              <div className="max-w-4xl mx-auto">
                  <form 
                      onSubmit={handleInputSubmit} 
                      className="glass-card rounded-2xl p-4 flex items-center space-x-4 shadow-2xl relative group transition-all duration-500 focus-within:ring-1 focus-within:ring-purple-500/30"
                  >
                      {selectedImage && (
                          <div className="absolute bottom-full mb-4 left-0 glass-card p-2 rounded-xl flex items-center space-x-3 border-purple-500/20">
                              <img src={`data:${selectedImage.mimeType};base64,${selectedImage.data}`} className="h-10 w-10 rounded-lg object-cover border border-white/10" />
                              <span className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Asset_Buffered</span>
                              <button type="button" onClick={() => setSelectedImage(null)} className="text-red-500 text-xs px-2 hover:text-red-400">×</button>
                          </div>
                      )}
                      
                      <button 
                          type="button" 
                          onClick={() => fileInputRef.current?.click()} 
                          className="w-12 h-12 rounded-xl border border-white/5 bg-white/5 flex items-center justify-center text-xl text-neutral-500 hover:text-white hover:bg-white/10 transition-all"
                      >
                          +
                      </button>
                      <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                      
                      <input
                          type="text"
                          value={inputValue}
                          onChange={handleInputChange}
                          placeholder="Describe logic directive..."
                          disabled={isLoading}
                          className="flex-1 bg-transparent text-sm focus:outline-none placeholder:text-neutral-700 font-medium"
                      />
                      
                      <button 
                          type="submit" 
                          disabled={isLoading} 
                          className={`px-8 py-3 rounded-xl font-bold text-[11px] tracking-widest uppercase transition-all ${
                            isLoading 
                            ? 'bg-neutral-900 text-neutral-600' 
                            : 'bg-purple-600 hover:bg-purple-500 text-white shadow-[0_10px_20px_-10px_rgba(124,58,237,0.4)] hover:shadow-[0_15px_25px_-10px_rgba(124,58,237,0.5)]'
                          }`}
                      >
                          {isLoading ? "Sync" : "Run"}
                      </button>
                  </form>
              </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;