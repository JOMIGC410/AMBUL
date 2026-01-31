
export type UserRole = "DIRECTORA" | "EDUCADORA";

export interface Instituicao {
  nome: string;
  morada: string;
}

export interface Sala {
  id: string;
  nome: string;
  capacidade: number;
  educadora: string;
  auxiliar: string;
  cor: string;
}

export interface Progenitor {
  nome: string;
  parentesco: string;
  cc_nif: string;
  telefone: string;
  email: string;
  profissao: string;
  entidade: string;
  horario: string;
}

export interface AutorizacaoRecolha {
  nome: string;
  parentesco: string;
  telefone: string;
  cc: string;
}

export interface Crianca {
  id: string;
  ativo: boolean;
  avatar: string; // Base64 ou URL
  nome: string;
  dataNascimento: string;
  sexo: "M" | "F";
  nacionalidade: string;
  cc: string;
  nif: string;
  sns: string;
  grupoSanguineo?: string;
  morada: string;
  salaId: string;
  progenitores: Progenitor[];
  entrada: string;
  saida: string;
  prolongamento: boolean;
  diasFrequencia: string[];
  regime: string;
  alergias: string;
  intolerancias: string;
  restricoes: string;
  vacinas: boolean;
  doencasCronicas: string;
  necessidadesEspeciais: boolean;
  medicacao: string;
  medicoAssistente: string;
  esfincteres: string;
  autonomia: string;
  sono: string;
  comportamento: string;
  nee: string;
  autorizados: AutorizacaoRecolha[];
  emergencia: { nome: string; telefone: string; relacao: string };
  aut_fotos: boolean;
  aut_saidas: boolean;
  aut_imagem: boolean;
  aut_medicacao: boolean;
  observacoesPedagogicas: string[];
}

export interface PlanoDia {
  data: string;
  intencionalidade: string;
  areasConteudo: string[];
  atividades: string;
  recursos: string;
  observacoesGerais: string;
}

export interface RelatorioIA {
  analiseGeral: string;
  pontosFortes: string[];
  areasMelhoria: string[];
  sugestoesPedagogicas: string[];
  metodosSugeridos: string;
}

export interface HistoriaGerada {
  titulo: string;
  conto: string;
  moral: string;
  imagemUrl?: string;
}

export type PictogramaTipo = "FELIZ" | "TRISTE" | "ZANGADO" | "CALMO" | "CANSADO" | "ENTUSIASMADO" | "FOCADO" | "DISTRAIDO" | "COOPERATIVO" | "RETICENTE";

export type NivelEvolucao = "INICIO" | "DESENVOLVIMENTO" | "CONSOLIDADO";

export interface JogoGerado {
  titulo: string;
  objetivos: string[];
  materiais: string[];
  regras: string[];
  variante: string;
}

export interface Atividade {
  id: string;
  nome: string;
  tipo: 'EXPRESSAO' | 'LINGUAGEM' | 'MUSICA' | 'MOVIMENTO' | 'SOCIAL';
  objetivos: string[];
}

export interface DiaPedagogico {
  id: string;
  dataISO: string;
  climaGrupo?: PictogramaTipo;
  plano?: PlanoDia;
  observacoes: string;
}

export interface EventoEscolar {
  data: string; // YYYY-MM-DD
  titulo: string;
  tipo: 'FERIADO' | 'EVENTO' | 'REUNIAO';
}
