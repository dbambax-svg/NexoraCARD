import React, { useState } from 'react';
import { StorageService, ADMIN_EMAIL } from '../utils/storage.ts';
import { X, Mail, Lock, User, Check, LogOut, ArrowRight, ShieldCheck, KeyRound } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentEmail: string | null;
  onLogin: (email: string) => void;
  onLogout: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentEmail,
  onLogin,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  
  // Login / Register fields
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [error, setError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  // Password change fields (Profile Settings)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  if (!isOpen) return null;

  const isAdmin = currentEmail ? currentEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase() : false;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Veuillez saisir votre adresse email.');
      return;
    }
    if (!cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!passwordInput) {
      setError('Veuillez saisir votre mot de passe.');
      return;
    }

    setLoading(true);
    setError('');

    const result = await StorageService.validateUserLoginWithFirestore(cleanEmail, passwordInput);
    setLoading(false);

    if (!result.success) {
      setError(result.message || 'Identifiants incorrects.');
      return;
    }

    setError('');
    setAuthSuccess(
      result.isAdmin
        ? '👑 Accès Super Administrateur déverrouillé avec succès !'
        : '✨ Connexion réussie avec succès !'
    );

    setTimeout(() => {
      StorageService.setCurrentUserEmail(cleanEmail);
      onLogin(cleanEmail);
      setAuthSuccess('');
      setEmailInput('');
      setPasswordInput('');
      onClose();
    }, 450);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!nameInput.trim()) {
      setError('Veuillez renseigner votre nom ou nom d\'entreprise.');
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!passwordInput || passwordInput.length < 4) {
      setError('Veuillez choisir un mot de passe d\'au moins 4 caractères.');
      return;
    }

    setLoading(true);
    setError('');

    const regResult = await StorageService.registerUserWithFirestore(nameInput.trim(), cleanEmail, passwordInput);
    setLoading(false);

    if (!regResult.success) {
      setError(regResult.message || 'Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.');
      return;
    }

    setAuthSuccess('🎉 Votre compte a été créé avec succès !');

    setTimeout(() => {
      onLogin(cleanEmail);
      setAuthSuccess('');
      setEmailInput('');
      setPasswordInput('');
      setNameInput('');
      onClose();
    }, 450);
  };

  const handlePasswordChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!currentEmail) return;

    if (!currentPassword) {
      setPwdError('Veuillez renseigner votre mot de passe actuel.');
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setPwdError('Le nouveau mot de passe doit comporter au moins 4 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdError('Les deux nouveaux mots de passe ne correspondent pas.');
      return;
    }

    const res = StorageService.changeUserPassword(currentEmail, currentPassword, newPassword);
    if (!res.success) {
      setPwdError(res.message);
      return;
    }

    setPwdSuccess(res.message);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const handleSignOut = () => {
    StorageService.clearCurrentUser();
    onLogout();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#101016] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-[#FAF8F5] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient p-[1px] shadow-lg">
              <div className="w-full h-full bg-[#101016] rounded-[11px] flex items-center justify-center">
                <Lock className="w-5 h-5 text-[#D4AF37]" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold font-luxury text-gold-gradient tracking-wide">
                AUTHENTIFICATION
              </h3>
              <p className="text-xs text-gray-400">
                Espace personnel & mini-boutique Nexora
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ========================================================
            CAS 1 : UTILISATEUR CONNECTÉ (PARAMÈTRES & CHANGEMENT MDP)
           ======================================================== */}
        {currentEmail ? (
          <div className="space-y-5">
            {/* Infos du compte connecté */}
            <div className="bg-[#161622] border border-[#D4AF37]/30 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37] font-bold text-sm">
                    {currentEmail.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">
                      Compte Connecté
                    </p>
                    <p className="text-xs font-mono font-bold text-white truncate max-w-[210px]">
                      {currentEmail}
                    </p>
                  </div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  isAdmin 
                    ? 'bg-red-500/20 text-red-300 border-red-500/50' 
                    : 'bg-[#D4AF37]/20 text-[#D4AF37] border-[#D4AF37]/40'
                }`}>
                  {isAdmin ? '👑 Super Admin' : 'Membre Actif'}
                </span>
              </div>
            </div>

            {/* Section Sécurité & Changement de mot de passe */}
            <div className="bg-[#14141e] border border-white/10 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <KeyRound className="w-4 h-4 text-[#D4AF37]" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Sécurité & Mot de passe
                </h4>
              </div>
              <p className="text-[11px] text-gray-400 mb-3">
                Modifiez votre mot de passe d'accès en saisissant votre mot de passe actuel.
              </p>

              {pwdSuccess && (
                <div className="mb-3 p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 font-medium">
                  <Check className="w-4 h-4 flex-shrink-0" />
                  <span>{pwdSuccess}</span>
                </div>
              )}

              {pwdError && (
                <div className="mb-3 p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-medium">
                  {pwdError}
                </div>
              )}

              <form onSubmit={handlePasswordChangeSubmit} className="space-y-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    Mot de passe actuel
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#1b1b28] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Au moins 4 caractères"
                    className="w-full bg-[#1b1b28] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    Confirmer le nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirmez le nouveau mot de passe"
                    className="w-full bg-[#1b1b28] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 py-2.5 px-4 rounded-xl bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 border border-[#D4AF37]/50 text-[#FAF8F5] font-bold text-xs transition-all flex items-center justify-center gap-2"
                >
                  <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                  <span>Mettre à jour le mot de passe</span>
                </button>
              </form>
            </div>

            {/* Bouton Se Déconnecter */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="w-full py-2.5 px-4 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-500/30 text-xs font-bold transition-all flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4 text-red-400" />
                <span>Se déconnecter de la session</span>
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================
             CAS 2 : UTILISATEUR NON CONNECTÉ (CONNEXION / INSCRIPTION)
             INTERFACE ÉPURÉE : STRICTEMENT EMAIL + MOT DE PASSE
             SANS AUCUN BOUTON GOOGLE
             ======================================================== */
          <div>
            {/* Onglets Connexion / Inscription */}
            <div className="flex items-center bg-[#171722] rounded-2xl p-1 mb-5 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('login');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === 'login'
                    ? 'bg-gold-gradient text-black shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('register');
                  setError('');
                }}
                className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeTab === 'register'
                    ? 'bg-gold-gradient text-black shadow-md'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Créer un Compte (Inscription)
              </button>
            </div>

            {authSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 font-medium">
                <Check className="w-4 h-4 flex-shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs font-medium">
                {error}
              </div>
            )}

            {/* Formulaire Connexion */}
            {activeTab === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Adresse Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="votre-email@gmail.com"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-gold-gradient text-black font-bold text-xs hover:opacity-95 disabled:opacity-50 shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {loading ? (
                    <span className="animate-pulse">Vérification en cours...</span>
                  ) : (
                    <>
                      <span>Se Connecter</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* Formulaire Créer un Compte (Inscription) */
              <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Nom ou Nom d'Entreprise
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Ex: Maison Élysée ou Franck Yao"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Adresse Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="votre-email@gmail.com"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-300 mb-1">
                    Mot de passe
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="Au moins 4 caractères"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl bg-gold-gradient text-black font-bold text-xs hover:opacity-95 disabled:opacity-50 shadow-lg transition-all flex items-center justify-center gap-2 mt-4"
                >
                  {loading ? (
                    <span className="animate-pulse">Création du compte...</span>
                  ) : (
                    <>
                      <span>Créer mon Compte</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
