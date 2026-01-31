
import React, { useState, useRef } from 'react';
import { Search, Plus, User, Heart, Shield, Stethoscope, Brain, Info, X, Save, Trash2, Camera, Upload, AlertCircle, Droplets } from 'lucide-react';
import { Crianca } from '../types';

interface CriancasModuleProps {
  criancas: Crianca[];
  onAddChild: (child: any) => void;
  onDelete: (id: string) => void;
}

export const CriancasModule: React.FC<CriancasModuleProps> = ({ criancas, onAddChild, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedChild, setSelectedChild] = useState<Crianca | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const filtered = criancas.filter(c => c.nome.toLowerCase().includes(searchTerm.toLowerCase()));

  if (selectedChild) {
    return <ChildDetail child={selectedChild} onBack={() => setSelectedChild(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-800 tracking-tighter">Nossos Exploradores</h2>
          <p className="text-amber-600 font-bold uppercase tracking-widest text-xs">Gestão de Alunos & Fichas Técnicas</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-indigo-600 text-white px-8 py-4 rounded-3xl font-black flex items-center gap-3 shadow-xl hover:bg-indigo-700 transition-all active:scale-95"
        >
          <Plus className="w-6 h-6" /> ADICIONAR NOVO ALUNO
        </button>
      </header>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[100] overflow-y-auto p-4 md:p-10">
          <div className="bg-white rounded-[4rem] w-full max-w-5xl mx-auto p-12 shadow-2xl relative animate-in zoom-in-95 duration-300">
            <button onClick={() => setIsAdding(false)} className="absolute top-10 right-10 p-3 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-all">
              <X className="w-8 h-8" />
            </button>
            <h3 className="text-4xl font-black text-slate-800 mb-10 tracking-tighter">Ficha Pedagógica Completa</h3>
            <FullChildForm onAdd={(c) => { onAddChild(c); setIsAdding(false); }} onCancel={() => setIsAdding(false)} />
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 w-6 h-6" />
          <input 
            type="text" 
            placeholder="Procurar aluno por nome..." 
            className="w-full bg-white border-2 border-slate-50 rounded-[2rem] py-5 pl-16 pr-6 focus:ring-4 focus:ring-amber-100 focus:border-amber-200 outline-none transition-all shadow-xl font-bold text-slate-700"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map(c => (
          <div 
            key={c.id} 
            onClick={() => setSelectedChild(c)}
            className="bg-white rounded-[3rem] p-8 border-2 border-slate-50 shadow-xl hover:shadow-2xl hover:border-indigo-100 transition-all cursor-pointer group"
          >
            <div className="flex items-center gap-5">
              <div className="relative">
                <img src={c.avatar} className="w-20 h-20 rounded-[1.5rem] object-cover shadow-lg border-2 border-white group-hover:rotate-3 transition-transform" />
                {c.necessidadesEspeciais && <div className="absolute -top-1 -right-1 w-5 h-5 bg-orange-500 border-2 border-white rounded-full flex items-center justify-center text-[10px] text-white font-black">!</div>}
              </div>
              <div>
                <h4 className="font-black text-slate-800 text-xl group-hover:text-indigo-600 transition-colors">{c.nome}</h4>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-300 mt-2">CC: {c.cc}</p>
              </div>
            </div>
            <div className="mt-8 flex justify-between items-center pt-6 border-t-2 border-slate-50">
              <div className="flex flex-col">
                <span className="text-[9px] font-black text-slate-300 uppercase">Sala</span>
                <span className="font-black text-slate-700 uppercase text-xs">{c.salaId}</span>
              </div>
              <div className="flex gap-2">
                 <button className="p-2 text-slate-300 hover:text-indigo-500"><Info className="w-5 h-5" /></button>
                 <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(c.id); }}
                  className="p-2 text-slate-300 hover:text-rose-500"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const FullChildForm = ({ onAdd, onCancel }: { onAdd: (c: any) => void, onCancel: () => void }) => {
  const [activeSection, setActiveSection] = useState('id');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    nome: '', dataNascimento: '', sexo: 'M', nacionalidade: 'Portuguesa', cc: '', nif: '', sns: '', grupoSanguineo: '', morada: '', salaId: 'B',
    progenitores: [
      { nome: '', parentesco: 'Pai', cc_nif: '', telefone: '', email: '', profissao: '', entidade: '', horario: '' },
      { nome: '', parentesco: 'Mãe', cc_nif: '', telefone: '', email: '', profissao: '', entidade: '', horario: '' }
    ],
    entrada: '08:30', saida: '17:30', prolongamento: false, diasFrequencia: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
    regime: 'Normal', alergias: '', intolerancias: '', restricoes: '',
    vacinas: true, doencasCronicas: '', necessidadesEspeciais: false, medicacao: '', medicoAssistente: '',
    esfincteres: 'Fraldas', autonomia: '', sono: '', comportamento: '', nee: '',
    autorizados: [{ nome: '', parentesco: '', telefone: '', cc: '' }],
    emergencia: { nome: '', telefone: '', relacao: '' },
    aut_fotos: true, aut_saidas: true, aut_imagem: true, aut_medicacao: true
  });

  const sections = [
    { id: 'id', label: '👶 Identificação', icon: <User /> },
    { id: 'pais', label: '👨‍👩‍👧 Progenitores', icon: <Heart /> },
    { id: 'saude', label: '🩺 Saúde & Bem-Estar', icon: <Stethoscope /> },
    { id: 'desenvolvimento', label: '🧠 Perfil OCEPE', icon: <Brain /> },
    { id: 'legal', label: '✍️ Autorizações', icon: <Shield /> }
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ ...formData, avatar: photoPreview || 'https://api.dicebear.com/7.x/avataaars/svg?seed=placeholder' });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-10">
      <div className="lg:w-72 flex flex-col gap-3">
        {sections.map(s => (
          <button
            key={s.id}
            onClick={() => setActiveSection(s.id)}
            className={`flex items-center gap-4 p-5 rounded-3xl font-black text-xs uppercase tracking-tight transition-all text-left ${activeSection === s.id ? 'bg-indigo-600 text-white shadow-xl translate-x-4' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
          >
            {React.cloneElement(s.icon as any, { className: 'w-5 h-5 shrink-0' })}
            {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex-1 space-y-8 bg-slate-50/50 p-8 rounded-[3rem] border-4 border-slate-50 shadow-inner overflow-hidden">
        {activeSection === 'id' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4">
            <div className="md:col-span-2 flex items-center gap-8 mb-4">
               <div 
                onClick={() => fileInputRef.current?.click()}
                className={`w-32 h-32 rounded-[2.5rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${photoPreview ? 'border-indigo-500 bg-white' : 'border-indigo-200 bg-indigo-50 hover:bg-indigo-100'}`}
               >
                  {photoPreview ? (
                    <img src={photoPreview} className="w-full h-full object-cover" alt="Preview" />
                  ) : (
                    <>
                      <Camera className="text-indigo-400 w-8 h-8 mb-2" />
                      <span className="text-[9px] font-black text-indigo-400 uppercase">Foto</span>
                    </>
                  )}
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
               </div>
               <div>
                  <h4 className="font-black text-slate-800 text-lg">Fotografia do Aluno</h4>
                  <p className="text-[10px] font-bold text-slate-400 uppercase max-w-xs">Carrega uma foto recente para identificação em fichas e portefólios.</p>
               </div>
            </div>
            <FormField label="Nome Completo" value={formData.nome} onChange={v => setFormData({...formData, nome: v})} />
            <FormField label="Data de Nascimento" type="date" value={formData.dataNascimento} onChange={v => setFormData({...formData, dataNascimento: v})} />
            <div className="grid grid-cols-2 gap-4">
               <FormField label="Nacionalidade" value={formData.nacionalidade} onChange={v => setFormData({...formData, nacionalidade: v})} />
               <FormField label="Sexo" value={formData.sexo} onChange={v => setFormData({...formData, sexo: v as any})} placeholder="M ou F" />
            </div>
            <div className="grid grid-cols-2 gap-4">
               <FormField label="NIF" value={formData.nif} onChange={v => setFormData({...formData, nif: v})} />
               <FormField label="Cartão de Cidadão" value={formData.cc} onChange={v => setFormData({...formData, cc: v})} />
            </div>
            <div className="md:col-span-2">
              <FormField label="Morada Completa de Residência" value={formData.morada} onChange={v => setFormData({...formData, morada: v})} />
            </div>
          </div>
        )}

        {activeSection === 'pais' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            {formData.progenitores.map((p, i) => (
              <div key={i} className="bg-white p-6 rounded-[2.5rem] border-2 border-slate-100 space-y-6">
                <h4 className="text-indigo-600 font-black uppercase text-xs tracking-widest flex items-center gap-2">
                   <Heart className="w-4 h-4" /> {p.parentesco}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Nome Completo" value={p.nome} onChange={v => {
                    const next = [...formData.progenitores];
                    next[i].nome = v;
                    setFormData({...formData, progenitores: next});
                  }} />
                  <FormField label="Telemóvel de Contacto" value={p.telefone} onChange={v => {
                    const next = [...formData.progenitores];
                    next[i].telefone = v;
                    setFormData({...formData, progenitores: next});
                  }} />
                  <FormField label="E-mail" value={p.email} onChange={v => {
                    const next = [...formData.progenitores];
                    next[i].email = v;
                    setFormData({...formData, progenitores: next});
                  }} />
                  <FormField label="Profissão / Local de Trabalho" value={p.profissao} onChange={v => {
                    const next = [...formData.progenitores];
                    next[i].profissao = v;
                    setFormData({...formData, progenitores: next});
                  }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {activeSection === 'saude' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in slide-in-from-right-4">
            <div className="md:col-span-2 bg-rose-50 p-6 rounded-3xl border-2 border-rose-100 flex items-center gap-4">
               <Droplets className="text-rose-500 w-8 h-8" />
               <FormField label="Grupo Sanguíneo" value={formData.grupoSanguineo || ''} onChange={v => setFormData({...formData, grupoSanguineo: v})} />
            </div>
            <FormField label="Nº SNS (Saúde)" value={formData.sns} onChange={v => setFormData({...formData, sns: v})} />
            <FormField label="Médico Assistente" value={formData.medicoAssistente} onChange={v => setFormData({...formData, medicoAssistente: v})} />
            <FormField label="Regime Alimentar" value={formData.regime} onChange={v => setFormData({...formData, regime: v})} />
            <div className="md:col-span-2">
               <FormField label="Alergias ou Intolerâncias Conhecidas" value={formData.alergias} onChange={v => setFormData({...formData, alergias: v})} />
            </div>
            <div className="md:col-span-2">
               <FormField label="Doenças Crónicas" value={formData.doencasCronicas} onChange={v => setFormData({...formData, doencasCronicas: v})} />
            </div>
            <div className="md:col-span-2 p-6 bg-orange-50 rounded-3xl border-2 border-orange-100">
               <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={formData.necessidadesEspeciais} onChange={e => setFormData({...formData, necessidadesEspeciais: e.target.checked})} className="w-6 h-6 accent-orange-500" />
                  <span className="font-black text-orange-700 uppercase text-[11px]">Criança com Necessidades Educativas Especiais (NEE)</span>
               </label>
            </div>
          </div>
        )}

        {activeSection === 'legal' && (
          <div className="space-y-6 animate-in slide-in-from-right-4">
             <div className="p-6 bg-amber-50 rounded-3xl border-2 border-amber-100 flex items-center gap-4 mb-4">
                <AlertCircle className="w-6 h-6 text-amber-500" />
                <p className="text-[10px] font-bold text-amber-800 uppercase leading-relaxed">As autorizações abaixo são obrigatórias para o cumprimento do RGPD e normas da instituição.</p>
             </div>
             <AuthToggle label="Autorizo captação de Fotografias e Vídeos Pedagógicos" value={formData.aut_fotos} onChange={v => setFormData({...formData, aut_fotos: v})} />
             <AuthToggle label="Autorizo participação em Saídas Pedagógicas ao Exterior" value={formData.aut_saidas} onChange={v => setFormData({...formData, aut_saidas: v})} />
             <AuthToggle label="Autorizo publicação de Imagem em canais da Escola" value={formData.aut_imagem} onChange={v => setFormData({...formData, aut_imagem: v})} />
             <AuthToggle label="Autorizo Administração de Medicação em caso de emergência" value={formData.aut_medicacao} onChange={v => setFormData({...formData, aut_medicacao: v})} />
          </div>
        )}

        <div className="pt-10 flex gap-4">
          <button type="button" onClick={onCancel} className="flex-1 py-5 bg-white text-slate-400 font-black rounded-3xl border-4 border-slate-100 hover:bg-slate-50 transition-all uppercase tracking-widest text-[11px]">Cancelar</button>
          <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white font-black rounded-3xl shadow-xl hover:bg-indigo-700 transition-all uppercase tracking-widest text-[11px] flex items-center justify-center gap-3">
             <Save className="w-5 h-5" /> GRAVAR FICHA DO ALUNO
          </button>
        </div>
      </form>
    </div>
  );
};

const FormField = ({ label, value, onChange, type = "text", placeholder = "" }: any) => (
  <div className="space-y-2 flex-1">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">{label}</label>
    <input 
      type={type} 
      className="w-full bg-white border-4 border-transparent focus:border-indigo-100 rounded-2xl py-4 px-6 outline-none font-black text-slate-700 transition-all shadow-sm text-sm"
      value={value}
      placeholder={placeholder}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);

const AuthToggle = ({ label, value, onChange }: { label: string, value: boolean, onChange: (v: boolean) => void }) => (
  <div onClick={() => onChange(!value)} className={`p-5 rounded-[2rem] border-4 cursor-pointer transition-all flex items-center justify-between ${value ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-slate-100 opacity-60'}`}>
     <span className={`font-black uppercase text-[10px] tracking-tight ${value ? 'text-indigo-700' : 'text-slate-400'}`}>{label}</span>
     <div className={`w-12 h-6 rounded-full relative transition-all ${value ? 'bg-indigo-500' : 'bg-slate-200'}`}>
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${value ? 'left-7' : 'left-1'}`}></div>
     </div>
  </div>
);

const ChildDetail = ({ child, onBack }: { child: Crianca, onBack: () => void }) => {
  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in slide-in-from-right-4 duration-500 pb-20">
      <button onClick={onBack} className="flex items-center gap-2 font-black text-[10px] uppercase text-indigo-600 bg-indigo-50 px-6 py-4 rounded-2xl hover:bg-indigo-100 transition-all">
        ← Voltar à Lista
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-white p-10 rounded-[4rem] shadow-xl border-4 border-slate-50 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-indigo-500"></div>
            <img src={child.avatar} className="w-48 h-48 rounded-[3rem] mx-auto shadow-2xl mb-6 border-8 border-white rotate-2 bg-slate-100" />
            <h3 className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-2">{child.nome}</h3>
            <p className="text-indigo-600 font-black uppercase tracking-widest text-[9px]">Explorador da Sala {child.salaId}</p>
          </div>
          
          <div className="bg-white p-8 rounded-[3rem] shadow-xl border-4 border-slate-50 space-y-6">
             <h4 className="font-black uppercase text-[10px] text-slate-300 tracking-[0.2em] flex items-center gap-2 border-b-2 border-slate-50 pb-4">
                <Shield className="w-4 h-4" /> Autorizações Ativas
             </h4>
             <div className="space-y-4">
                <StatusItem label="Fotos & Vídeo" value={child.aut_fotos} />
                <StatusItem label="Saídas Pedagógicas" value={child.aut_saidas} />
                <StatusItem label="Utilização de Imagem" value={child.aut_imagem} />
                <StatusItem label="Medicação S.O.S" value={child.aut_medicacao} />
             </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-10">
           <section className="bg-white p-12 rounded-[4rem] shadow-xl border-4 border-slate-50">
              <h4 className="text-2xl font-black text-slate-800 mb-10 flex items-center gap-4">
                 <Info className="w-8 h-8 text-indigo-500" /> Contactos de Emergência
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-rose-50 p-8 rounded-[3rem] border-4 border-rose-100">
                 <div>
                    <span className="text-[9px] font-black text-rose-300 uppercase tracking-widest">Responsável</span>
                    <p className="text-xl font-black text-rose-700">{child.emergencia.nome || "Ainda não definido"}</p>
                 </div>
                 <div>
                    <span className="text-[9px] font-black text-rose-300 uppercase tracking-widest">Contacto Directo</span>
                    <p className="text-xl font-black text-rose-700 tracking-tighter">{child.emergencia.telefone || "N/A"}</p>
                 </div>
              </div>
           </section>

           <section className="bg-white p-12 rounded-[4rem] shadow-xl border-4 border-slate-50">
              <h4 className="text-2xl font-black text-slate-800 mb-8">Informação Médica & Saúde</h4>
              <div className="grid grid-cols-2 gap-10">
                 <DetailInfo label="Grupo Sanguíneo" value={child.grupoSanguineo || "Não informado"} />
                 <DetailInfo label="Médico Assistente" value={child.medicoAssistente || "Não informado"} />
                 <DetailInfo label="Regime Alimentar" value={child.regime} />
                 <DetailInfo label="Alergias" value={child.alergias || "Sem registo de alergias"} />
                 <DetailInfo label="Doenças Crónicas" value={child.doencasCronicas || "Nenhuma"} />
                 <DetailInfo label="SNS / Utente" value={child.sns || "N/A"} />
              </div>
           </section>
        </div>
      </div>
    </div>
  );
};

const StatusItem = ({ label, value }: { label: string, value: boolean }) => (
  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tight">
    <span className="text-slate-500">{label}</span>
    <span className={`px-4 py-1.5 rounded-xl border-2 ${value ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
      {value ? 'SIM' : 'NÃO'}
    </span>
  </div>
);

const DetailInfo = ({ label, value }: { label: string, value: string }) => (
  <div className="space-y-1">
    <span className="text-[9px] font-black text-slate-300 uppercase tracking-[0.1em]">{label}</span>
    <p className="font-black text-slate-700 uppercase text-xs">{value}</p>
  </div>
);
