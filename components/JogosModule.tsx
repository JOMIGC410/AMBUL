
import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Gamepad2, Sparkles, Loader2, List, ClipboardCheck, Trash2, Printer, Plus } from 'lucide-react';
import { JogoGerado } from '../types';

export const JogosModule: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [jogo, setJogo] = useState<JogoGerado | null>(null);
  const [inputs, setInputs] = useState({
    alunos: 10,
    objetos: 'Uma vassoura, cadeiras, papel recortado',
    objetivo: 'Coordenação e Equipa'
  });

  const inventarJogo = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Cria um jogo educativo para sala de aula (offline) com os seguintes parâmetros:
      Número de alunos: ${inputs.alunos}
      Objetos disponíveis: ${inputs.objetos}
      Foco pedagógico: ${inputs.objetivo}
      
      O jogo deve ser simples de explicar, seguro e envolvente.
      Retorna em formato JSON: { "titulo": "...", "objetivos": ["..."], "materiais": ["..."], "regras": ["..."], "variante": "..." }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING },
              objetivos: { type: Type.ARRAY, items: { type: Type.STRING } },
              materiais: { type: Type.ARRAY, items: { type: Type.STRING } },
              regras: { type: Type.ARRAY, items: { type: Type.STRING } },
              variante: { type: Type.STRING }
            }
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      setJogo(data);
    } catch (error) {
      console.error("Erro ao inventar jogo:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Jogos & Dinâmicas</h2>
          <p className="text-indigo-600 font-bold uppercase tracking-widest text-xs">Laboratório de Atividades Laranjinhas</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2 space-y-8">
           <section className="bg-white p-10 rounded-[3rem] shadow-2xl border-4 border-indigo-50 space-y-8">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                 <Sparkles className="w-6 h-6 text-indigo-500" /> Inventor de Jogos
              </h3>
              
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Nº de Alunos</label>
                    <input type="number" className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-100 rounded-2xl py-4 px-6 outline-none font-black text-slate-700 transition-all" value={inputs.alunos} onChange={e => setInputs({...inputs, alunos: parseInt(e.target.value)})} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Objetos que tenho na sala</label>
                    <textarea className="w-full bg-slate-50 border-2 border-transparent focus:border-indigo-100 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all" rows={3} placeholder="Cadeiras, cordas, balões..." value={inputs.objetos} onChange={e => setInputs({...inputs, objetos: e.target.value})} />
                 </div>
              </div>

              <button
                onClick={inventarJogo}
                disabled={loading || !inputs.objetos}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-300 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all flex items-center justify-center gap-3"
              >
                {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Gamepad2 className="w-6 h-6" />}
                CRIAR JOGO AGORA
              </button>
           </section>

           <section className="bg-white p-8 rounded-[3rem] border-4 border-slate-50 shadow-xl">
              <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-6 ml-2">Exemplos Rápidos</h4>
              <div className="space-y-3">
                 <QuickGame label="Apanhada das Cores" type="Movimento" />
                 <QuickGame label="Estátuas Musicais" type="Expressão" />
                 <QuickGame label="Cesto dos Mistérios" type="Sensorial" />
              </div>
           </section>
        </div>

        <div className="lg:col-span-3">
           {!jogo ? (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-200 text-center p-10 opacity-60">
                 <Gamepad2 className="w-20 h-20 text-slate-200 mb-6" />
                 <p className="font-black text-slate-400">Personaliza o teu jogo no painel lateral!</p>
              </div>
           ) : (
              <div className="bg-white p-12 rounded-[4rem] shadow-2xl border-4 border-indigo-50 animate-in slide-in-from-right-8 duration-500">
                 <div className="flex justify-between items-center mb-10 pb-8 border-b-4 border-slate-50">
                    <h3 className="text-4xl font-black text-slate-800 tracking-tighter">{jogo.titulo}</h3>
                    <button onClick={() => window.print()} className="bg-slate-100 p-4 rounded-2xl text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all">
                       <Printer className="w-6 h-6" />
                    </button>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-8">
                       <div>
                          <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                             <ClipboardCheck className="w-4 h-4" /> Objetivos Pedagógicos
                          </h4>
                          <ul className="space-y-2">
                             {jogo.objetivos.map((obj, i) => (
                                <li key={i} className="flex gap-3 text-sm font-bold text-slate-600">
                                   <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 shrink-0"></div>
                                   {obj}
                                </li>
                             ))}
                          </ul>
                       </div>
                       <div>
                          <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                             <List className="w-4 h-4" /> Materiais Necessários
                          </h4>
                          <div className="flex flex-wrap gap-2">
                             {jogo.materiais.map((mat, i) => (
                                <span key={i} className="bg-slate-50 border-2 border-slate-100 text-slate-500 px-4 py-2 rounded-xl text-xs font-black">
                                   {mat}
                                </span>
                             ))}
                          </div>
                       </div>
                    </div>

                    <div className="bg-indigo-50/50 p-8 rounded-[3rem] border-2 border-indigo-100 space-y-6">
                       <h4 className="text-sm font-black text-indigo-900 uppercase tracking-widest">Como Jogar</h4>
                       <div className="space-y-4">
                          {jogo.regras.map((regra, i) => (
                             <div key={i} className="flex gap-4">
                                <div className="w-6 h-6 bg-white rounded-lg flex items-center justify-center text-xs font-black text-indigo-600 shadow-sm shrink-0">
                                   {i+1}
                                </div>
                                <p className="text-sm font-bold text-indigo-800 leading-relaxed">{regra}</p>
                             </div>
                          ))}
                       </div>
                       <div className="mt-8 pt-6 border-t border-indigo-200">
                          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Dica Extra (Variante)</p>
                          <p className="text-xs font-bold text-indigo-600 italic">"{jogo.variante}"</p>
                       </div>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </div>
  );
};

const QuickGame = ({ label, type }: any) => (
  <button className="w-full flex items-center justify-between p-4 bg-white border-2 border-slate-50 rounded-2xl hover:border-indigo-100 transition-all group">
     <div className="text-left">
        <p className="font-black text-slate-700 group-hover:text-indigo-600 transition-colors">{label}</p>
        <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{type}</p>
     </div>
     <Plus className="w-4 h-4 text-slate-200 group-hover:text-indigo-400" />
  </button>
);
