import React, { useState } from 'react';
import { AuthStatus } from '../types';

interface LoginProps {
  onLoginSuccess: () => void;
}

const SECRET_CODE = "voidbeta";

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<AuthStatus>(AuthStatus.IDLE);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.toLowerCase().trim() === SECRET_CODE) {
      setStatus(AuthStatus.SUCCESS);
      onLoginSuccess();
    } else {
      setStatus(AuthStatus.ERROR);
      setTimeout(() => setStatus(AuthStatus.IDLE), 1000);
      setCode('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#030405] p-6 selection:bg-purple-500/30 overflow-hidden relative">
      <div className="mesh-bg absolute inset-0 opacity-40" />
      
      <div className="w-full max-w-sm relative z-10">
        <div className="mb-16 space-y-3">
          <h1 className="text-sm font-black tracking-[0.5em] uppercase text-white/90">
            Void.Beta
          </h1>
          <div className="h-[2px] w-12 bg-gradient-to-r from-purple-500 to-transparent shadow-[0_0_8px_rgba(168,85,247,0.5)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-12">
          <div className="relative">
            <input
              type="password"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter Access Code"
              className={`w-full bg-transparent border-b ${
                status === AuthStatus.ERROR ? 'border-red-500' : 'border-white/10'
              } focus:border-purple-500/50 transition-all duration-700 py-4 text-sm tracking-[0.2em] focus:outline-none placeholder:text-neutral-800 placeholder:tracking-widest uppercase`}
              autoFocus
            />
            {status === AuthStatus.ERROR && (
              <span className="absolute left-0 -bottom-8 text-[9px] font-bold text-red-500 uppercase tracking-[0.2em] animate-pulse">
                Access_Denied: Invalid_Key
              </span>
            )}
          </div>

          <button 
            type="submit" 
            className="group flex items-center space-x-4 text-[10px] font-black tracking-[0.4em] text-neutral-500 hover:text-white transition-all duration-500 uppercase"
          >
            <span>Initialize Session</span>
            <span className="group-hover:translate-x-2 transition-transform duration-500 text-purple-500">→</span>
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;