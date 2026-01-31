
import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Image as ImageIcon, 
  Film, 
  Edit3, 
  Wand2, 
  Loader2, 
  Download, 
  Upload, 
  Sparkles, 
  AlertTriangle,
  History,
  Contrast,
  Zap,
  CloudSun,
  Baby,
  Palette,
  Box,
  Brush,
  Camera,
  ExternalLink
} from 'lucide-react';

export const MidiaStudio: React.FC = () => {
  const [mode, setMode] = useState<'GEN' | 'EDIT' | 'VIDEO'>('GEN');
  const [loading, setLoading] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [imageSize, setImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '9:16'>('1:1');
  const [selectedStyle, setSelectedStyle] = useState<string>('Realista');
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [resultVideo, setResultVideo] = useState<string | null>(null);
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const styles = [
    { id: 'Realista', label: 'Realista', icon: <Camera className="w-4 h-4" />, prompt: "Fotografia realista de alta definição, iluminação natural de estúdio, detalhe de pele suave." },
    { id: 'Pixar', label: 'Estilo 3D', icon: <Box className="w-4 h-4" />, prompt: "Estilo de animação 3D da Pixar/Disney, cores vibrantes, olhos expressivos, renderização Octane." },
    { id: 'Aguarela', label: 'Aguarela', icon: <Brush className="w-4 h-4" />, prompt: "Ilustração manual em aguarela suave, traços artísticos, cores pastel, estilo livro infantil clássico." },
    { id: 'Cartoon', label: 'Desenho', icon: <Palette className="w-4 h-4" />, prompt: "Desenho animado moderno 2D, traços limpos, cores sólidas e alegres, estilo educativo." }
  ];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setSourceImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const triggerApiKeySelection = async () => {
    if (typeof window.aistudio?.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      return true;
    }
    return false;
  };

  const handleGenerate = async (customPrompt?: string) => {
    const finalUserPrompt = customPrompt || prompt;
    if (!finalUserPrompt && mode !== 'VIDEO') {
      setError("Por favor, descreva o que deseja criar ou editar.");
      return;
    }

    setLoading(true);
    setError(null);
    setResultImage(null);
    setResultVideo(null);

    try {
      // Create a fresh instance to use the latest selected key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      if (mode === 'GEN') {
        // High-quality generation requires a paid key selection
        if (!(await window.aistudio?.hasSelectedApiKey())) {
          await triggerApiKeySelection();
          // Proceeding immediately as per instructions (assume success to avoid race conditions)
        }

        const styleConfig = styles.find(s => s.id === selectedStyle);
        const fullPrompt = `${finalUserPrompt}. ${styleConfig?.prompt || ""}. Ambiente seguro, acolhedor e positivo para crianças. Sem textos.`;
        
        const response = await ai.models.generateContent({
          model: 'gemini-3-pro-image-preview',
          contents: { parts: [{ text: fullPrompt }] },
          config: {
            imageConfig: { aspectRatio, imageSize }
          }
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imagePart?.inlineData) {
          setResultImage(`data:image/png;base64,${imagePart.inlineData.data}`);
        } else {
          throw new Error("Não foi possível gerar a imagem.");
        }

      } else if (mode === 'EDIT') {
        if (!sourceImage) throw new Error("Carregue uma imagem para editar.");
        
        const base64Data = sourceImage.split(',')[1];
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: {
            parts: [
              { inlineData: { data: base64Data, mimeType: 'image/png' } },
              { text: finalUserPrompt }
            ]
          }
        });

        const imagePart = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imagePart?.inlineData) {
          setResultImage(`data:image/png;base64,${imagePart.inlineData.data}`);
        } else {
          throw new Error("Não foi possível editar a imagem.");
        }

      } else if (mode === 'VIDEO') {
        if (!(await window.aistudio?.hasSelectedApiKey())) {
          await triggerApiKeySelection();
        }

        const base64Data = sourceImage ? sourceImage.split(',')[1] : undefined;
        
        let operation = await ai.models.generateVideos({
          model: 'veo-3.1-fast-generate-preview',
          prompt: finalUserPrompt || 'Animação fluida e mágica baseada na imagem',
          image: base64Data ? { imageBytes: base64Data, mimeType: 'image/png' } : undefined,
          config: {
            numberOfVideos: 1,
            resolution: '720p',
            aspectRatio: aspectRatio === '1:1' ? '16:9' : aspectRatio as any
          }
        });

        while (!operation.done) {
          await new Promise(r => setTimeout(r, 10000));
          operation = await ai.operations.getVideosOperation({ operation });
        }

        const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (downloadLink) {
          const res = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
          const blob = await res.blob();
          setResultVideo(URL.createObjectURL(blob));
        } else {
          throw new Error("Falha na geração do vídeo.");
        }
      }
    } catch (err: any) {
      console.error(err);
      const errMsg = err.message || "";
      
      if (errMsg.includes("Requested entity was not found") || errMsg.includes("PERMISSION_DENIED") || errMsg.includes("403")) {
        setError("Faturação Necessária: Este modelo exige um projeto pago no Google Cloud.");
        await triggerApiKeySelection();
      } else {
        setError(errMsg || "Ocorreu um erro inesperado no estúdio.");
      }
    } finally {
      setLoading(false);
    }
  };

  const applyQuickFilter = (filterName: string) => {
    let filterPrompt = "";
    switch (filterName) {
      case 'SEPia': filterPrompt = "Aplique um filtro sépia clássico a esta imagem, dando-lhe um ar antigo e nostálgico."; break;
      case 'PB': filterPrompt = "Converta esta imagem para um preto e branco artístico dramático, com alto contraste."; break;
      case 'CONTRASTE': filterPrompt = "Aumente significativamente o contraste e a vivacidade das cores nesta imagem."; break;
      case 'SUAVE': filterPrompt = "Suavize as cores e texturas desta imagem, criando um efeito de sonho (soft focus)."; break;
    }
    setPrompt(filterPrompt);
    handleGenerate(filterPrompt);
  };

  const setChildPrompt = (type: string) => {
    let p = "";
    switch(type) {
      case 'READ': p = "Uma criança feliz sentada numa poltrona colorida a ler um livro gigante cheio de brilhos."; break;
      case 'PAINT': p = "Um menino concentrado a pintar com as mãos uma tela cheia de arco-íris e flores."; break;
      case 'GARDEN': p = "Uma menina a regar pequenas plantas num jardim de infância ensolarado e alegre."; break;
    }
    setPrompt(p);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter text-center md:text-left">Estúdio Mágico</h2>
          <p className="text-orange-500 font-bold uppercase tracking-widest text-xs text-center md:text-left">Arte & Animação com IA</p>
        </div>
        <div className="flex bg-white p-1.5 rounded-3xl shadow-xl border-4 border-orange-50 overflow-x-auto no-scrollbar">
          <ModeBtn active={mode === 'GEN'} onClick={() => setMode('GEN')} icon={<ImageIcon />} label="Criar" />
          <ModeBtn active={mode === 'EDIT'} onClick={() => setMode('EDIT')} icon={<Edit3 />} label="Editar" />
          <ModeBtn active={mode === 'VIDEO'} onClick={() => setMode('VIDEO')} icon={<Film />} label="Animar" />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white p-10 rounded-[3.5rem] shadow-2xl border-4 border-orange-50 space-y-8 h-fit">
          <div className="space-y-6">
            {(mode === 'EDIT' || mode === 'VIDEO') && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Imagem de Origem</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full aspect-video rounded-[2rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${sourceImage ? 'border-orange-500 bg-orange-50' : 'border-slate-100 bg-slate-50 hover:bg-slate-100'}`}
                >
                  {sourceImage ? (
                    <img src={sourceImage} className="w-full h-full object-cover" alt="Source" />
                  ) : (
                    <>
                      <Upload className="w-10 h-10 text-slate-300 mb-2" />
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Carregar Imagem</span>
                    </>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/*" />
                </div>
              </div>
            )}

            {mode === 'GEN' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center px-4">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Baby className="w-3 h-3 text-orange-500" /> Gerador de Alunos
                   </label>
                </div>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
                   <SuggestBtn label="Lendo" onClick={() => setChildPrompt('READ')} />
                   <SuggestBtn label="Pintando" onClick={() => setChildPrompt('PAINT')} />
                   <SuggestBtn label="No Jardim" onClick={() => setChildPrompt('GARDEN')} />
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Estilo Visual</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {styles.map(s => (
                      <button 
                        key={s.id} 
                        onClick={() => setSelectedStyle(s.id)}
                        className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${selectedStyle === s.id ? 'bg-orange-50 border-orange-500 text-orange-600 shadow-md' : 'bg-slate-50 border-transparent text-slate-400'}`}
                      >
                        {s.icon}
                        <span className="text-[9px] font-black uppercase tracking-tight">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Teu Desejo Criativo</label>
              <textarea 
                className="w-full bg-slate-50 border-4 border-transparent focus:border-orange-100 rounded-[2rem] p-6 outline-none font-bold text-slate-700 transition-all h-32 resize-none text-sm"
                placeholder={mode === 'GEN' ? "Descreve a imagem que imaginas..." : "O que queres mudar ou animar?"}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
              />
            </div>

            {mode === 'EDIT' && sourceImage && (
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Filtros de Ação Rápida</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <QuickActionBtn onClick={() => applyQuickFilter('SEPia')} icon={<History className="w-4 h-4" />} label="Sépia" />
                  <QuickActionBtn onClick={() => applyQuickFilter('PB')} icon={<Contrast className="w-4 h-4" />} label="P&B" />
                  <QuickActionBtn onClick={() => applyQuickFilter('CONTRASTE')} icon={<Zap className="w-4 h-4" />} label="Contraste" />
                  <QuickActionBtn onClick={() => applyQuickFilter('SUAVE')} icon={<CloudSun className="w-4 h-4" />} label="Suavizar" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              {mode === 'GEN' && (
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Resolução</label>
                  <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 px-4 outline-none font-black text-xs text-slate-600" value={imageSize} onChange={e => setImageSize(e.target.value as any)}>
                    <option value="1K">1K (Padrão)</option>
                    <option value="2K">2K (Alta)</option>
                    <option value="4K">4K (Ultra)</option>
                  </select>
                </div>
              )}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Formato</label>
                <select className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-3 px-4 outline-none font-black text-xs text-slate-600" value={aspectRatio} onChange={e => setAspectRatio(e.target.value as any)}>
                  <option value="1:1">Quadrado 1:1</option>
                  <option value="16:9">Paisagem 16:9</option>
                  <option value="9:16">Retrato 9:16</option>
                </select>
              </div>
            </div>
          </div>

          {error && (
            <div className="space-y-4">
              <div className="p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl flex items-start gap-3 text-rose-600 text-xs font-black">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p>{error}</p>
                  <a 
                    href="https://ai.google.dev/gemini-api/docs/billing" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-indigo-600 hover:underline"
                  >
                    Ver guia de faturação <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => handleGenerate()}
            disabled={loading || (!prompt && mode !== 'VIDEO')}
            className="w-full bg-orange-600 hover:bg-orange-700 disabled:bg-slate-100 disabled:text-slate-300 text-white py-5 rounded-3xl font-black uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-3 group"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />}
            {mode === 'GEN' ? 'CRIAR OBRA DE ARTE' : mode === 'EDIT' ? 'EDITAR IMAGEM' : 'ANIMAR COM VEO'}
          </button>
        </div>

        <div className="relative">
          {!resultImage && !resultVideo && !loading ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-orange-50/50 rounded-[4rem] border-4 border-dashed border-orange-100 text-center p-10 opacity-60">
               <Wand2 className="w-20 h-20 text-orange-200 mb-6" />
               <p className="font-black text-orange-400 uppercase tracking-widest text-xs">O resultado aparecerá aqui</p>
            </div>
          ) : loading ? (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-[4rem] border-4 border-orange-100 text-center p-10 shadow-2xl overflow-hidden relative">
               <div className="absolute inset-0 bg-orange-50/20 animate-pulse"></div>
               <Loader2 className="w-20 h-20 text-orange-500 animate-spin mb-6 relative z-10" />
               <h3 className="text-xl font-black text-slate-800 relative z-10">A magia está a acontecer...</h3>
               <p className="text-slate-400 font-bold text-sm mt-2 relative z-10">Isto pode demorar alguns minutos para vídeos.</p>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-[4rem] shadow-2xl border-4 border-orange-50 overflow-hidden animate-in zoom-in-95 duration-500 relative group">
               {resultImage && <img src={resultImage} className="w-full h-full object-contain rounded-3xl" alt="Resultado" />}
               {resultVideo && <video src={resultVideo} controls autoPlay loop className="w-full h-full object-contain rounded-3xl" />}
               
               <div className="absolute bottom-12 right-12 flex gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <a 
                    href={resultImage || resultVideo || '#'} 
                    download={`laranjinhas-${Date.now()}`}
                    className="p-5 bg-white/90 backdrop-blur shadow-2xl rounded-2xl text-orange-500 hover:scale-110 transition-transform border-2 border-orange-50"
                  >
                    <Download className="w-8 h-8" />
                  </a>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const ModeBtn = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-6 py-3 rounded-2xl transition-all font-black text-xs uppercase tracking-widest whitespace-nowrap ${active ? 'bg-orange-500 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-50'}`}
  >
    {React.cloneElement(icon, { className: 'w-4 h-4' })}
    {label}
  </button>
);

const QuickActionBtn = ({ onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className="flex flex-col items-center gap-2 p-3 bg-slate-50 border-2 border-transparent hover:border-orange-200 hover:bg-orange-50 rounded-2xl transition-all group"
  >
    <div className="text-slate-400 group-hover:text-orange-500 transition-colors">
      {icon}
    </div>
    <span className="text-[9px] font-black text-slate-500 uppercase tracking-tight group-hover:text-orange-600">
      {label}
    </span>
  </button>
);

const SuggestBtn = ({ label, onClick }: { label: string, onClick: () => void }) => (
  <button 
    onClick={onClick}
    className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white transition-all whitespace-nowrap"
  >
    {label}
  </button>
);
