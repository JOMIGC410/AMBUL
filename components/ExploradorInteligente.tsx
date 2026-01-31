
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
// Fix: Added AlertCircle to imports
import { MapPin, Search, Loader2, ExternalLink, Globe, Star, Info, Navigation, AlertTriangle, AlertCircle } from 'lucide-react';

export const ExploradorInteligente: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [grounding, setGrounding] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const triggerApiKeySelection = async () => {
    if (typeof window.aistudio?.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      return true;
    }
    return false;
  };

  const handleSearch = async () => {
    setLoading(true);
    setResult(null);
    setGrounding([]);
    setError(null);

    try {
      if (!(await window.aistudio?.hasSelectedApiKey())) {
        await triggerApiKeySelection();
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let location: { latitude: number; longitude: number } | undefined;
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
        });
        location = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        };
      } catch (e) {
        console.warn("Sem acesso à localização");
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config: {
          systemInstruction: "És um assistente especializado para educadoras de infância portuguesas. O teu retorno deve ser OBRIGATORIAMENTE em Português de Portugal (PT-PT). Utiliza termos como 'jardim-de-infância', 'faturação', 'autocarro', etc. Fornece informações úteis sobre locais e recursos educativos.",
          tools: [{ googleMaps: {} }, { googleSearch: {} }],
          toolConfig: location ? {
            retrievalConfig: {
              latLng: location
            }
          } : undefined
        }
      });

      setResult(response.text || "Sem resposta disponível em português.");
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      setGrounding(chunks);
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "";
      setError("Erro ao realizar a pesquisa. Verifica a tua chave de API.");

      if (errMsg.includes("PERMISSION_DENIED") || errMsg.includes("403")) {
        await triggerApiKeySelection();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Explorador Laranjinha</h2>
          <p className="text-orange-500 font-bold uppercase tracking-widest text-xs">Pesquisa com Google Maps & Search (PT-PT)</p>
        </div>
      </header>

      <div className="space-y-8">
        <div className="bg-white p-8 rounded-[3rem] shadow-2xl border-4 border-orange-50 relative group">
          <Search className="absolute left-12 top-1/2 -translate-y-1/2 text-slate-300 w-8 h-8 group-focus-within:text-orange-500 transition-colors" />
          <input 
            type="text" 
            className="w-full bg-slate-50 border-4 border-transparent focus:border-orange-100 rounded-[2.5rem] py-6 pl-20 pr-40 outline-none font-bold text-slate-700 transition-all text-lg"
            placeholder="Ex: Bibliotecas infantis em Lisboa ou Museus próximos..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
          />
          <button 
            onClick={handleSearch}
            disabled={loading || !query}
            className="absolute right-10 top-1/2 -translate-y-1/2 bg-orange-600 text-white px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-orange-700 transition-all disabled:bg-slate-200"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'PESQUISAR'}
          </button>
        </div>

        {error && (
          <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-black mx-auto max-w-2xl">
            <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 space-y-6">
              {result ? (
                <div className="bg-white p-10 rounded-[3.5rem] shadow-xl border-4 border-orange-50 animate-in slide-in-from-bottom-4">
                   <div className="prose prose-orange max-w-none">
                      <p className="text-slate-700 font-bold leading-relaxed whitespace-pre-wrap">{result}</p>
                   </div>
                </div>
              ) : (
                <div className="h-64 bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center opacity-40">
                   <Globe className="w-12 h-12 text-slate-300 mb-4" />
                   <p className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Escreve algo para começar a exploração local</p>
                </div>
              )}
           </div>

           <div className="space-y-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest ml-4">Fontes & Localizações</h3>
              {grounding.length > 0 ? (
                <div className="space-y-3">
                  {grounding.map((chunk, i) => (
                    <a 
                      key={i} 
                      href={chunk.maps?.uri || chunk.web?.uri || '#'} 
                      target="_blank" 
                      className="block p-5 bg-white rounded-3xl border-2 border-slate-50 shadow-md hover:border-orange-200 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                            {chunk.maps ? <MapPin className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                         </div>
                         <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-black text-slate-800 truncate uppercase tracking-tight">
                               {chunk.maps?.title || chunk.web?.title || 'Link Externo'}
                            </p>
                            <p className="text-[9px] font-bold text-slate-400 truncate uppercase">{chunk.maps ? 'Ver no Mapa' : 'Ver na Web'}</p>
                         </div>
                         <ExternalLink className="w-3 h-3 text-slate-200 group-hover:text-orange-400" />
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="p-8 bg-white rounded-[2.5rem] border-2 border-slate-100 text-center space-y-4 opacity-40">
                   <Info className="w-8 h-8 text-slate-200 mx-auto" />
                   <p className="text-[10px] font-black text-slate-400 uppercase">Aguarda resultados de pesquisa</p>
                </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};
