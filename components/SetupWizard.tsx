
import React, { useState } from 'react';
import { Building2, School, ArrowRight, Save } from 'lucide-react';
import { Instituicao, Sala } from '../types';

export const SetupWizard: React.FC<{ onComplete: (inst: Instituicao, s: Sala) => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [inst, setInst] = useState<Instituicao>({ nome: '', morada: '' });
  const [sala, setSala] = useState<Sala>({
    id: 'sala-1',
    nome: '',
    capacidade: 15,
    educadora: '',
    auxiliar: '',
    cor: 'bg-amber-400'
  });

  return (
    <div className="min-h-screen bg-[#FDFCF0] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-white rounded-[3.5rem] shadow-2xl p-12 border-4 border-amber-50 animate-in slide-in-from-bottom-8 duration-500">
        
        <div className="flex items-center gap-4 mb-10">
          <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center font-black">
            {step}
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tighter">Configuração Inicial</h2>
        </div>

        {step === 1 ? (
          <div className="space-y-8">
            <div className="flex items-center gap-4 p-6 bg-amber-50 rounded-3xl border-2 border-amber-100">
              <Building2 className="w-8 h-8 text-amber-600" />
              <p className="text-sm font-bold text-amber-800">Vamos começar pelos dados da sua Instituição.</p>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nome da Instituição</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-200 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all"
                  value={inst.nome}
                  onChange={e => setInst({...inst, nome: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Morada Completa</label>
                <textarea 
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-amber-200 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all"
                  rows={3}
                  value={inst.morada}
                  onChange={e => setInst({...inst, morada: e.target.value})}
                />
              </div>
            </div>

            <button 
              disabled={!inst.nome || !inst.morada}
              onClick={() => setStep(2)}
              className="w-full bg-amber-400 hover:bg-amber-500 disabled:bg-slate-100 disabled:text-slate-300 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3"
            >
              PRÓXIMO PASSO <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center gap-4 p-6 bg-indigo-50 rounded-3xl border-2 border-indigo-100">
              <School className="w-8 h-8 text-indigo-600" />
              <p className="text-sm font-bold text-indigo-800">Agora, configure a sala que irá gerir.</p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2 col-span-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nome da Sala</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-200 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all"
                  placeholder="Ex: Sala das Estrelas"
                  value={sala.nome}
                  onChange={e => setSala({...sala, nome: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nome da Educadora</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-200 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all"
                  value={sala.educadora}
                  onChange={e => setSala({...sala, educadora: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nome da Auxiliar</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-200 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all"
                  value={sala.auxiliar}
                  onChange={e => setSala({...sala, auxiliar: e.target.value})}
                />
              </div>
            </div>

            <button 
              disabled={!sala.nome || !sala.educadora}
              onClick={() => onComplete(inst, sala)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3"
            >
              FINALIZAR SETUP <Save className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
