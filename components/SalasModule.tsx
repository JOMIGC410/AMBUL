
import React from 'react';
import { School, User, Users, MapPin } from 'lucide-react';
import { Instituicao, Sala } from '../types';

export const SalasModule: React.FC<{ instituicao: Instituicao, sala: Sala }> = ({ instituicao, sala }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700">
      <header className="space-y-2">
        <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Gestão de Salas</h2>
        <p className="text-amber-600 font-bold uppercase tracking-widest text-xs">Visão Geral da Instituição</p>
      </header>

      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border-4 border-amber-50">
        <div className="flex items-center gap-6 mb-12">
           <div className="w-20 h-20 bg-amber-400 rounded-[2rem] flex items-center justify-center text-white shadow-xl rotate-3">
              <School className="w-10 h-10" />
           </div>
           <div>
              <h3 className="text-3xl font-black text-slate-800">{instituicao.nome}</h3>
              <p className="text-slate-400 flex items-center gap-2 font-bold italic">
                 <MapPin className="w-4 h-4" /> {instituicao.morada}
              </p>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <div className="p-10 bg-indigo-50 rounded-[3rem] border-4 border-indigo-100 space-y-6">
              <div className="flex justify-between items-start">
                 <h4 className="text-2xl font-black text-indigo-900">{sala.nome}</h4>
                 <span className="bg-indigo-600 text-white text-[10px] font-black px-4 py-1 rounded-full">ATIVA</span>
              </div>
              <div className="space-y-4">
                 <div className="flex items-center gap-4 text-indigo-700">
                    <User className="w-5 h-5" />
                    <span className="font-bold">Educadora: {sala.educadora}</span>
                 </div>
                 <div className="flex items-center gap-4 text-indigo-700">
                    <Users className="w-5 h-5" />
                    <span className="font-bold">Auxiliar: {sala.auxiliar}</span>
                 </div>
              </div>
           </div>

           <div className="p-10 bg-slate-50 rounded-[3rem] border-4 border-slate-100 flex items-center justify-center text-center">
              <div>
                 <PlusIcon className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                 <p className="text-slate-400 font-black uppercase text-xs">Adicionar Nova Sala</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M12 4v16m8-8H4" />
  </svg>
);
