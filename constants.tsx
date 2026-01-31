
import React from 'react';
import { 
  Smile, Frown, Angry, Coffee, Zap, Target, 
  EyeOff, Users, HelpCircle, Sun, Heart,
  Music, Move, MessageCircle, Palette, Leaf, Sprout, TreeDeciduous,
  Shapes, Sparkles, BookOpen, Star, Rocket
} from 'lucide-react';
import { PictogramaTipo, NivelEvolucao } from './types';

export const PICTOGRAMA_MAP: Record<PictogramaTipo, { icon: React.ReactNode, label: string, color: string, bg: string }> = {
  FELIZ: { icon: <Smile className="w-5 h-5" />, label: "Feliz", color: "text-amber-500", bg: "bg-amber-100" },
  TRISTE: { icon: <Frown className="w-5 h-5" />, label: "Triste", color: "text-sky-400", bg: "bg-sky-100" },
  ZANGADO: { icon: <Angry className="w-5 h-5" />, label: "Zangado", color: "text-rose-500", bg: "bg-rose-100" },
  CALMO: { icon: <Sun className="w-5 h-5" />, label: "Calmo", color: "text-lime-500", bg: "bg-lime-100" },
  CANSADO: { icon: <Coffee className="w-5 h-5" />, label: "Cansado", color: "text-slate-400", bg: "bg-slate-200" },
  ENTUSIASMADO: { icon: <Zap className="w-5 h-5" />, label: "Festa!", color: "text-fuchsia-500", bg: "bg-fuchsia-100" },
  FOCADO: { icon: <Target className="w-5 h-5" />, label: "Focado", color: "text-indigo-500", bg: "bg-indigo-100" },
  DISTRAIDO: { icon: <EyeOff className="w-5 h-5" />, label: "Nuvens", color: "text-orange-400", bg: "bg-orange-100" },
  COOPERATIVO: { icon: <Users className="w-5 h-5" />, label: "Equipa", color: "text-teal-500", bg: "bg-teal-100" },
  RETICENTE: { icon: <HelpCircle className="w-5 h-5" />, label: "Pensa", color: "text-violet-400", bg: "bg-violet-100" },
};

export const EVOLUCAO_MAP: Record<NivelEvolucao, { icon: React.ReactNode, label: string, color: string }> = {
  INICIO: { icon: <Sprout className="w-6 h-6" />, label: "Semente", color: "text-orange-500" },
  DESENVOLVIMENTO: { icon: <Leaf className="w-6 h-6" />, label: "Crescer", color: "text-lime-500" },
  CONSOLIDADO: { icon: <TreeDeciduous className="w-6 h-6" />, label: "Árvore", color: "text-emerald-700" },
};

export const MENU_ICONS = {
  HOME: <Rocket className="w-6 h-6" />,
  KIDS: <Shapes className="w-6 h-6" />,
  ACTIVITY: <Sparkles className="w-6 h-6" />,
  EDU: <BookOpen className="w-6 h-6" />,
  ROOMS: <Star className="w-6 h-6" />
};
