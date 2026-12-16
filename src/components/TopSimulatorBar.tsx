import React, { useState } from 'react';
import { StorageService, ADMIN_EMAIL } from '../utils/storage.ts';
import { Shield, Crown, Gem, User, Store, LogIn, ChevronRight, X } from 'lucide-react';

interface TopSimulatorBarProps {
  currentEmail: string;
  onUserChange: (email: string) => void;
  onNavigateTab: (tab: string) => void;
  activeTab: string;
}

export const TopSimulatorBar: React.FC<TopSimulatorBarProps> = ({
  currentEmail,
  onUserChange,
  onNavigateTab,
  activeTab,
}) => {
  const [showCustomLoginModal, setShowCustomLoginModal] = useState(false);
  const [customEmailInput, setCustomEmailInput] = useState('');
  const [inputError, setInputError] = useState('');

  const isAdmin = currentEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const handleSelectPreset = (email: string, tab?: string) => {
    onUserChange(email);
    if (tab) {
      onNavigateTab(tab);
    }
  };

  const handleCustomLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const email = customEmailInput.trim().toLowerCase();
    if (!email.endsWith('@gmail.com')) {
      setInputError('Veuillez renseigner une adresse Gmail valide se terminant par @gmail.com');
      return;
    }
    setInputError('');
    onUserChange(email);
    setShowCustomLoginModal(false);
    setCustomEmailInput('');
  };

  return (
    <>
      <div className="bg-[#0e0e13] border-b border-[#D4AF37]/20 px-3 py-1.5 text-xs text-[#FAF8F5]/80 shadow-md relative z-40">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Label simulation rapide */}
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-semibold text-[#D4AF37] uppercase tracking-wider text-[11px]">
              <span className="inline-block w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse"></span>
              Simulateur Rôles :
            </span>
            <span className="text-gray-400 hidden sm:inline">
              Connecté : <strong className="text-white">{currentEmail}</strong>
              {isAdmin && <span className="ml-1 text-[#D4AF37] font-semibold">(Super Administrateur)</span>}
            </span>
          </div>

          {/* Quick preset switch buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => handleSelectPreset('client_gratuit@gmail.com', 'carte')}
              className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] ${
                currentEmail === 'client_gratuit@gmail.com' && activeTab === 'carte'
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 font-medium'
                  : 'bg-[#181820] hover:bg-[#22222d] text-gray-300 border border-white/5'
              }`}
              title="Tester en tant que Client Gratuit (0 FCFA)"
            >
              <User className="w-3 h-3 text-gray-400" />
              <span>Gratuit (0 FCFA)</span>
            </button>

            <button
              onClick={() => handleSelectPreset('client_pro@gmail.com', 'carte')}
              className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] ${
                currentEmail === 'client_pro@gmail.com' && activeTab === 'carte'
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 font-medium'
                  : 'bg-[#181820] hover:bg-[#22222d] text-gray-300 border border-white/5'
              }`}
              title="Tester en tant que Client Pro (5 000 FCFA)"
            >
              <Gem className="w-3 h-3 text-cyan-400" />
              <span>Pro (5 000 FCFA)</span>
            </button>

            <button
              onClick={() => handleSelectPreset('client_elite@gmail.com', 'carte')}
              className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] ${
                currentEmail === 'client_elite@gmail.com' && activeTab === 'carte'
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 font-medium'
                  : 'bg-[#181820] hover:bg-[#22222d] text-gray-300 border border-white/5'
              }`}
              title="Tester en tant que Client Élite VIP (10 000 FCFA)"
            >
              <Crown className="w-3 h-3 text-[#D4AF37]" />
              <span>Élite VIP (10 000 FCFA)</span>
            </button>

            <button
              onClick={() => handleSelectPreset(ADMIN_EMAIL, 'admin')}
              className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] ${
                isAdmin && activeTab === 'admin'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50 font-medium'
                  : 'bg-[#181820] hover:bg-[#22222d] text-red-300 border border-red-500/20'
              }`}
              title="Tableau de bord Super Administrateur (nexoratechx@gmail.com)"
            >
              <Shield className="w-3 h-3 text-red-400" />
              <span>Admin (nexoratechx)</span>
            </button>

            <button
              onClick={() => onNavigateTab('marketplace')}
              className={`px-2.5 py-1 rounded transition-all flex items-center gap-1 text-[11px] ${
                activeTab === 'marketplace'
                  ? 'bg-[#D4AF37]/30 text-[#FAF8F5] border border-[#D4AF37] font-semibold'
                  : 'bg-[#181820] hover:bg-[#22222d] text-amber-300 border border-amber-500/20'
              }`}
              title="Accéder directement à la Marketplace VIP Publique"
            >
              <Store className="w-3 h-3 text-[#D4AF37]" />
              <span>Marketplace VIP</span>
            </button>

            <button
              onClick={() => setShowCustomLoginModal(true)}
              className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 transition-colors flex items-center gap-1 text-[11px]"
              title="Connexion manuelle avec un autre compte Gmail"
            >
              <LogIn className="w-3 h-3" />
              <span className="hidden md:inline">Autre Gmail</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Connexion Gmail Manuelle */}
      {showCustomLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121217] border border-[#D4AF37]/40 rounded-2xl p-6 max-w-md w-full shadow-2xl relative text-[#FAF8F5]">
            <button
              onClick={() => setShowCustomLoginModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 flex items-center justify-center border border-[#D4AF37]/40">
                <LogIn className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="text-lg font-semibold font-luxury text-gold-gradient">
                  Connexion Gmail
                </h3>
                <p className="text-xs text-gray-400">
                  Accédez à votre espace carte digitale ou administration
                </p>
              </div>
            </div>

            <form onSubmit={handleCustomLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-300 mb-1 font-medium">
                  Adresse Gmail (@gmail.com)
                </label>
                <input
                  type="email"
                  value={customEmailInput}
                  onChange={(e) => {
                    setCustomEmailInput(e.target.value);
                    setInputError('');
                  }}
                  placeholder="votre.compte@gmail.com"
                  className="w-full bg-[#1c1c24] border border-[#D4AF37]/30 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                  required
                />
                {inputError && (
                  <p className="text-xs text-red-400 mt-1">{inputError}</p>
                )}
                <p className="text-[11px] text-gray-400 mt-2">
                  💡 Note : L'adresse <strong>nexoratechx@gmail.com</strong> octroie automatiquement tous les droits de Super Administrateur.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomLoginModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md flex items-center gap-1.5"
                >
                  <span>Se Connecter</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
