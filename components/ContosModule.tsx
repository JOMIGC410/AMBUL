
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  BookOpen, 
  Sparkles, 
  Wand2, 
  Loader2, 
  TreeDeciduous, 
  Users, 
  Bus, 
  Shapes, 
  Heart, 
  Download, 
  Image as ImageIcon,
  RefreshCw,
  Plus,
  Bookmark,
  ChevronRight,
  Trash2,
  Star,
  Zap,
  Dices,
  Languages
} from 'lucide-react';
import { HistoriaGerada } from '../types';

export const ContosModule: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [loadingImage, setLoadingImage] = useState(false);
  const [historia, setHistoria] = useState<HistoriaGerada | null>(null);
  const [biblioteca, setBiblioteca] = useState<HistoriaGerada[]>([]);
  const [inputs, setInputs] = useState({
    tempo: 'Era uma vez...',
    local: '',
    personagens: '',
    nomes: '',
    objetos: '',
    transporte: '',
    animais: ''
  });

  // Carregar biblioteca ao iniciar
  useEffect(() => {
    const saved = localStorage.getItem('biblioteca_contos');
    if (saved) setBiblioteca(JSON.parse(saved));
  }, []);

  // Salvar biblioteca sempre que mudar
  const salvarNaBiblioteca = (novaHistoria: HistoriaGerada) => {
    const novaBiblioteca = [novaHistoria, ...biblioteca.filter(h => h.titulo !== novaHistoria.titulo)];
    setBiblioteca(novaBiblioteca);
    localStorage.setItem('biblioteca_contos', JSON.stringify(novaBiblioteca));
  };

  const removerDaBiblioteca = (titulo: string) => {
    const novaBiblioteca = biblioteca.filter(h => h.titulo !== titulo);
    setBiblioteca(novaBiblioteca);
    localStorage.setItem('biblioteca_contos', JSON.stringify(novaBiblioteca));
    if (historia?.titulo === titulo) setHistoria(null);
  };

  const carregarExemploAlgodao = () => {
    setInputs({
      tempo: 'Era uma vez...',
      local: 'Floresta de Algodão Doce',
      personagens: 'Um coelho e um robô',
      nomes: 'Saltitão e Bip',
      objetos: 'Uma vassoura, cadeiras, papel recortado',
      transporte: 'Balão de Sabão',
      animais: 'Elefante que voa'
    });
  };

  // Geração de imagem com Gemini 2.5 Flash Image
  const gerarImagemCapa = async (titulo: string, contextPrompt: string) => {
    setLoadingImage(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const promptImagem = `Capa de livro infantil: "${titulo}". 
      Cena: ${contextPrompt}. 
      Estilo: Ilustração em aguarela suave, cores pastéis, traços doces e amigáveis, ambiente seguro para crianças de 3-5 anos. 
      REGRAS: Sem letras, sem texto, sem palavras escritas na imagem. Alta qualidade artística.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: promptImagem }] },
        config: {
          imageConfig: { aspectRatio: "16:9" }
        }
      });

      let finalImageUrl = "";
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          finalImageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
      return finalImageUrl;
    } catch (error) {
      console.error("Erro ao gerar imagem de capa:", error);
      return null;
    } finally {
      setLoadingImage(false);
    }
  };

  // NOVA FUNÇÃO: Geração Espontânea (Surpresa) com Contexto Visual Refletido
  const gerarHistoriaSurpresa = async () => {
    setLoading(true);
    setHistoria(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const promptSurpresa = `Cria um conto infantil pedagógico original, mágico e surpreendente em Português de Portugal (PT-PT).
      O tema deve ser aleatório e cativante (ex: fundo do mar, espaço sideral, reino das cores, jardim das letras).
      A história deve ser curta e adequada a crianças de 3-5 anos.

      IMPORTANTE: Descreve também uma cena visual específica do conto para a ilustração da capa.
      
      RETORNA APENAS JSON: 
      { 
        "titulo": "...", 
        "conto": "...", 
        "moral": "...", 
        "descricao_visual": "Descrição detalhada da cena principal para a capa do livro" 
      }`;

      const responseTexto = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: promptSurpresa,
        config: {
          thinkingConfig: { thinkingBudget: 1500 },
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING },
              conto: { type: Type.STRING },
              moral: { type: Type.STRING },
              descricao_visual: { type: Type.STRING }
            },
            required: ["titulo", "conto", "moral", "descricao_visual"]
          }
        }
      });

      const data = JSON.parse(responseTexto.text || "{}");
      
      // Gera a imagem baseada na descrição visual que a própria IA criou para o conto
      const imageUrl = await gerarImagemCapa(data.titulo, data.descricao_visual);

      const novaHistoria: HistoriaGerada = {
        titulo: data.titulo,
        conto: data.conto,
        moral: data.moral,
        imagemUrl: imageUrl || undefined
      };

      setHistoria(novaHistoria);
      salvarNaBiblioteca(novaHistoria);
    } catch (error) {
      console.error("Erro na geração surpresa:", error);
    } finally {
      setLoading(false);
    }
  };

  // Criação do Conto via Formulário (Texto + Imagem automática)
  const criarContoCompleto = async () => {
    if (!inputs.local || !inputs.personagens) return;
    
    setLoading(true);
    setHistoria(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const promptTexto = `Cria um conto infantil pedagógico original em Português de Portugal (PT-PT).
      ELEMENTOS OBRIGATÓRIOS:
      Tempo: ${inputs.tempo}
      Local: ${inputs.local}
      Personagens: ${inputs.personagens} (Nomes: ${inputs.nomes})
      Objetos: ${inputs.objetos}
      Transporte: ${inputs.transporte}
      Animais: ${inputs.animais}
      
      A história deve ser curta, com vocabulário adequado ao pré-escolar e uma moral positiva.
      RETORNA JSON: { "titulo": "...", "conto": "...", "moral": "..." }`;

      const responseTexto = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: promptTexto,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titulo: { type: Type.STRING },
              conto: { type: Type.STRING },
              moral: { type: Type.STRING }
            },
            required: ["titulo", "conto", "moral"]
          }
        }
      });

      const dataTexto = JSON.parse(responseTexto.text || "{}") as HistoriaGerada;
      
      const contextParaImagem = `Cenário de ${inputs.local} onde ${dataTexto.titulo} acontece com ${inputs.personagens} e ${inputs.animais}.`;
      const imageUrl = await gerarImagemCapa(dataTexto.titulo, contextParaImagem);

      const novaHistoriaCompleta = { ...dataTexto, imagemUrl: imageUrl || undefined };
      setHistoria(novaHistoriaCompleta);
      salvarNaBiblioteca(novaHistoriaCompleta);

    } catch (error) {
      console.error("Erro ao criar conto completo:", error);
    } finally {
      setLoading(false);
    }
  };

  const regenerarCapaManual = async () => {
    if (!historia) return;
    const context = `Cenário: ${inputs.local || 'mundo mágico'} com ${inputs.personagens || 'amiguinhos'}.`;
    const newUrl = await gerarImagemCapa(historia.titulo, context);
    if (newUrl) {
      const atualizada = { ...historia, imagemUrl: newUrl };
      setHistoria(atualizada);
      salvarNaBiblioteca(atualizada);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Biblioteca Mágica</h2>
          <p className="text-orange-500 font-bold uppercase tracking-widest text-xs">Escrita Criativa & Capas IA</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={gerarHistoriaSurpresa}
            disabled={loading}
            className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white px-8 py-4 rounded-[2rem] font-black flex items-center gap-3 shadow-xl hover:scale-105 transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Dices className="w-5 h-5" />}
            HISTÓRIA SURPRESA
          </button>
          <div className="bg-white px-6 py-4 rounded-3xl shadow-xl border-4 border-orange-50 flex items-center gap-3">
            <Bookmark className="text-orange-500 w-5 h-5" />
            <span className="font-black text-slate-700 uppercase text-[10px] tracking-widest">{biblioteca.length} Histórias no Baú</span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Painel de Inputs */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="bg-white p-8 rounded-[3rem] shadow-2xl border-4 border-orange-50 space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-black text-slate-800 flex items-center gap-3">
                <Wand2 className="w-6 h-6 text-orange-500" /> Nova Aventura
              </h3>
              <button 
                onClick={carregarExemploAlgodao}
                className="p-2 bg-orange-50 text-orange-600 rounded-xl hover:bg-orange-100 transition-colors"
                title="Carregar Tema Floresta de Algodão"
              >
                <Zap className="w-4 h-4" />
              </button>
            </div>
            
            <div className="space-y-4">
              <InputGroup icon={<TreeDeciduous />} label="Cenário" value={inputs.local} onChange={v => setInputs({...inputs, local: v})} placeholder="Ex: Floresta de Algodão Doce" />
              <InputGroup icon={<Users />} label="Protagonistas" value={inputs.personagens} onChange={v => setInputs({...inputs, personagens: v})} placeholder="Ex: Um coelho e um robô" />
              <InputGroup icon={<Shapes />} label="Nomes" value={inputs.nomes} onChange={v => setInputs({...inputs, nomes: v})} placeholder="Ex: Saltitão e Bip" />
              <InputGroup icon={<Bus />} label="Transporte" value={inputs.transporte} onChange={v => setInputs({...inputs, transporte: v})} placeholder="Ex: Balão de Sabão" />
              <InputGroup icon={<Heart />} label="Animais" value={inputs.animais} onChange={v => setInputs({...inputs, animais: v})} placeholder="Ex: Elefante que voa" />
            </div>

            <button
              onClick={criarContoCompleto}
              disabled={loading || !inputs.local || !inputs.personagens}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-slate-100 disabled:text-slate-300 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 group"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />}
              {loading ? 'A CRIAR MAGIA...' : 'GERAR CONTO & CAPA'}
            </button>
          </div>

          <div className="bg-white p-8 rounded-[3rem] shadow-xl border-4 border-slate-50 space-y-6">
            <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] ml-2">Histórias da Sala</h4>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {biblioteca.length === 0 ? (
                <p className="text-center text-slate-300 py-10 font-bold text-xs uppercase italic">Ainda sem contos salvos</p>
              ) : (
                biblioteca.map((h, i) => (
                  <div key={i} className="group relative">
                    <button 
                      onClick={() => setHistoria(h)}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border-2 transition-all text-left ${historia?.titulo === h.titulo ? 'bg-orange-50 border-orange-200 shadow-md' : 'bg-white border-transparent hover:bg-slate-50'}`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-orange-100 flex-shrink-0 overflow-hidden border-2 border-white">
                        {h.imagemUrl ? <img src={h.imagemUrl} className="w-full h-full object-cover" /> : <BookOpen className="w-full h-full p-3 text-orange-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-xs text-slate-700 truncate uppercase tracking-tight">{h.titulo}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase">Ler Conto</p>
                      </div>
                      <ChevronRight className={`w-4 h-4 transition-colors ${historia?.titulo === h.titulo ? 'text-orange-500' : 'text-slate-200'}`} />
                    </button>
                    <button 
                      onClick={(e) => { e.stopPropagation(); removerDaBiblioteca(h.titulo); }}
                      className="absolute -right-2 -top-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* Visualizador de Conto */}
        <div className="lg:col-span-8">
          {!historia && !loading ? (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-orange-50/30 rounded-[4rem] border-4 border-dashed border-orange-100 text-center p-20">
               <div className="w-32 h-32 bg-white rounded-[2.5rem] flex items-center justify-center text-orange-200 shadow-xl mb-8">
                  <BookOpen className="w-16 h-16" />
               </div>
               <h3 className="text-2xl font-black text-slate-800 tracking-tighter">O Livro está Pronto a ser Escrito</h3>
               <p className="text-slate-400 font-bold mt-4 max-w-sm leading-relaxed">Cria histórias personalizadas para os teus alunos com apenas alguns cliques.</p>
            </div>
          ) : loading && !historia ? (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center bg-white rounded-[4rem] border-4 border-orange-50 text-center p-20 shadow-2xl relative overflow-hidden">
               <div className="absolute inset-0 bg-orange-50/30 animate-pulse"></div>
               <div className="relative z-10 space-y-6">
                 <Loader2 className="w-16 h-16 text-orange-500 animate-spin mx-auto" />
                 <h3 className="text-3xl font-black text-slate-800 tracking-tighter">A reunir a imaginação...</h3>
                 <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Primeiro o texto, depois a pintura da capa</p>
               </div>
            </div>
          ) : (
            <div className="bg-white rounded-[4rem] shadow-2xl border-4 border-orange-50 overflow-hidden animate-in zoom-in-95 duration-700 flex flex-col">
               {/* Capa do Livro */}
               <div className="relative aspect-video w-full bg-slate-900 overflow-hidden group">
                  {loadingImage ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800/80 text-white backdrop-blur-sm">
                      <Loader2 className="w-12 h-12 animate-spin mb-4 text-orange-400" />
                      <span className="text-xs font-black uppercase tracking-widest">A pintar nova capa com IA...</span>
                    </div>
                  ) : historia?.imagemUrl ? (
                    <img src={historia.imagemUrl} className="w-full h-full object-cover animate-in fade-in duration-1000" alt="Capa da história" />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4 bg-slate-100">
                      <ImageIcon className="w-16 h-16 opacity-20" />
                      <p className="text-[10px] font-black uppercase">Capa ainda não gerada</p>
                      <button 
                        onClick={regenerarCapaManual}
                        className="px-6 py-2 bg-white text-orange-600 rounded-xl font-black text-[10px] shadow-lg"
                      >
                        Gerar Capa Agora
                      </button>
                    </div>
                  )}
                  
                  {historia?.imagemUrl && (
                    <div className="absolute top-8 right-8 flex gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={regenerarCapaManual}
                        disabled={loadingImage}
                        className="p-4 bg-white/90 backdrop-blur shadow-xl rounded-2xl text-orange-600 hover:bg-white hover:scale-110 transition-all flex items-center gap-2 font-black text-[10px] uppercase"
                      >
                        <RefreshCw className={`w-4 h-4 ${loadingImage ? 'animate-spin' : ''}`} /> Nova Pintura
                      </button>
                    </div>
                  )}
               </div>

               {/* Miolo do Livro */}
               <div className="p-16 space-y-12">
                  <header className="space-y-4 border-b-4 border-orange-50 pb-8">
                    <h3 className="text-5xl font-black text-slate-800 tracking-tighter leading-none">{historia?.titulo}</h3>
                    <div className="flex gap-4">
                      <span className="px-4 py-1.5 bg-orange-100 text-orange-700 rounded-full text-[9px] font-black uppercase tracking-widest">Conto Pedagógico</span>
                      <span className="px-4 py-1.5 bg-indigo-100 text-indigo-700 rounded-full text-[9px] font-black uppercase tracking-widest">IA Co-Piloto</span>
                    </div>
                  </header>
                  
                  <div className="prose prose-orange max-w-none">
                    <p className="text-xl leading-[1.8] text-slate-700 font-medium whitespace-pre-wrap first-letter:text-7xl first-letter:font-black first-letter:text-orange-500 first-letter:mr-3 first-letter:float-left first-letter:leading-none">
                      {historia?.conto}
                    </p>
                  </div>

                  <div className="p-10 bg-gradient-to-br from-amber-50 to-orange-50 rounded-[3rem] border-4 border-white shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                       <Heart className="w-24 h-24 text-orange-500 fill-current" />
                    </div>
                    <div className="relative z-10">
                      <h4 className="text-xs font-black text-orange-500 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
                         <Star className="w-4 h-4 fill-current" /> Moral da História
                      </h4>
                      <p className="text-amber-900 font-black text-xl italic leading-relaxed">"{historia?.moral}"</p>
                    </div>
                  </div>

                  <footer className="pt-10 flex justify-between items-center text-slate-300">
                     <p className="text-[10px] font-black uppercase tracking-widest">Laranjinhas Pro • {new Date().toLocaleDateString()}</p>
                     <div className="flex gap-2">
                        <div className="w-2 h-2 rounded-full bg-orange-200"></div>
                        <div className="w-2 h-2 rounded-full bg-orange-300"></div>
                        <div className="w-2 h-2 rounded-full bg-orange-400"></div>
                     </div>
                  </footer>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InputGroup = ({ icon, label, value, onChange, placeholder }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4 flex items-center gap-2">
      {React.cloneElement(icon, { className: 'w-3 h-3 text-orange-400' })}
      {label}
    </label>
    <input
      type="text"
      className="w-full bg-slate-50 border-4 border-transparent focus:border-orange-100 rounded-2xl py-4 px-6 outline-none font-bold text-slate-700 transition-all text-sm shadow-inner"
      placeholder={placeholder}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);
