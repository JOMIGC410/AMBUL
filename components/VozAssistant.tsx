
import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { Mic, MicOff, Loader2, Volume2, User, Sparkles, MessageSquare, AudioLines } from 'lucide-react';

export const VozAssistant: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isInterrupted, setIsInterrupted] = useState(false);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const sessionRef = useRef<any>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  // Helper para parar todo o áudio em curso
  const stopAllAudio = () => {
    sourcesRef.current.forEach(source => {
      try {
        source.stop();
        source.disconnect();
      } catch (e) {
        // Ignora erros se a fonte já estiver parada
      }
    });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const decodeAudioData = async (data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number) => {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  };

  const startSession = async () => {
    setLoading(true);
    setIsInterrupted(false);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const outCtx = audioContextRef.current;
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
          systemInstruction: 'És um assistente pedagógico amigável para a equipa das Laranjinhas. Responde com clareza, empatia e brevidade. Se o utilizador começar a falar enquanto respondes, para imediatamente.',
          inputAudioTranscription: {},
          outputAudioTranscription: {}
        },
        callbacks: {
          onopen: () => {
            setIsActive(true);
            setLoading(false);
            const source = inputCtx.createMediaStreamSource(stream);
            const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const base64 = encode(new Uint8Array(int16.buffer));
              sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64, mimeType: 'audio/pcm;rate=16000' } }));
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputCtx.destination);
          },
          onmessage: async (msg: any) => {
            // DETEÇÃO DE INTERRUPÇÃO (BARGE-IN)
            // Se o servidor detetar que o utilizador começou a falar, paramos tudo localmente
            if (msg.serverContent?.interrupted) {
              console.log("IA Interrompida pelo utilizador");
              stopAllAudio();
              setIsInterrupted(true);
              setTimeout(() => setIsInterrupted(false), 1500);
              return;
            }

            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outCtx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), outCtx, 24000, 1);
              const source = outCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outCtx.destination);
              
              source.onended = () => {
                sourcesRef.current.delete(source);
              };

              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onclose: () => {
            setIsActive(false);
            stopAllAudio();
          },
          onerror: (e) => {
            console.error("Erro na Sessão Live:", e);
            stopAllAudio();
          }
        }
      });

      sessionRef.current = await sessionPromise;
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const stopSession = () => {
    sessionRef.current?.close();
    stopAllAudio();
    setIsActive(false);
  };

  useEffect(() => {
    return () => {
      stopAllAudio();
      sessionRef.current?.close();
    };
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500">
      <header className="text-center space-y-4">
        <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Conversa Live</h2>
        <p className="text-orange-500 font-bold uppercase tracking-widest text-xs">Assistente Pedagógico de Voz</p>
      </header>

      <div className="bg-white p-12 rounded-[4rem] shadow-2xl border-4 border-orange-50 flex flex-col items-center gap-12 text-center relative overflow-hidden">
        {/* Indicador de Interrupção */}
        {isInterrupted && (
          <div className="absolute top-8 bg-rose-500 text-white px-6 py-2 rounded-full font-black text-[10px] uppercase tracking-widest animate-bounce z-20">
            Utilizador a falar... IA em pausa
          </div>
        )}

        <div className={`w-64 h-64 rounded-full flex items-center justify-center transition-all duration-700 relative ${isActive ? 'bg-orange-100 scale-110' : 'bg-slate-50'}`}>
           {isActive && (
             <div className={`absolute inset-0 rounded-full border-8 border-orange-200 opacity-20 ${isInterrupted ? 'animate-none' : 'animate-ping'}`}></div>
           )}
           <div className={`w-48 h-48 rounded-full flex items-center justify-center shadow-inner transition-colors duration-500 ${isActive ? (isInterrupted ? 'bg-rose-500 text-white' : 'bg-orange-500 text-white') : 'bg-white text-slate-300'}`}>
              {loading ? <Loader2 className="w-20 h-20 animate-spin" /> : (isInterrupted ? <AudioLines className="w-24 h-24" /> : <Mic className="w-24 h-24" />)}
           </div>
        </div>

        <div className="space-y-4 max-w-sm">
           <h3 className="text-2xl font-black text-slate-800 tracking-tight">
             {isActive ? (isInterrupted ? 'A ouvir-te...' : 'Estou a ouvir...') : 'Pronta para conversar?'}
           </h3>
           <p className="text-slate-400 font-medium text-sm">
             Pergunta sobre dinâmicas, relatórios ou partilha o teu dia. <br/>
             <span className="text-orange-400 font-bold">Podes interromper-me a qualquer momento!</span>
           </p>
        </div>

        <button
          onClick={isActive ? stopSession : startSession}
          disabled={loading}
          className={`px-12 py-6 rounded-[2.5rem] font-black uppercase tracking-widest text-sm shadow-2xl transition-all flex items-center gap-4 ${isActive ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-orange-600 text-white hover:bg-orange-700'}`}
        >
          {isActive ? (
            <><MicOff className="w-6 h-6" /> Terminar Sessão</>
          ) : (
            <><Mic className="w-6 h-6" /> Iniciar Assistente</>
          )}
        </button>

        <div className="w-full pt-10 border-t-4 border-slate-50 grid grid-cols-2 gap-8">
           <div className="p-6 bg-slate-50 rounded-3xl flex items-center gap-4">
              <Volume2 className="text-orange-500" />
              <div className="text-left">
                 <p className="text-[10px] font-black text-slate-400 uppercase">Tecnologia</p>
                 <p className="text-sm font-black text-slate-700">Barge-in Ativo</p>
              </div>
           </div>
           <div className="p-6 bg-slate-50 rounded-3xl flex items-center gap-4">
              <Sparkles className="text-orange-500" />
              <div className="text-left">
                 <p className="text-[10px] font-black text-slate-400 uppercase">Modo</p>
                 <p className="text-sm font-black text-slate-700">Tempo Real</p>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
