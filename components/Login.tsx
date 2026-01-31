
import React, { useState } from 'react';
import { Lock, User, Rocket, AlertCircle } from 'lucide-react';
import { UserRole } from '../types';

export const Login: React.FC<{ onLogin: (role: UserRole, user: string) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'Bela70' && password === 'Bela70') {
      onLogin('EDUCADORA', 'Bela Alexandra');
    } else if (username === 'Diretora' && password === 'Admin2025') {
      onLogin('DIRECTORA', 'Direção Pedagógica');
    } else {
      setError('Credenciais incorretas. Tente novamente.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF0] flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8 animate-in fade-in zoom-in-95 duration-500">
        <div className="text-center space-y-4">
          <div className="w-24 h-24 bg-amber-400 rounded-[2.5rem] flex items-center justify-center text-white mx-auto shadow-2xl rotate-3">
            <Rocket className="w-12 h-12" />
          </div>
          <div>
            <h1 className="text-4xl font-black text-slate-800 tracking-tighter">Exploradores</h1>
            <p className="text-amber-600 font-bold uppercase tracking-widest text-xs">Gestão Pedagógica</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="bg-white p-10 rounded-[3rem] shadow-2xl border-4 border-amber-50 space-y-6">
          {error && (
            <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold animate-shake">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Utilizador</label>
            <div className="relative">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
              <input 
                type="text" 
                className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-200 rounded-2xl py-4 pl-14 pr-6 outline-none font-bold text-slate-700 transition-all"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Password</label>
            <div className="relative">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
              <input 
                type="password" 
                className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-200 rounded-2xl py-4 pl-14 pr-6 outline-none font-bold text-slate-700 transition-all"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-amber-400 hover:bg-amber-500 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-amber-100 transition-all hover:scale-[1.02] active:scale-95"
          >
            ENTRAR NO SISTEMA
          </button>
        </form>
        
        <p className="text-center text-slate-400 text-xs font-bold">
          Dificuldades no acesso? Contacte o suporte técnico.
        </p>
      </div>
    </div>
  );
};
