import React, { useState } from 'react';
import { DigitalCard, Product, SocialPlatform } from '../types/index.ts';
import { formatFCFA, generateWhatsAppOrderUrl } from '../utils/formatters.ts';
import { StorageService } from '../utils/storage.ts';
import { detectThemeLuminance } from '../utils/themeLuminance.ts';
import { ShareModal } from './ShareModal.tsx';
import { 
  Sparkles, 
  MessageCircle, 
  Edit3, 
  QrCode, 
  Share2, 
  ExternalLink, 
  ShoppingBag, 
  Crown, 
  Gem, 
  X, 
  Check, 
  Eye, 
  Lock, 
  UserCheck, 
  Palette,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { 
  VerifiedBlueTick, 
  WhatsAppLogo, 
  InstagramLogo, 
  FacebookLogo, 
  TikTokLogo, 
  YouTubeLogo, 
  GoldenWebGlobe 
} from './SocialIcons.tsx';

export interface ThemeStyleDefinition {
  label: string;
  isLight?: boolean;
  wrapper: string;
  cardBg: string;
  cardBorder: string;
  bannerGradient: string;
  bannerOverlay: string;
  glow1: string;
  glow2: string;
  titleText: string;
  mainText: string;
  subText: string;
  bioText: string;
  socialCard: string;
  vCardBtn: string;
  badgeBg: string;
  productCard: string;
  productTitle: string;
  productPrice: string;
}

// 1. LES 3 COULEURS DE BASE DE L'OFFRE PRO (5 000 FCFA)
// 2. LES 16+ DESIGNS LUXE ET COULEURS COMPLEXES RÉSERVÉS À L'OFFRE ÉLITE VIP (10 000 FCFA)
export const LUXURY_THEMES: Record<string, ThemeStyleDefinition> = {
  // --- THÈMES PRO (3 COULEURS DE BASE) ---
  noir_sombre: {
    label: 'Noir Sombre Classique',
    isLight: false,
    wrapper: 'bg-[#0A0A0D] text-[#FAF8F5]',
    cardBg: 'bg-[#121217]',
    cardBorder: 'border-zinc-700/60 shadow-[0_25px_60px_rgba(0,0,0,0.9)]',
    bannerGradient: 'from-zinc-800 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.1),_transparent_75%)]',
    glow1: 'bg-zinc-700/10',
    glow2: 'bg-zinc-600/10',
    titleText: 'text-white font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-zinc-300 font-semibold',
    bioText: 'text-zinc-300 font-medium',
    socialCard: 'bg-[#181822] hover:bg-[#20202e] border-zinc-700/40 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-zinc-800 text-zinc-200 border-zinc-600 font-bold',
    productCard: 'bg-[#16161F] border-zinc-800 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-zinc-200 font-black',
  },
  bleu_nuit: {
    label: 'Bleu Nuit Professionnel',
    isLight: false,
    wrapper: 'bg-[#060D1A] text-[#FAF8F5]',
    cardBg: 'bg-[#0B1528]',
    cardBorder: 'border-blue-500/40 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(59,130,246,0.15)]',
    bannerGradient: 'from-blue-900/60 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_transparent_75%)]',
    glow1: 'bg-blue-600/10',
    glow2: 'bg-cyan-600/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-white to-cyan-300 font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-blue-100 font-semibold',
    bioText: 'text-blue-200/90 font-medium',
    socialCard: 'bg-[#0E1C33] hover:bg-[#132746] border-blue-500/30 text-white font-bold shadow-sm',
    vCardBtn: 'bg-blue-900/50 hover:bg-blue-900/80 text-white border-blue-400/40 font-bold shadow-md',
    badgeBg: 'bg-blue-500/20 text-blue-200 border-blue-500/40 font-bold',
    productCard: 'bg-[#0D1A30] border-blue-500/25 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-cyan-300 font-black',
  },
  gris_classique: {
    label: 'Gris Classique Anthracite',
    isLight: false,
    wrapper: 'bg-[#101216] text-[#FAF8F5]',
    cardBg: 'bg-[#181B22]',
    cardBorder: 'border-gray-600/40 shadow-[0_25px_60px_rgba(0,0,0,0.9)]',
    bannerGradient: 'from-gray-700/60 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.15),_transparent_75%)]',
    glow1: 'bg-gray-500/10',
    glow2: 'bg-slate-500/10',
    titleText: 'text-white font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-gray-200 font-semibold',
    bioText: 'text-gray-300 font-medium',
    socialCard: 'bg-[#20242D] hover:bg-[#282D38] border-gray-600/40 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-gray-700/40 text-gray-200 border-gray-500/40 font-bold',
    productCard: 'bg-[#1D2129] border-gray-700/40 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-gray-100 font-black',
  },

  // --- THÈMES LUXE ÉLITE VIP (16+ DESIGNS PREMIUMS) ---
  or_obsidienne: {
    label: '✨ Obsidienne & Lignes Or',
    isLight: false,
    wrapper: 'bg-[#070709] text-[#FAF8F5]',
    cardBg: 'bg-[#0d0d12]',
    cardBorder: 'border-[#D4AF37]/50 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(212,175,55,0.18)]',
    bannerGradient: 'from-[#1C1A14] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(212,175,55,0.3),_transparent_75%)]',
    glow1: 'bg-[#D4AF37]/5',
    glow2: 'bg-[#AA7C11]/5',
    titleText: 'text-gold-gradient font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-gray-200 font-semibold',
    bioText: 'text-gray-300 font-medium',
    socialCard: 'bg-[#14141d]/90 hover:bg-[#1e1e2c] border-white/10 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-[#D4AF37]/20 text-[#D4AF37] border-[#D4AF37]/50 font-bold',
    productCard: 'bg-[#14141d] border-white/10 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-gold-gradient font-black',
  },
  marbre_blanc: {
    label: '🏛️ Marbre Blanc Impérial',
    isLight: true,
    wrapper: 'bg-[#F2EFE9] text-[#111115]',
    cardBg: 'bg-[#FFFFFF]/95 backdrop-blur-xl',
    cardBorder: 'border-[#C59B27]/70 shadow-[0_25px_60px_rgba(0,0,0,0.12),0_0_30px_rgba(197,155,39,0.18)]',
    bannerGradient: 'from-[#EBE4D5] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(197,155,39,0.25),_transparent_75%)]',
    glow1: 'bg-[#C59B27]/12',
    glow2: 'bg-[#AA7C11]/8',
    titleText: 'text-[#111115] font-black',
    mainText: 'text-[#111115] font-black',
    subText: 'text-[#242430] font-bold',
    bioText: 'text-[#2D2D3B] font-semibold',
    socialCard: 'bg-[#F7F4EE] hover:bg-[#EEE7DA] border-[#C59B27]/30 text-[#111115] font-bold shadow-sm',
    vCardBtn: 'bg-[#111115] hover:bg-[#252530] text-white border-black font-bold shadow-md',
    badgeBg: 'bg-[#C59B27]/20 text-[#7C5A0A] border-[#C59B27]/50 font-black',
    productCard: 'bg-[#FAF8F5] border-[#C59B27]/30 text-[#111115] shadow-sm',
    productTitle: 'text-[#111115] font-black',
    productPrice: 'text-[#8E6D14] font-black',
  },
  carbone_luxe: {
    label: '🏁 Fibre de Carbone Luxe',
    isLight: false,
    wrapper: 'bg-[#08080A] text-[#FAF8F5]',
    cardBg: 'bg-[#0F1014]',
    cardBorder: 'border-zinc-500/50 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(255,255,255,0.06)]',
    bannerGradient: 'from-zinc-800 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.2),_transparent_75%)]',
    glow1: 'bg-zinc-600/10',
    glow2: 'bg-zinc-800/10',
    titleText: 'text-white font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-zinc-200 font-semibold',
    bioText: 'text-zinc-300 font-medium',
    socialCard: 'bg-[#17181F] hover:bg-[#20222B] border-zinc-700/60 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-zinc-700/40 text-zinc-100 border-zinc-500/50 font-bold',
    productCard: 'bg-[#14151B] border-zinc-800 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-white font-black',
  },
  acier_brosse: {
    label: '🛡️ Acier Brossé Inoxydable',
    isLight: false,
    wrapper: 'bg-[#111317] text-[#FAF8F5]',
    cardBg: 'bg-[#1A1E24]',
    cardBorder: 'border-slate-400/50 shadow-[0_25px_60px_rgba(0,0,0,0.85)]',
    bannerGradient: 'from-slate-700/70 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(226,232,240,0.25),_transparent_75%)]',
    glow1: 'bg-slate-400/10',
    glow2: 'bg-gray-400/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-slate-200 font-semibold',
    bioText: 'text-slate-300 font-medium',
    socialCard: 'bg-[#222730] hover:bg-[#2A313C] border-slate-500/40 text-white font-bold shadow-sm',
    vCardBtn: 'bg-slate-700/50 hover:bg-slate-700/80 text-white border-slate-400/40 font-bold shadow-md',
    badgeBg: 'bg-slate-600/30 text-slate-100 border-slate-400/40 font-bold',
    productCard: 'bg-[#1F242C] border-slate-700/50 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-slate-100 font-black',
  },
  emeraude_or: {
    label: '🌿 Velours Émeraude & Or',
    isLight: false,
    wrapper: 'bg-[#03140d] text-[#FAF8F5]',
    cardBg: 'bg-[#072015]',
    cardBorder: 'border-[#4ade80]/40 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(74,222,128,0.15)]',
    bannerGradient: 'from-[#0c3121] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(74,222,128,0.3),_transparent_75%)]',
    glow1: 'bg-[#4ade80]/8',
    glow2: 'bg-[#D4AF37]/5',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-[#86efac] via-[#D4AF37] to-[#4ade80] font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-emerald-100 font-semibold',
    bioText: 'text-emerald-200/90 font-medium',
    socialCard: 'bg-[#0c2e1f] hover:bg-[#123e2b] border-[#4ade80]/25 text-white font-bold shadow-sm',
    vCardBtn: 'bg-[#0c2e1f] hover:bg-[#154631] text-white border-[#4ade80]/35 font-bold shadow-md',
    badgeBg: 'bg-[#4ade80]/20 text-[#86efac] border-[#4ade80]/50 font-bold',
    productCard: 'bg-[#0b291c] border-[#4ade80]/20 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#86efac] font-black',
  },
  saphir_nuit: {
    label: '💎 Saphir Bleu Nuit',
    isLight: false,
    wrapper: 'bg-[#050C1B] text-[#FAF8F5]',
    cardBg: 'bg-[#0A162E]',
    cardBorder: 'border-[#38BDF8]/45 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(56,189,248,0.18)]',
    bannerGradient: 'from-[#11244C] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.3),_transparent_75%)]',
    glow1: 'bg-[#38BDF8]/10',
    glow2: 'bg-[#0284C7]/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-[#BAE6FD] via-white to-[#38BDF8] font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-sky-100 font-semibold',
    bioText: 'text-sky-200/90 font-medium',
    socialCard: 'bg-[#0F2245] hover:bg-[#152F5F] border-[#38BDF8]/30 text-white font-bold shadow-sm',
    vCardBtn: 'bg-[#0F2245] hover:bg-[#163469] text-white border-[#38BDF8]/40 font-bold shadow-md',
    badgeBg: 'bg-[#38BDF8]/20 text-[#7DD3FC] border-[#38BDF8]/50 font-bold',
    productCard: 'bg-[#0D1E3E] border-[#38BDF8]/20 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#38BDF8] font-black',
  },
  rose_quartz: {
    label: '🌸 Rose Quartz & Or Rose',
    isLight: false,
    wrapper: 'bg-[#1E1118] text-[#FAF8F5]',
    cardBg: 'bg-[#281621]',
    cardBorder: 'border-[#E8A598]/50 shadow-[0_25px_60px_rgba(232,165,152,0.22)]',
    bannerGradient: 'from-[#3b1c2f] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(232,165,152,0.25),_transparent_75%)]',
    glow1: 'bg-[#E8A598]/8',
    glow2: 'bg-[#AA7C11]/5',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-[#FBD5CE] via-[#E8A598] to-[#F7B0A3] font-black',
    mainText: 'text-white font-bold',
    subText: 'text-rose-100 font-bold',
    bioText: 'text-rose-200/90 font-medium',
    socialCard: 'bg-[#341b2a] hover:bg-[#432336] border-[#E8A598]/35 text-white font-bold shadow-sm',
    vCardBtn: 'bg-[#3b1e30] hover:bg-[#4d273f] text-white border-[#E8A598]/50 font-bold shadow-md',
    badgeBg: 'bg-[#E8A598]/25 text-[#FBD5CE] border-[#E8A598]/50 font-bold',
    productCard: 'bg-[#2f1827] border-[#E8A598]/25 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#FBD5CE] font-bold',
  },
  cuir_noir: {
    label: '💼 Cuir Noir Texturé Prestige',
    isLight: false,
    wrapper: 'bg-[#09090C] text-[#FAF8F5]',
    cardBg: 'bg-[#111116]',
    cardBorder: 'border-[#AA7C11]/50 shadow-[0_25px_60px_rgba(0,0,0,0.95)]',
    bannerGradient: 'from-[#1C1814] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(170,124,17,0.2),_transparent_75%)]',
    glow1: 'bg-[#AA7C11]/5',
    glow2: 'bg-zinc-800/10',
    titleText: 'text-gold-gradient font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-gray-300 font-semibold',
    bioText: 'text-gray-300 font-medium',
    socialCard: 'bg-[#181820] hover:bg-[#20202B] border-[#AA7C11]/30 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-[#AA7C11]/20 text-[#D4AF37] border-[#AA7C11]/40 font-bold',
    productCard: 'bg-[#15151D] border-white/10 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-gold-gradient font-black',
  },
  ivoire_or: {
    label: '📜 Ivoire Pur & Bordures Or',
    isLight: true,
    wrapper: 'bg-[#F6F3EC] text-[#111115]',
    cardBg: 'bg-[#FFFFFF]/95 backdrop-blur-xl',
    cardBorder: 'border-[#AA7C11]/60 shadow-[0_25px_60px_rgba(170,124,17,0.18)]',
    bannerGradient: 'from-[#EEE5D3] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(170,124,17,0.2),_transparent_75%)]',
    glow1: 'bg-[#AA7C11]/10',
    glow2: 'bg-[#D4AF37]/8',
    titleText: 'text-[#111115] font-black',
    mainText: 'text-[#111115] font-black',
    subText: 'text-[#20202A] font-bold',
    bioText: 'text-[#2C2C38] font-semibold',
    socialCard: 'bg-[#F5EFE3] hover:bg-[#EDE3D0] border-[#AA7C11]/35 text-[#111115] font-bold shadow-sm',
    vCardBtn: 'bg-[#111115] hover:bg-[#252530] text-white border-black font-bold shadow-md',
    badgeBg: 'bg-[#AA7C11]/20 text-[#7C5A0A] border-[#AA7C11]/50 font-black',
    productCard: 'bg-[#FAF7F0] border-[#AA7C11]/30 text-[#111115] shadow-sm',
    productTitle: 'text-[#111115] font-black',
    productPrice: 'text-[#7C5A0A] font-black',
  },
  or_champagne: {
    label: '🥂 Or Champagne Métallisé',
    isLight: false,
    wrapper: 'bg-[#0E0C06] text-[#FAF8F5]',
    cardBg: 'bg-[#19150B]',
    cardBorder: 'border-[#DFB752]/60 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_40px_rgba(223,183,82,0.22)]',
    bannerGradient: 'from-[#3A2F11] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(223,183,82,0.35),_transparent_75%)]',
    glow1: 'bg-[#DFB752]/10',
    glow2: 'bg-[#AA7C11]/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-[#FFF6D4] via-[#DFB752] to-[#B38722] font-black',
    mainText: 'text-white font-bold',
    subText: 'text-[#F5E8BE] font-bold',
    bioText: 'text-[#EFE2B3] font-medium',
    socialCard: 'bg-[#251E0E] hover:bg-[#322914] border-[#DFB752]/40 text-white font-bold shadow-sm',
    vCardBtn: 'bg-gold-gradient text-black font-bold shadow-md',
    badgeBg: 'bg-[#DFB752]/25 text-[#FDF4CD] border-[#DFB752]/60 font-black',
    productCard: 'bg-[#201A0C] border-[#DFB752]/30 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#FDF4CD] font-black',
  },
  blanc_pur: {
    label: '⚪ Blanc Pur & Titane Argent',
    isLight: true,
    wrapper: 'bg-[#F9FAFB] text-[#111115]',
    cardBg: 'bg-[#FFFFFF]/95 backdrop-blur-xl',
    cardBorder: 'border-slate-300 shadow-[0_20px_50px_rgba(0,0,0,0.08)]',
    bannerGradient: 'from-slate-200/70 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(0,0,0,0.05),_transparent_75%)]',
    glow1: 'bg-slate-300/30',
    glow2: 'bg-zinc-200/30',
    titleText: 'text-[#111115] font-black',
    mainText: 'text-[#111115] font-black',
    subText: 'text-[#1F2937] font-bold',
    bioText: 'text-[#374151] font-semibold',
    socialCard: 'bg-[#F3F4F6] hover:bg-[#E5E7EB] border-slate-300 text-[#111115] font-bold shadow-sm',
    vCardBtn: 'bg-[#111115] hover:bg-[#1F2937] text-white border-black font-bold shadow-md',
    badgeBg: 'bg-slate-100 text-slate-800 border-slate-300 font-bold',
    productCard: 'bg-[#FFFFFF] border-slate-200 text-[#111115] shadow-sm',
    productTitle: 'text-[#111115] font-bold',
    productPrice: 'text-[#047857] font-black',
  },
  marbre_noir: {
    label: '🏛️ Marbre Noir Impérial',
    isLight: false,
    wrapper: 'bg-[#09090c] text-[#FAF8F5]',
    cardBg: 'bg-[#121217]',
    cardBorder: 'border-white/30 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_35px_rgba(255,255,255,0.08)]',
    bannerGradient: 'from-[#202028] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.2),_transparent_75%)]',
    glow1: 'bg-white/5',
    glow2: 'bg-[#D4AF37]/5',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-white via-[#E5E7EB] to-[#D4AF37] font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-gray-200 font-semibold',
    bioText: 'text-gray-300 font-medium',
    socialCard: 'bg-[#1a1a23] hover:bg-[#252531] border-white/15 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-white/15 text-white border-white/30 font-bold',
    productCard: 'bg-[#181820] border-white/10 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-gold-gradient font-black',
  },
  platine_glace: {
    label: '❄️ Platine Glacé & Cristaux',
    isLight: true,
    wrapper: 'bg-[#F0F4F8] text-[#111115]',
    cardBg: 'bg-[#FFFFFF]/95 backdrop-blur-xl',
    cardBorder: 'border-sky-300 shadow-[0_25px_60px_rgba(186,230,253,0.3)]',
    bannerGradient: 'from-sky-100 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.2),_transparent_75%)]',
    glow1: 'bg-sky-200/40',
    glow2: 'bg-blue-100/40',
    titleText: 'text-[#0F172A] font-black',
    mainText: 'text-[#0F172A] font-black',
    subText: 'text-[#1E293B] font-bold',
    bioText: 'text-[#334155] font-semibold',
    socialCard: 'bg-[#F8FAFC] hover:bg-[#E2E8F0] border-sky-200 text-[#0F172A] font-bold shadow-sm',
    vCardBtn: 'bg-[#0F172A] hover:bg-[#1E293B] text-white border-black font-bold shadow-md',
    badgeBg: 'bg-sky-100 text-sky-800 border-sky-300 font-bold',
    productCard: 'bg-[#FFFFFF] border-sky-200 text-[#0F172A] shadow-sm',
    productTitle: 'text-[#0F172A] font-bold',
    productPrice: 'text-sky-700 font-black',
  },
  rubis_royal: {
    label: '👑 Rubis Royal & Or Rouge',
    isLight: false,
    wrapper: 'bg-[#160608] text-[#FAF8F5]',
    cardBg: 'bg-[#220B0F]',
    cardBorder: 'border-rose-500/50 shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_35px_rgba(244,63,94,0.2)]',
    bannerGradient: 'from-rose-950 to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(244,63,94,0.3),_transparent_75%)]',
    glow1: 'bg-rose-600/10',
    glow2: 'bg-amber-600/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-rose-200 via-rose-100 to-amber-200 font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-rose-100 font-semibold',
    bioText: 'text-rose-200/90 font-medium',
    socialCard: 'bg-[#2C1015] hover:bg-[#3A161E] border-rose-500/30 text-white font-bold shadow-sm',
    vCardBtn: 'bg-rose-900/60 hover:bg-rose-900/90 text-white border-rose-400/40 font-bold shadow-md',
    badgeBg: 'bg-rose-500/20 text-rose-200 border-rose-500/40 font-bold',
    productCard: 'bg-[#270E13] border-rose-500/25 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-rose-300 font-black',
  },
  onyx_or: {
    label: '⬛ Onyx Profond & Lignes Géométriques',
    isLight: false,
    wrapper: 'bg-[#040406] text-[#FAF8F5]',
    cardBg: 'bg-[#0A0A0E]',
    cardBorder: 'border-[#E5C158]/55 shadow-[0_25px_60px_rgba(0,0,0,0.95)]',
    bannerGradient: 'from-[#17140B] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(229,193,88,0.25),_transparent_75%)]',
    glow1: 'bg-[#E5C158]/8',
    glow2: 'bg-amber-700/8',
    titleText: 'text-gold-gradient font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-gray-200 font-semibold',
    bioText: 'text-gray-300 font-medium',
    socialCard: 'bg-[#121218] hover:bg-[#1B1B24] border-[#E5C158]/35 text-white font-bold shadow-sm',
    vCardBtn: 'bg-white/10 hover:bg-white/15 text-white border-white/20 font-bold shadow-md',
    badgeBg: 'bg-[#E5C158]/20 text-[#E5C158] border-[#E5C158]/50 font-bold',
    productCard: 'bg-[#101015] border-white/10 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#E5C158] font-black',
  },
  bronze_antique: {
    label: '🏺 Bronze Antique & Cuivre',
    isLight: false,
    wrapper: 'bg-[#0F0C0A] text-[#FAF8F5]',
    cardBg: 'bg-[#191410]',
    cardBorder: 'border-[#CD7F32]/50 shadow-[0_25px_60px_rgba(0,0,0,0.9)]',
    bannerGradient: 'from-[#321E12] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(205,127,50,0.25),_transparent_75%)]',
    glow1: 'bg-[#CD7F32]/10',
    glow2: 'bg-amber-900/10',
    titleText: 'text-transparent bg-clip-text bg-gradient-to-r from-[#FDE8D0] via-[#CD7F32] to-[#B87333] font-bold',
    mainText: 'text-white font-bold',
    subText: 'text-amber-100 font-semibold',
    bioText: 'text-amber-200/90 font-medium',
    socialCard: 'bg-[#221A15] hover:bg-[#2F241D] border-[#CD7F32]/35 text-white font-bold shadow-sm',
    vCardBtn: 'bg-[#CD7F32]/30 hover:bg-[#CD7F32]/50 text-white border-[#CD7F32]/50 font-bold shadow-md',
    badgeBg: 'bg-[#CD7F32]/25 text-[#FDE8D0] border-[#CD7F32]/50 font-bold',
    productCard: 'bg-[#1E1712] border-[#CD7F32]/25 text-white',
    productTitle: 'text-white font-bold',
    productPrice: 'text-[#FDE8D0] font-black',
  },
  ivoire_prestige: {
    label: '📜 Ivoire Prestige (Classique)',
    isLight: true,
    wrapper: 'bg-[#F5F2EB] text-[#111115]',
    cardBg: 'bg-[#FFFFFF]/95 backdrop-blur-xl',
    cardBorder: 'border-[#AA7C11]/55 shadow-[0_20px_50px_rgba(170,124,17,0.22)]',
    bannerGradient: 'from-[#EFE7D8] to-transparent',
    bannerOverlay: 'bg-[radial-gradient(circle_at_top,_rgba(170,124,17,0.2),_transparent_75%)]',
    glow1: 'bg-[#AA7C11]/8',
    glow2: 'bg-[#D4AF37]/8',
    titleText: 'text-[#111115] font-black',
    mainText: 'text-[#111115] font-black',
    subText: 'text-[#1c1c24] font-bold',
    bioText: 'text-[#2b2b36] font-semibold',
    socialCard: 'bg-[#F3EEE3] hover:bg-[#EAE2D2] border-[#AA7C11]/30 text-[#111115] font-bold shadow-sm',
    vCardBtn: 'bg-[#111115] hover:bg-[#252530] text-[#FAF8F5] border-black font-bold shadow-md',
    badgeBg: 'bg-[#AA7C11]/20 text-[#6B4D06] border-[#AA7C11]/50 font-black',
    productCard: 'bg-[#FAF7F2] border-[#AA7C11]/25 text-[#111115]',
    productTitle: 'text-[#111115] font-black',
    productPrice: 'text-[#7C5A0A] font-black',
  },
};

export function normalizeTheme(theme?: string): string {
  if (!theme) return 'or_obsidienne';
  const t = theme.toLowerCase().trim();
  if (LUXURY_THEMES[t]) return t;
  if (t === 'obsidienne_or') return 'or_obsidienne';
  if (t === 'ivoire_or') return 'ivoire_or';
  if (t === 'marbre_blanc') return 'marbre_blanc';
  if (t.includes('emeraude') || t.includes('emerald')) return 'emeraude_or';
  if (t.includes('marbre')) return 'marbre_noir';
  if (t.includes('ivoire')) return 'ivoire_or';
  if (t.includes('rose') || t.includes('quartz')) return 'rose_quartz';
  if (t.includes('carbone')) return 'carbone_luxe';
  if (t.includes('acier')) return 'acier_brosse';
  if (t.includes('saphir')) return 'saphir_nuit';
  if (t.includes('champagne')) return 'or_champagne';
  if (t.includes('cuir')) return 'cuir_noir';
  if (t.includes('blanc')) return 'blanc_pur';
  if (t.includes('bleu')) return 'bleu_nuit';
  if (t.includes('gris')) return 'gris_classique';
  if (t.includes('noir')) return 'noir_sombre';
  return 'or_obsidienne';
}

interface DigitalCardViewProps {
  card: DigitalCard;
  onOpenEditWizard: () => void;
  onOpenPhysicalStudio: () => void;
  onOpenPricingModal: () => void;
  onOpenPaymentModal: (plan: 'pro' | 'elite') => void;
  isOwner: boolean;
  isPublicView?: boolean;
  userCards?: DigitalCard[];
  onSelectUserCard?: (cardId: string) => void;
  onCreateNewCard?: () => void;
  onBackToMarketplace?: () => void;
  onCardUpdated?: (updated: DigitalCard) => void;
  onOpenAuthModal?: () => void;
}

export const DigitalCardView: React.FC<DigitalCardViewProps> = ({
  card,
  onOpenEditWizard,
  onOpenPhysicalStudio,
  onOpenPricingModal,
  onOpenPaymentModal,
  isOwner,
  isPublicView = false,
  userCards = [],
  onSelectUserCard,
  onCreateNewCard,
  onBackToMarketplace,
  onCardUpdated,
  onOpenAuthModal,
}) => {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isPublicVisitorPreview, setIsPublicVisitorPreview] = useState(false);
  const [showLockedStudioModal, setShowLockedStudioModal] = useState(false);

  const isFree = card.subscriptionTier === 'gratuit';
  const isPro = card.subscriptionTier === 'pro';
  const isElite = card.subscriptionTier === 'elite';

  // Strictly check if Blue Tick is active (Only Pro & Elite tiers)
  const showBlueTick = (isPro || isElite) && card.hasVerifiedBlueTick !== false;

  // View-Only mode condition:
  // Strictly view-only if public visitor mode, not owner, or preview activated
  const isViewOnlyMode = isPublicView || !isOwner || isPublicVisitorPreview;

  // En mode Visiteur (carte publique), si le forfait est "Gratuit", désactiver le rendu des thèmes premium (affiche un thème basique)
  // La configuration originale du propriétaire en base de données reste 100% intacte.
  const isVisitorViewingFree = isViewOnlyMode && isFree;
  const effectiveTheme = isVisitorViewingFree ? 'gris_classique' : normalizeTheme(card.bannerTheme);
  const currentBg = LUXURY_THEMES[effectiveTheme] || LUXURY_THEMES.gris_classique;

  // Détection automatique de la luminosité pour bascule parfaite entre #111 et #FFF
  const themeLuminance = detectThemeLuminance(effectiveTheme);
  const isLight = themeLuminance.isLight;

  // Safe handler for Carte Élite (Strictly an Élite VIP exclusivity)
  const handleAccessPhysicalStudio = () => {
    if (!isElite) {
      setShowLockedStudioModal(true);
    } else {
      onOpenPhysicalStudio();
    }
  };

  // Change theme by owner with plan permission enforcement
  const handleThemeChange = (newTheme: string) => {
    const isProBase = ['noir_sombre', 'bleu_nuit', 'gris_classique'].includes(newTheme);
    if (!isElite && !isProBase) {
      // Non-elite users attempting to select an elite design are guided to upgrade
      onOpenPaymentModal('elite');
      return;
    }
    const updatedCard: DigitalCard = {
      ...card,
      bannerTheme: newTheme,
    };
    StorageService.saveOrUpdateCard(updatedCard);
    if (onCardUpdated) {
      onCardUpdated(updatedCard);
    }
  };

  // Real Official Vector SVGs
  const renderSocialIcon = (platform: SocialPlatform, url: string) => {
    switch (platform) {
      case 'whatsapp':
        return <WhatsAppLogo size={22} />;
      case 'instagram':
        return <InstagramLogo size={22} />;
      case 'facebook':
        return <FacebookLogo size={22} />;
      case 'tiktok':
        return <TikTokLogo size={22} />;
      case 'youtube':
        return <YouTubeLogo size={22} />;
      default:
        return <GoldenWebGlobe size={22} />;
    }
  };

  // vCard generator for Elite VIP
  const handleDownloadVCard = () => {
    const vcardContent = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${card.displayName}`,
      `ORG:${card.displayName}`,
      `TITLE:${card.titleSlogan || ''}`,
      `TEL;TYPE=CELL:${card.whatsappNumber || ''}`,
      `NOTE:${card.bio || ''}`,
      `URL:${window.location.origin}/?carte=${card.id}`,
      'END:VCARD'
    ].join('\r\n');

    const blob = new Blob([vcardContent], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${card.displayName.replace(/\s+/g, '_')}.vcf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className={`${isPublicView ? 'min-h-screen py-4 sm:py-8' : 'min-h-[calc(100vh-110px)] py-3 sm:py-8'} px-2 sm:px-4 flex flex-col items-center justify-center relative transition-colors duration-500 ${currentBg.wrapper}`}>
      {/* Background Ambient Luxury Glows */}
      <div className={`absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] ${currentBg.glow1} rounded-full blur-[120px] pointer-events-none`} />
      <div className={`absolute bottom-10 right-10 w-[300px] h-[300px] ${currentBg.glow2} rounded-full blur-[100px] pointer-events-none`} />

      {/* Invitation pour visiteurs non connectés (Carte Vierge Découverte) */}
      {!isOwner && !card.ownerEmail && (
        <div className="w-full max-w-[430px] mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-[#1A160E] via-[#241C10] to-[#1A160E] border border-[#D4AF37]/50 shadow-xl flex flex-col items-center text-center gap-2 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37]">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold font-luxury text-gold-gradient">
              Créez votre Carte Digitale de Prestige
            </h4>
            <p className="text-[11px] text-gray-300 mt-0.5">
              Connectez-vous ou inscrivez-vous pour concevoir et publier votre carte de visite intelligente.
            </p>
          </div>
          {onOpenAuthModal && (
            <button
              onClick={onOpenAuthModal}
              className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-gold-gradient text-black hover:opacity-95 transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
            >
              <span>Se Connecter / S'inscrire</span>
            </button>
          )}
        </div>
      )}

      {/* En-tête Supérieur (Strictement masqué en mode visiteur public) */}
      {!isPublicView && (
        <div className="w-full max-w-[430px] mb-3 flex items-center justify-between px-1">
          {/* Si propriétaire, badge d'état */}
          {!isViewOnlyMode ? (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Espace Propriétaire</span>
            </div>
          ) : (
            <div className="text-xs text-gray-400 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Mini-Boutique Officielle</span>
            </div>
          )}

          {/* Bouton Partager */}
          <button
            onClick={() => setIsShareModalOpen(true)}
            className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-gold-gradient text-black shadow-md hover:opacity-95 transition-all flex items-center gap-1.5 active:scale-95"
            title="Partager cette carte digitale"
          >
            <Share2 className="w-3.5 h-3.5 text-black" />
            <span>Partager</span>
          </button>
        </div>
      )}

      {/* Bouton Retour à la Marketplace si visite depuis la Marketplace */}
      {onBackToMarketplace && !isOwner && card.ownerEmail && (
        <div className="w-full max-w-[430px] mb-3">
          <button
            onClick={onBackToMarketplace}
            className="w-full py-2 px-3 rounded-xl text-xs font-bold bg-[#14141d] hover:bg-[#1e1e2b] text-[#FBF0B9] border border-[#D4AF37]/40 shadow-md flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            <span>← Retourner à la Marketplace VIP</span>
          </button>
        </div>
      )}

      {/* Barre Propriétaire avec Sélecteur Déroulant de Fond & Multi-Cartes Élite (100% MASQUÉE POUR LES VISITEURS PUBLICS) */}
      {!isViewOnlyMode && (
        <div className="w-full max-w-[430px] mb-3 bg-[#13131c]/95 backdrop-blur-md border border-[#D4AF37]/35 rounded-2xl p-2.5 flex flex-col gap-2 shadow-lg">
          {/* Ligne 1: Mes Cartes (si Élite VIP) + Sélecteur de Fond */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            {/* Si Élite VIP : Menu Déroulant "Mes Cartes" et Bouton "+ Créer une nouvelle carte" */}
            {isElite && (
              <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                {userCards && userCards.length > 1 && (
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-[#FBF0B9] font-bold">Mes Cartes :</span>
                    <select
                      value={card.id}
                      onChange={(e) => onSelectUserCard?.(e.target.value)}
                      className="bg-[#1b1b26] border border-[#D4AF37]/50 rounded-xl px-2 py-1 text-xs text-[#FBF0B9] font-bold focus:outline-none cursor-pointer max-w-[130px] truncate"
                      title="Changer de carte"
                    >
                      {userCards.map((c) => (
                        <option key={c.id} value={c.id}>
                          📇 {c.displayName}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {/* Bouton [+ Créer une nouvelle carte] réservé Élite VIP */}
                <button
                  onClick={onCreateNewCard}
                  className="px-2 py-1 rounded-xl text-xs font-bold bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#FBF0B9] border border-[#D4AF37]/50 shadow-sm flex items-center gap-1 transition-all active:scale-95"
                  title="Créer une nouvelle carte digitale (Cartes illimitées pour Élite VIP)"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>+ Créer une nouvelle carte</span>
                </button>
              </div>
            )}

            {/* Menu Déroulant Sélection de Fond : 3 Pro de base VS 16+ Designs Élite VIP */}
            <div className="flex items-center gap-1.5 min-w-0 ml-auto">
              <Palette className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
              <label htmlFor="theme-selector-owner" className="text-[11px] text-gray-300 font-semibold hidden xs:inline">
                Fond :
              </label>
              <select
                id="theme-selector-owner"
                value={effectiveTheme}
                onChange={(e) => handleThemeChange(e.target.value)}
                className="bg-[#1b1b26] border border-white/15 focus:border-[#D4AF37] rounded-xl px-2 py-1 text-xs text-white font-semibold focus:outline-none cursor-pointer max-w-[170px] truncate"
                title="Choisir le design de fond de votre carte"
              >
                <optgroup label="Thèmes Pro (3 couleurs de base)">
                  <option value="noir_sombre">🖤 Noir Sombre Classique</option>
                  <option value="bleu_nuit">🌌 Bleu Nuit Pro</option>
                  <option value="gris_classique">⚙️ Gris Anthracite</option>
                </optgroup>
                <optgroup label={isElite ? "👑 16+ Finitions Élite VIP (Inclus)" : "🔒 16+ Finitions Élite VIP (Verrouillés - 10k)"}>
                  <option value="or_obsidienne">✨ Obsidienne & Lignes Or</option>
                  <option value="marbre_blanc">🏛️ Marbre Blanc Impérial</option>
                  <option value="carbone_luxe">🏁 Fibre de Carbone Luxe</option>
                  <option value="acier_brosse">🛡️ Acier Brossé Inox</option>
                  <option value="emeraude_or">🌿 Velours Émeraude & Or</option>
                  <option value="saphir_nuit">💎 Saphir Bleu Nuit</option>
                  <option value="rose_quartz">🌸 Rose Quartz Poudré</option>
                  <option value="cuir_noir">💼 Cuir Noir Texturé</option>
                  <option value="ivoire_or">📜 Ivoire Pur & Bordures Or</option>
                  <option value="or_champagne">🥂 Or Champagne Métal</option>
                  <option value="blanc_pur">⚪ Blanc Pur & Titane</option>
                  <option value="marbre_noir">🏛️ Marbre Noir Impérial</option>
                  <option value="platine_glace">❄️ Platine Glacé Cristaux</option>
                  <option value="rubis_royal">👑 Rubis Royal & Or Rouge</option>
                  <option value="onyx_or">⬛ Onyx Géométrique</option>
                  <option value="bronze_antique">🏺 Bronze Antique Vénitien</option>
                  <option value="ivoire_prestige">📜 Ivoire Prestige</option>
                </optgroup>
              </select>
            </div>
          </div>

          {/* Ligne 2: Boutons Aperçu, Modifier, Carte Élite (Strictement réservé Élite VIP) */}
          <div className="flex items-center justify-end gap-1.5 pt-1.5 border-t border-white/10">
            {/* Bouton Aperçu Client */}
            <button
              onClick={() => setIsPublicVisitorPreview(true)}
              className="px-2 py-1 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/15 text-gray-200 border border-white/20 transition-all flex items-center gap-1 shadow-sm"
              title="Prévisualiser ce que voient vos clients"
            >
              <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="hidden sm:inline">Aperçu</span>
            </button>

            {/* Bouton Modifier */}
            <button
              onClick={onOpenEditWizard}
              className="px-2.5 py-1 rounded-xl text-xs font-bold bg-[#1a1a24] hover:bg-[#252535] text-white border border-[#D4AF37]/40 shadow-sm flex items-center gap-1 transition-all"
            >
              <Edit3 className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Modifier</span>
            </button>

            {/* Bouton Carte Élite (Exclusivité Élite VIP - Verrouillé pour Pro et Découverte) */}
            {isElite ? (
              <button
                onClick={handleAccessPhysicalStudio}
                className="px-2.5 py-1 rounded-xl text-xs font-bold bg-gold-gradient text-black hover:opacity-95 transition-all flex items-center gap-1 shadow-md"
                title="Accéder au module Carte Élite (Exclusivité Élite VIP)"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Carte Élite</span>
              </button>
            ) : (
              <button
                onClick={handleAccessPhysicalStudio}
                className="px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#181820] text-gray-400 border border-white/10 hover:border-amber-500/40 transition-all flex items-center gap-1 cursor-not-allowed opacity-80"
                title="Module Carte Élite réservé exclusivement aux membres Élite VIP"
              >
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span className="line-through decoration-amber-500/50">Carte Élite</span>
                <span className="text-[9px] text-[#D4AF37] font-bold bg-[#D4AF37]/15 px-1 py-0.5 rounded border border-[#D4AF37]/35">Élite</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bandeau Informatif quand le propriétaire teste l'Aperçu Client */}
      {isPublicVisitorPreview && (
        <div className="w-full max-w-[430px] mb-3 bg-[#181822] border border-[#D4AF37]/50 rounded-2xl p-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-gray-300 font-semibold">Mode Visiteur Client (Lecture Seule)</span>
          </div>
          <button
            onClick={() => setIsPublicVisitorPreview(false)}
            className="text-xs text-amber-400 hover:text-amber-300 font-bold underline"
          >
            Quitter l'aperçu
          </button>
        </div>
      )}

      {/* ========================================================
          CARTE DIGITALE : PLEINE LARGEUR NATIVE SUR MOBILE
          (Zéro faux châssis téléphone, zéro encoche, lecture parfaite)
         ======================================================== */}
      <div className={`w-full max-w-[430px] ${currentBg.cardBg} border-2 ${currentBg.cardBorder} rounded-3xl sm:rounded-[36px] overflow-hidden relative transition-all duration-300 shadow-2xl animate-slide-up will-change-transform`}>
        {/* Bannière Décorative Supérieure */}
        <div className={`h-28 sm:h-36 w-full relative overflow-hidden bg-gradient-to-b ${currentBg.bannerGradient}`}>
          <div className={`absolute inset-0 ${currentBg.bannerOverlay}`} />
          <div className="absolute top-3 right-3 z-10">
            <button
              onClick={() => setIsShareModalOpen(true)}
              className="w-8 h-8 rounded-full bg-black/70 backdrop-blur-md border border-[#D4AF37]/50 flex items-center justify-center text-white hover:scale-105 transition-all shadow-lg"
              title="Partager cette carte"
            >
              <Share2 className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </div>
        </div>

        {/* Contenu Intérieur de la Carte */}
        <div className="px-4 sm:px-6 pb-8 -mt-14 relative z-10 space-y-4">
          {/* Section Identité & Logo avec Glassmorphism et Contraste Haute Lisibilité */}
          <div className={`p-4 sm:p-5 rounded-3xl backdrop-blur-md border text-center transition-all duration-300 ${
            currentBg.isLight
              ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
              : 'bg-[#101016]/85 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
          }`}>
            {/* Logo de l'entreprise : Toujours visible, grand et net */}
            <div className="relative inline-block mb-3">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-[2.5px] bg-gradient-to-tr from-[#AA7C11] via-[#FBF0B9] to-[#D4AF37] shadow-2xl">
                <div className="w-full h-full rounded-[14px] overflow-hidden bg-[#101015] flex items-center justify-center">
                  {card.logoUrl ? (
                    <img
                      src={card.logoUrl}
                      alt={card.displayName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#151520] flex items-center justify-center">
                      <span className="font-luxury font-bold text-3xl sm:text-4xl text-gold-gradient">
                        {card.displayName.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Coche Bleue Officielle ✔ (Strictement Pro et Élite VIP) */}
              {showBlueTick && (
                <div
                  className="absolute -bottom-1.5 -right-1.5 shadow-xl hover:scale-110 transition-transform"
                  title={isElite ? "Compte Vérifié Élite VIP Nexora" : "Compte Professionnel Pro Boutique Vérifié"}
                >
                  <VerifiedBlueTick size={26} />
                </div>
              )}

              {/* Couronne Or Royale sur l'Avatar pour Élite VIP */}
              {isElite && (
                <div
                  className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-black/90 border border-[#D4AF37] flex items-center justify-center shadow-lg"
                  title="Couronne Royale Élite VIP"
                >
                  <Crown className="w-4 h-4 text-[#D4AF37]" />
                </div>
              )}
            </div>

            {/* Nom du Propriétaire / Entreprise avec Badges Officiels Différenciés */}
            <div className="flex items-center justify-center gap-2 px-2 flex-wrap">
              <h1 className={`font-luxury text-xl sm:text-2xl font-bold tracking-wide leading-tight ${
                isLight ? 'text-[#111]' : currentBg.titleText
              }`}>
                {card.displayName}
              </h1>

              {/* STRICTEMENT DIFFÉRENCIÉ : Élite VIP = Double Badge (Coche Bleue ✔ + Couronne Or 👑) | Pro = Coche Bleue ✔ */}
              {isElite ? (
                <div 
                  className="inline-flex items-center gap-1.5 bg-black/85 px-2.5 py-0.5 rounded-full border border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.25)]"
                  title="Membre Élite VIP Officiel (Coche Bleue ✔ + Couronne Or 👑)"
                >
                  <VerifiedBlueTick size={17} className="flex-shrink-0" />
                  <Crown className="w-4 h-4 text-[#D4AF37] animate-pulse flex-shrink-0" />
                  <span className="text-[10px] font-bold text-[#FBF0B9] uppercase tracking-wider">Élite VIP</span>
                </div>
              ) : isPro ? (
                <div 
                  className="inline-flex items-center gap-1 bg-black/85 px-2.5 py-0.5 rounded-full border border-cyan-400/60 shadow-sm"
                  title="Compte Professionnel Pro Boutique Vérifié (Coche Bleue ✔)"
                >
                  <VerifiedBlueTick size={17} className="flex-shrink-0" />
                  <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-wider">Pro</span>
                </div>
              ) : null}
            </div>

            {/* Slogan ou Spécialité */}
            {card.titleSlogan && (
              <p className={`text-xs sm:text-sm font-semibold tracking-wider mt-1 uppercase ${
                isLight ? 'text-[#2B2B36]' : currentBg.subText
              }`}>
                {card.titleSlogan}
              </p>
            )}

            {/* Catégorie */}
            <div className="mt-2 flex items-center justify-center gap-2">
              <span className={`text-[10px] sm:text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${currentBg.badgeBg}`}>
                {card.category || 'Commerce & Prestige'}
              </span>
            </div>

            {/* Biographie / Description d'activité */}
            {card.bio && (
              <p className={`text-xs sm:text-sm leading-relaxed mt-3 px-1 font-medium ${
                isLight ? 'text-[#374151]' : currentBg.bioText
              }`}>
                {card.bio}
              </p>
            )}
          </div>

          {/* ========================================================
              SECTION RÉSEAUX SOCIAUX & LIENS OFFICIELS (AVEC GLASSMORPHISM)
             ======================================================== */}
          {card.socialLinks && card.socialLinks.length > 0 && (
            <div className={`p-4 sm:p-5 rounded-3xl backdrop-blur-md border space-y-2.5 transition-all duration-300 ${
              isLight
                ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
                : 'bg-[#101016]/80 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
            }`}>
              <h2 className={`text-[10px] font-bold uppercase tracking-widest text-center ${isLight ? 'text-[#7C5A0A]' : 'text-[#D4AF37]/80'}`}>
                Canaux & Coordonnées Directes
              </h2>
              <div className="grid grid-cols-1 gap-2">
                {card.socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full p-3 rounded-2xl border transition-all flex items-center justify-between group active:scale-[0.99] shadow-sm ${
                      isLight
                        ? 'bg-[#FAF8F5] hover:bg-[#F2ECE1] border-black/10 text-[#111] font-bold shadow-sm'
                        : currentBg.socialCard
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-black/40 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                        {renderSocialIcon(link.platform, link.url)}
                      </div>
                      <div className="text-left">
                        <span className={`text-xs sm:text-sm font-bold block leading-tight ${isLight ? 'text-[#111]' : 'text-white'}`}>
                          {link.label}
                        </span>
                        <span className={`text-[10px] font-mono ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                          {link.platform.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <ExternalLink className={`w-4 h-4 group-hover:text-[#D4AF37] transition-colors ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* ========================================================
              BOUTON TÉLÉCHARGER LE CONTACT (VCARD) POUR ÉLITE VIP
             ======================================================== */}
          {isElite && (
            <div className="pt-0.5">
              <button
                onClick={handleDownloadVCard}
                className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  isLight
                    ? 'bg-[#111] hover:bg-[#252530] text-white border-black font-bold shadow-md'
                    : currentBg.vCardBtn
                }`}
              >
                <UserCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Enregistrer le Contact (vCard VIP)</span>
              </button>
            </div>
          )}

          {/* ========================================================
              SECTION MINI-BOUTIQUE / CATALOGUE DE PRODUITS (AVEC GLASSMORPHISM & CONTRASTE)
             ======================================================== */}
          {/* ========================================================
              SECTION MINI-BOUTIQUE / CATALOGUE DE PRODUITS (AVEC GLASSMORPHISM & CONTRASTE)
              - Mode Visiteur + Forfait Gratuit : Masquage total du catalogue
              - Espace Propriétaire + Forfait Gratuit : Rétention visible avec cadenas 🔒 et message de mise à niveau
             ======================================================== */}
          {!isVisitorViewingFree && (
            <div className={`p-4 sm:p-5 rounded-3xl backdrop-blur-md border transition-all duration-300 ${
              isLight
                ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
                : 'bg-[#101016]/80 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
            }`}>
              <div className={`flex items-center justify-between mb-3 border-b pb-2 ${isLight ? 'border-black/10' : 'border-white/10'}`}>
                <div className="flex items-center gap-2">
                  {isFree ? (
                    <Lock className="w-4 h-4 text-amber-400" />
                  ) : (
                    <ShoppingBag className="w-4 h-4 text-[#D4AF37]" />
                  )}
                  <h3 className={`font-luxury text-sm sm:text-base font-bold tracking-wide ${isLight ? 'text-[#111]' : 'text-[#FFF]'}`}>
                    Mini-Boutique ({card.products?.length || 0})
                  </h3>
                </div>
                {isFree ? (
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    <span>Masqué aux visiteurs</span>
                  </span>
                ) : (
                  <span className={`text-[10px] font-semibold uppercase ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>
                    Commande WhatsApp
                  </span>
                )}
              </div>

              {/* Message d'expiration et cadenas pour le propriétaire dont le forfait est Gratuit mais dont les produits sont conservés */}
              {!isViewOnlyMode && isFree && card.products && card.products.length > 0 && (
                <div className="mb-4 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/40 text-amber-200 shadow-lg">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center flex-shrink-0 text-amber-300 mt-0.5">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                        <span>Catalogue Verrouillé • Données Préservées</span>
                      </h4>
                      <p className="text-xs text-gray-200 mt-1 leading-relaxed font-medium">
                        Abonnement expiré. Mettez à niveau votre forfait pour réactiver l'affichage de votre catalogue.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          onClick={() => onOpenPaymentModal('pro')}
                          className="px-3 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold transition-all shadow"
                        >
                          Passer à Pro (5 000 FCFA)
                        </button>
                        <button
                          onClick={() => onOpenPaymentModal('elite')}
                          className="px-3 py-1.5 rounded-xl bg-gold-gradient text-black text-[11px] font-bold transition-all shadow"
                        >
                          Passer à Élite VIP (10 000 FCFA)
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {(!card.products || card.products.length === 0) ? (
                <div className={`text-center py-6 px-4 rounded-2xl border space-y-2 ${isLight ? 'bg-black/5 border-black/10' : 'bg-black/20 border-white/5'}`}>
                  <ShoppingBag className={`w-8 h-8 mx-auto ${isLight ? 'text-gray-500' : 'text-gray-400'}`} />
                  <p className={`text-xs font-medium ${isLight ? 'text-[#111]' : 'text-gray-300'}`}>
                    Aucun article actuellement affiché dans cette boutique.
                  </p>
                  {!isViewOnlyMode && (
                    <button
                      onClick={onOpenEditWizard}
                      className="mt-2 px-3 py-1.5 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] text-xs font-bold hover:bg-[#D4AF37]/30 transition-all inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Ajouter des produits au catalogue</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  {card.products.map((product, pIdx) => {
                    const hasMultiImages = product.images && product.images.length > 1;
                    const displayImg = (product.images && product.images[0]) || product.imageUrl;

                    return (
                      <div
                        key={product.id}
                        onClick={() => {
                          setSelectedProduct(product);
                          setActiveImageIdx(0);
                        }}
                        style={{ animationDelay: `${Math.min(pIdx * 60, 480)}ms` }}
                        className={`rounded-2xl border overflow-hidden p-2.5 flex flex-col justify-between cursor-pointer group hover:border-[#D4AF37]/50 hover:-translate-y-1 transition-all duration-300 shadow-md active:scale-[0.98] animate-slide-up will-change-transform ${
                          isLight
                            ? 'bg-white/95 border-black/10 text-[#111] shadow-sm hover:border-[#D4AF37] hover:shadow-md'
                            : currentBg.productCard
                        } ${isFree ? 'opacity-90 border-amber-500/40 bg-amber-950/10' : ''}`}
                      >
                        <div>
                          {/* Image du Produit avec Carrousel Indicator */}
                          <div className="w-full aspect-square rounded-xl overflow-hidden bg-black/50 mb-2 relative">
                            {displayImg ? (
                              <img
                                src={displayImg}
                                alt={product.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                loading="lazy"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-500">
                                <ShoppingBag className="w-6 h-6" />
                              </div>
                            )}

                            {isFree ? (
                              <span className="absolute top-1.5 left-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-black flex items-center gap-1 shadow-md">
                                <Lock className="w-2.5 h-2.5" />
                                <span>🔒 Verrouillé</span>
                              </span>
                            ) : (
                              <span className="absolute top-1.5 right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded bg-black/75 text-emerald-300 backdrop-blur-sm">
                                Dispo
                              </span>
                            )}

                            {/* Badge multi-photos */}
                            {hasMultiImages && (
                              <span className="absolute bottom-1.5 left-1.5 text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-black/80 text-[#FBF0B9] border border-[#D4AF37]/40 backdrop-blur-sm">
                                📸 {product.images!.length} photos
                              </span>
                            )}
                          </div>

                          {/* Titre & Description courte avec contraste dynamique #111 vs #FFF */}
                          <h4 className={`text-xs font-bold line-clamp-1 group-hover:text-[#D4AF37] transition-colors ${
                            isLight ? 'text-[#111]' : 'text-[#FFF]'
                          }`}>
                            {product.title}
                          </h4>
                          <p className={`text-[10px] line-clamp-2 mt-0.5 ${
                            isLight ? 'text-[#444]' : 'text-gray-400'
                          }`}>
                            {product.shortDescription}
                          </p>
                        </div>

                        {/* Prix & Bouton WhatsApp direct ou Déblocage si Gratuit */}
                        <div className={`mt-2.5 pt-2 border-t flex items-center justify-between ${
                          isLight ? 'border-black/10' : 'border-white/10'
                        }`}>
                          <span className={`text-xs font-mono font-black ${
                            isLight ? 'text-[#7C5A0A]' : currentBg.productPrice
                          }`}>
                            {formatFCFA(product.price)}
                          </span>

                          {isFree ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenPricingModal();
                              }}
                              className="px-2 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1 transition-all"
                              title="Abonnement expiré. Mettez à niveau votre forfait pour réactiver l'affichage de votre catalogue."
                            >
                              <Lock className="w-3 h-3" />
                              <span>Débloquer</span>
                            </button>
                          ) : (
                            <a
                              href={generateWhatsAppOrderUrl(card.whatsappNumber, product, card.displayName)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="w-7 h-7 rounded-lg bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow transition-all active:scale-90"
                              title="Commander cet article sur WhatsApp"
                            >
                              <WhatsAppLogo size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ========================================================
              AVANTAGES ET BADGES OFFICIELS NEXORA ÉLITE
             ======================================================== */}
          {isElite && (
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#D4AF37]/15 via-black/40 to-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gold-gradient p-[1px] flex-shrink-0">
                <div className="w-full h-full bg-[#121218] rounded-[11px] flex items-center justify-center">
                  <Crown className="w-5 h-5 text-[#D4AF37]" />
                </div>
              </div>
              <div>
                <h4 className="text-xs font-bold text-gold-gradient">
                  Membre Réseau Élite VIP Nexora
                </h4>
                <p className="text-[10px] text-gray-300">
                  Référencé sur la Marketplace Publique de Prestige
                </p>
              </div>
            </div>
          )}

          {/* Bannières d'activation pour le propriétaire UNIQUEMENT (jamais affichées pour les clients) */}
          {!isViewOnlyMode && isFree && (
            <div className="pt-2">
              <div className="p-3.5 rounded-2xl bg-[#181822] border border-amber-500/40 text-center space-y-2">
                <div className="flex items-center justify-center gap-1.5 text-amber-400 text-xs font-bold">
                  <Crown className="w-4 h-4" />
                  <span>Activer la Coche Bleue & la Boutique Complète</span>
                </div>
                <p className="text-[11px] text-gray-300">
                  Débloquez la Carte Élite (finition physique ATM) et le catalogue avec commande WhatsApp.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => onOpenPaymentModal('pro')}
                    className="py-2 px-2 rounded-xl text-[11px] font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow"
                  >
                    Offre Pro (5k)
                  </button>
                  <button
                    onClick={() => onOpenPaymentModal('elite')}
                    className="py-2 px-2 rounded-xl text-[11px] font-bold bg-gold-gradient text-black shadow"
                  >
                    Élite VIP (10k)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Boucle d'acquisition visiteur (Watermark discret & élégant - Uniquement en Mode Visiteur) */}
          {isViewOnlyMode && (
            <div className="pt-4 pb-1 text-center">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  const cleanOrigin = window.location.origin + window.location.pathname;
                  window.history.pushState({}, '', cleanOrigin);
                  window.location.href = cleanOrigin;
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 hover:bg-black/80 border border-[#D4AF37]/35 hover:border-[#D4AF37]/70 text-[10.5px] font-semibold text-[#FBF0B9]/90 hover:text-[#FBF0B9] transition-all shadow-sm group active:scale-95"
                title="Créer votre Carte Digitale VIP sur Nexora"
              >
                <span className="group-hover:scale-110 transition-transform">👑</span>
                <span>Créez votre Carte Digitale VIP sur Nexora</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          POP-UP DÉTAILS DU PRODUIT AVEC CARROUSEL D'IMAGES MULTIPLES
         ======================================================== */}
      {selectedProduct && (() => {
        const productImages = (selectedProduct.images && selectedProduct.images.length > 0)
          ? selectedProduct.images
          : (selectedProduct.imageUrl ? [selectedProduct.imageUrl] : []);
        const totalImages = productImages.length;
        const currentImgSrc = productImages[activeImageIdx] || selectedProduct.imageUrl;

        const handlePrevImage = (e: React.MouseEvent) => {
          e.stopPropagation();
          setActiveImageIdx((prev) => (prev > 0 ? prev - 1 : totalImages - 1));
        };

        const handleNextImage = (e: React.MouseEvent) => {
          e.stopPropagation();
          setActiveImageIdx((prev) => (prev < totalImages - 1 ? prev + 1 : 0));
        };

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
            <div className="bg-[#121218] border border-[#D4AF37]/50 rounded-3xl p-5 sm:p-6 max-w-sm w-full shadow-2xl relative text-[#FAF8F5] my-6 animate-scale-in">
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 border border-white/20 flex items-center justify-center text-gray-300 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* ========================================================
                  CARROUSEL D'IMAGES DU PRODUIT
                 ======================================================== */}
              <div className="w-full aspect-square rounded-2xl overflow-hidden bg-black mb-3 border border-white/15 relative group">
                {currentImgSrc ? (
                  <img
                    src={currentImgSrc}
                    alt={selectedProduct.title}
                    className="w-full h-full object-cover transition-opacity duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                    <ShoppingBag className="w-12 h-12" />
                  </div>
                )}

                {/* Flèches de Défilement si + de 1 photo */}
                {totalImages > 1 && (
                  <>
                    <button
                      onClick={handlePrevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-black/95 text-white flex items-center justify-center border border-white/20 transition-all shadow-md active:scale-90"
                      title="Photo précédente"
                    >
                      <ChevronLeft className="w-5 h-5 text-[#D4AF37]" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/75 hover:bg-black/95 text-white flex items-center justify-center border border-white/20 transition-all shadow-md active:scale-90"
                      title="Photo suivante"
                    >
                      <ChevronRight className="w-5 h-5 text-[#D4AF37]" />
                    </button>

                    {/* Badge Compteur d'Images */}
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-sm text-[10px] font-mono text-[#FBF0B9] border border-[#D4AF37]/40 flex items-center gap-1">
                      <span>📸 {activeImageIdx + 1} / {totalImages}</span>
                    </div>

                    {/* Indicateurs Points (Dots) */}
                    <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-1.5 pointer-events-none">
                      {productImages.map((_, dotIdx) => (
                        <span
                          key={dotIdx}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            dotIdx === activeImageIdx
                              ? 'w-5 bg-[#D4AF37]'
                              : 'w-1.5 bg-white/40'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Galerie de miniatures cliquables si multi-images */}
              {totalImages > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-thin">
                  {productImages.map((img, thumbIdx) => (
                    <button
                      key={thumbIdx}
                      type="button"
                      onClick={() => setActiveImageIdx(thumbIdx)}
                      className={`relative w-12 h-12 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                        thumbIdx === activeImageIdx
                          ? 'border-[#D4AF37] ring-1 ring-[#D4AF37] scale-105'
                          : 'border-white/20 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37]">
                    {selectedProduct.category || card.category}
                  </span>
                  <h3 className="text-lg font-bold font-luxury text-white">
                    {selectedProduct.title}
                  </h3>
                  <p className="text-base font-mono font-bold text-gold-gradient mt-0.5">
                    {formatFCFA(selectedProduct.price)}
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-medium">
                  {selectedProduct.fullDescription || selectedProduct.shortDescription}
                </p>

                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
                  {isFree ? (
                    <button
                      onClick={() => {
                        setSelectedProduct(null);
                        onOpenPricingModal();
                      }}
                      className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-gold-gradient text-black shadow-lg transition-all flex items-center justify-center gap-2 hover:opacity-95"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Abonnement expiré • Mettre à niveau pour réactiver</span>
                    </button>
                  ) : (
                    <a
                      href={generateWhatsAppOrderUrl(
                        card.whatsappNumber,
                        selectedProduct,
                        card.displayName
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-[#25D366] hover:bg-[#20ba59] text-white shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <WhatsAppLogo size={18} />
                      <span>Commander sur WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ========================================================
          MODALE DE PARTAGE DE LUXE (FINI LE BUG WINDOWS SHARE)
         ======================================================== */}
      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        card={card}
      />

      {/* ========================================================
          MODALE DE VERROUILLAGE POUR OFFRE GRATUITE & PRO (Carte Élite)
         ======================================================== */}
      {showLockedStudioModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
          <div className="bg-[#121218] border border-amber-500/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-[#FAF8F5] my-6 text-center">
            <button
              onClick={() => setShowLockedStudioModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-lg">
              <Lock className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-bold font-luxury text-gold-gradient mb-2">
              Module Carte Élite Exclusif Élite VIP
            </h3>

            <p className="text-xs sm:text-sm text-gray-300 leading-relaxed mb-6 font-medium">
              Le module <strong>Carte Élite</strong> (finition physique ATM), les 10 finitions de luxe texturées et l'exportation de planches d'impression Ultra-HD (Format carte bancaire ISO 85.6 × 53.98 mm & 300 DPI) sont une <strong>exclusivité absolue du forfait Élite VIP (10 000 FCFA / mois)</strong>.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  setShowLockedStudioModal(false);
                  onOpenPaymentModal('elite');
                }}
                className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all flex items-center justify-center gap-2"
              >
                <Crown className="w-4 h-4 text-black" />
                <span>Passer à Élite VIP (10 000 FCFA / mois)</span>
              </button>
              <button
                onClick={() => setShowLockedStudioModal(false)}
                className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all"
              >
                Continuer avec mon forfait actuel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
