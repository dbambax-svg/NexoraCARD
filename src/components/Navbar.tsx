import React from 'react';
import { Crown, Sparkles, Store, CreditCard, Shield, Layers, Lock, LogIn, User } from 'lucide-react';
import { ADMIN_EMAIL } from '../utils/storage.ts';

interface NavbarProps {
  activeTab: string;
  onNavigateTab: (tab: string) => void;
  currentEmail: string | null;
  isFreeTier?: boolean;
  isEliteUser?: boolean;
  onOpenPricing: () => void;
  onOpenPhysicalStudio: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onNavigateTab,
  currentEmail,
  isFreeTier = false,
  isEliteUser = false,
  onOpenPricing,
  onOpenPhysicalStudio,
  onOpenAuth,
}) => {
  const isAdmin = !!currentEmail && currentEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  return (
    <header className="bg-[#0b0b0f]/95 backdrop-blur-md border-b border-[#D4AF37]/25 sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex flex-wrap items-center justify-between gap-2">
        {/* Brand Logo & Name */}
        <div 
          onClick={() => onNavigateTab('carte')} 
          className="flex items-center gap-2 cursor-pointer group flex-shrink-0"
        >
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#FBF0B9] to-[#AA7C11] p-[1.5px] shadow-lg group-hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all">
            <div className="w-full h-full bg-[#0d0d12] rounded-[10px] flex items-center justify-center">
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37] group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="text-sm sm:text-base leading-none select-none" aria-hidden="true">👑</span>
              <span className="font-luxury font-bold text-base sm:text-xl tracking-wider text-gold-gradient">
                NEXORA CARD
              </span>
              <span className="text-[9px] sm:text-[10px] font-semibold uppercase px-1 sm:px-1.5 py-0.2 rounded bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 tracking-wider">
                ÉLITE
              </span>
            </div>
            <p className="text-[9px] sm:text-[10px] text-gray-400 font-light tracking-widest uppercase hidden xs:block">
              Carte Digitale & Mini-Boutique
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
          <button
            onClick={() => onNavigateTab('carte')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all flex items-center gap-1 sm:gap-1.5 ${
              activeTab === 'carte'
                ? 'bg-[#D4AF37]/20 text-[#FAF8F5] border border-[#D4AF37]/50 shadow-sm'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Carte</span>
          </button>

          <button
            onClick={() => onNavigateTab('marketplace')}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all flex items-center gap-1 sm:gap-1.5 ${
              activeTab === 'marketplace'
                ? 'bg-[#D4AF37]/20 text-[#FAF8F5] border border-[#D4AF37]/50 shadow-sm'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Store className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Marketplace VIP</span>
            <span className="sm:hidden">VIP</span>
          </button>

          <button
            onClick={onOpenPhysicalStudio}
            className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all flex items-center gap-1 ${
              !isEliteUser
                ? 'text-gray-400 hover:text-amber-300 hover:bg-amber-500/10 border border-white/5'
                : 'text-[#FBF0B9] bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 border border-[#D4AF37]/40 shadow-sm'
            }`}
            title={
              !isEliteUser
                ? 'Carte Élite (Réservé exclusivement aux membres Élite VIP)'
                : "Accéder au module Carte Élite (Impression & Export Ultra-HD)"
            }
          >
            {!isEliteUser ? (
              <Lock className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
            )}
            <span className="hidden md:inline">Carte Élite</span>
            <span className="md:hidden">Élite</span>
          </button>

          <button
            onClick={onOpenPricing}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold text-gray-300 hover:text-white hover:bg-white/5 transition-all flex items-center gap-1"
          >
            <CreditCard className="w-3.5 h-3.5 text-cyan-400" />
            <span>Tarifs</span>
          </button>

          {/* Administration Tab: ONLY VISIBLE IF LOGGED IN AND EMAIL IS ADMIN_EMAIL */}
          {isAdmin && (
            <button
              onClick={() => onNavigateTab('admin')}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1 border ${
                activeTab === 'admin'
                  ? 'bg-red-500/25 text-red-300 border-red-500/60 shadow-lg'
                  : 'bg-red-950/40 text-red-400 hover:bg-red-900/40 border-red-500/30'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-red-400" />
              <span>Admin</span>
            </button>
          )}

          {/* Connexion / Inscription si Visiteur non connecté OU Profil si Connecté */}
          {currentEmail ? (
            <button
              onClick={onOpenAuth}
              className="px-2.5 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold transition-all flex items-center gap-1.5 border bg-[#181824] text-gray-200 border-[#D4AF37]/40 hover:border-[#D4AF37] hover:text-white shadow-sm"
              title="Gérer votre compte ou vous déconnecter"
            >
              <div className="w-4 h-4 rounded-full bg-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center text-[10px] font-bold">
                {currentEmail.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline truncate max-w-[110px] font-mono text-[11px]">
                {currentEmail.split('@')[0]}
              </span>
              <span className="sm:hidden text-[10px]">Mon Compte</span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1.5 bg-gold-gradient text-black hover:opacity-95 shadow-md active:scale-95"
            >
              <LogIn className="w-3.5 h-3.5 text-black" />
              <span>Se Connecter / S'inscrire</span>
            </button>
          )}
        </nav>
      </div>
    </header>
  );
};
