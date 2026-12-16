import React from 'react';
import { Crown, Gem, User, Check, X, Sparkles, ArrowRight, Lock, Calendar, CheckCircle } from 'lucide-react';
import { VerifiedBlueTick } from './SocialIcons.tsx';
import { formatSubscriptionDate } from '../utils/storage.ts';

interface PricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlan: (plan: 'pro' | 'elite') => void;
  currentPlan: 'gratuit' | 'pro' | 'elite';
  subscriptionEndDate?: string;
}

export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
  onSelectPlan,
  currentPlan,
  subscriptionEndDate,
}) => {
  if (!isOpen) return null;

  const formattedExpiration = formatSubscriptionDate(subscriptionEndDate);
  const isFree = currentPlan === 'gratuit';
  const isPro = currentPlan === 'pro';
  const isElite = currentPlan === 'elite';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#101015] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 max-w-4xl w-full shadow-2xl relative text-[#FAF8F5] my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              <h2 className="text-xl sm:text-2xl font-bold font-luxury text-gold-gradient">
                Abonnements & Tarifs Mensuels de Prestige
              </h2>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Validité de 30 jours • Paiement direct par Wave et MTN Mobile Money au <strong>+225 05 76 04 63 63</strong> (frais inclus)
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Bannière réactive de statut utilisateur connecté */}
        <div className="mb-6 p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
              isElite
                ? 'bg-amber-500/20 text-[#D4AF37] border-[#D4AF37]/40'
                : isPro
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : 'bg-white/5 text-gray-400 border-white/10'
            }`}>
              {isElite ? <Crown className="w-5 h-5" /> : isPro ? <Gem className="w-5 h-5" /> : <User className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider text-gray-400 font-semibold">Statut actuel :</span>
                {isElite && (
                  <span className="px-2.5 py-0.5 rounded-full bg-gold-gradient text-black font-bold text-xs flex items-center gap-1 shadow">
                    👑 Vous êtes abonné au pack Suprême Élite VIP
                  </span>
                )}
                {isPro && (
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold text-xs flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" />
                    ✔️ Vous êtes abonné au forfait Pro
                  </span>
                )}
                {isFree && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-gray-300 font-semibold text-xs">
                    Votre forfait actuel : Gratuit
                  </span>
                )}
              </div>
              {!isFree && (
                <div className="flex items-center gap-1.5 text-xs text-amber-300/90 mt-1 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Expire le : <strong>{formattedExpiration}</strong> (Renouvellement automatique après 30 jours)</span>
                </div>
              )}
            </div>
          </div>

          {isElite && (
            <span className="text-[11px] text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1.5 rounded-xl border border-[#D4AF37]/30 font-medium">
              👑 Privilèges Suprêmes Actifs
            </span>
          )}
          {isPro && (
            <button
              onClick={() => {
                onSelectPlan('elite');
                onClose();
              }}
              className="text-xs font-bold text-black bg-gold-gradient px-3 py-1.5 rounded-xl hover:opacity-95 shadow transition-all flex items-center gap-1"
            >
              <span>Passer à Élite VIP (10 000 FCFA)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* 3 Colonnes d'offres */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* 1. Offre Découverte (0 FCFA) */}
          <div className={`p-6 rounded-2xl bg-[#14141c] border flex flex-col justify-between relative transition-all ${
            isFree ? 'border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30' : 'border-white/10'
          }`}>
            {isFree && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-[10px] uppercase tracking-wider shadow">
                ✓ Forfait Actuel
              </div>
            )}
            <div>
              <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-3 text-gray-400">
                <User className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Offre Découverte</h3>
              <p className="text-xs text-gray-400 mt-0.5">Démarrage & profil personnel</p>

              <div className="my-4">
                <span className="text-2xl font-bold font-mono text-white">0 FCFA</span>
                <span className="text-xs text-gray-400"> / mois</span>
              </div>

              <ul className="space-y-2.5 text-xs text-gray-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>1 seule carte digitale simple</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Logo complet toujours visible</strong> et mis en valeur</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>Liens réseaux sociaux illimités (WhatsApp, TikTok, Insta, Facebook...)</span>
                </li>
                <li className="flex items-start gap-2 text-gray-500">
                  <Lock className="w-4 h-4 text-amber-500/70 flex-shrink-0 mt-0.5" />
                  <span><strong>Carte Élite (Carte Physique ATM) Verrouillée</strong></span>
                </li>
                <li className="flex items-start gap-2 text-gray-500">
                  <X className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                  <span>Aucune Coche Bleue de vérification</span>
                </li>
                <li className="flex items-start gap-2 text-gray-500">
                  <X className="w-4 h-4 text-gray-600 flex-shrink-0 mt-0.5" />
                  <span>Pas de catalogue produits ni Marketplace</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              <button
                disabled={true}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isElite
                    ? 'bg-white/5 text-gray-500 cursor-not-allowed'
                    : isFree
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                    : 'bg-white/5 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isElite
                  ? `👑 Pack Suprême Actif (Expire le : ${formattedExpiration})`
                  : isFree
                  ? 'Votre forfait actuel : Gratuit'
                  : 'Forfait Découverte'}
              </button>
            </div>
          </div>

          {/* 2. Offre Pro Boutique (5 000 FCFA) */}
          <div className={`p-6 rounded-2xl bg-[#14141c] border flex flex-col justify-between relative shadow-lg transition-all ${
            isPro ? 'border-cyan-400 shadow-[0_0_25px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/50' : 'border-cyan-500/40'
          }`}>
            {isPro && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-cyan-500 text-black font-bold text-[10px] uppercase tracking-wider shadow">
                ✓ Forfait Actuel
              </div>
            )}
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center mb-3 text-cyan-400">
                <Gem className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Pro Boutique</h3>
              <p className="text-xs text-gray-400 mt-0.5">Pour commerces et marques en essor</p>

              <div className="my-4">
                <span className="text-2xl font-bold font-mono text-cyan-300">5 000 FCFA</span>
                <span className="text-xs text-gray-400"> net / mois</span>
              </div>

              {isPro && (
                <div className="mb-4 p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[11px] flex items-center gap-1.5 font-medium">
                  <Check className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Expire le : <strong>{formattedExpiration}</strong></span>
                </div>
              )}

              <ul className="space-y-2.5 text-xs text-gray-300">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span><strong>1 SEULE carte digitale</strong> (pas de multidiffusion)</span>
                </li>
                <li className="flex items-start gap-2">
                  <VerifiedBlueTick size={16} className="flex-shrink-0 mt-0.5" />
                  <span>Badge officiel : <strong>Coche Bleue ✔ uniquement</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span><strong>Catalogue : Limité à 5 produits max</strong> (strictement limité à 3 images max par produit)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>Commande directe WhatsApp sous chaque article</span>
                </li>
                <li className="flex items-start gap-2 text-gray-500">
                  <Lock className="w-4 h-4 text-amber-500/70 flex-shrink-0 mt-0.5" />
                  <span>Module <strong>"Carte Élite" Verrouillé</strong> (Réservé Élite VIP)</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              {isElite ? (
                <button
                  disabled={true}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 text-gray-500 cursor-not-allowed flex items-center justify-center gap-1.5"
                >
                  <Crown className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>👑 Pack Suprême Actif (Expire le : {formattedExpiration})</span>
                </button>
              ) : isPro ? (
                <button
                  disabled={true}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 cursor-default flex items-center justify-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>✔️ Abonné (Expire le : {formattedExpiration})</span>
                </button>
              ) : (
                <button
                  onClick={() => {
                    onSelectPlan('pro');
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Choisir Pro (5 000 FCFA)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* 3. Offre Élite VIP & Marketplace (10 000 FCFA) - LE PACK ULTIME */}
          <div className={`p-6 rounded-2xl bg-gradient-to-b from-[#1E190E] via-[#14141c] to-[#121217] border-2 flex flex-col justify-between relative shadow-2xl transition-all ${
            isElite
              ? 'border-[#D4AF37] shadow-[0_0_35px_rgba(212,175,55,0.35)] ring-2 ring-[#D4AF37]/50'
              : 'border-[#D4AF37]'
          }`}>
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-gold-gradient text-black font-bold text-[10px] uppercase tracking-wider shadow-md">
              {isElite ? '👑 Votre Forfait Actuel' : '👑 Pack Ultime & Exclusif'}
            </div>

            <div>
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center mb-3 text-[#D4AF37] border border-[#D4AF37]/40">
                <Crown className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold font-luxury text-gold-gradient">
                Élite VIP (10 000 FCFA)
              </h3>
              <p className="text-xs text-gray-300 mt-0.5">Le pack suprême tout-en-un</p>

              <div className="my-4">
                <span className="text-2xl font-bold font-mono text-[#D4AF37]">10 000 FCFA</span>
                <span className="text-xs text-gray-400"> net / mois</span>
              </div>

              {isElite && (
                <div className="mb-4 p-2.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-[11px] flex items-center gap-1.5 font-medium">
                  <Crown className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Expire le : <strong>{formattedExpiration}</strong></span>
                </div>
              )}

              <ul className="space-y-2.5 text-xs text-gray-200">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <span><strong>Cartes Digitales ILLIMITÉES</strong> (+ bouton [+ Créer une nouvelle carte] et menu Mes Cartes)</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="flex items-center gap-1 flex-shrink-0 mt-0.5">
                    <VerifiedBlueTick size={16} />
                    <Crown className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                  <span>Double Badge : <strong>Coche Bleue ✔ + Couronne Or 👑</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <span><strong>Catalogue de Produits ILLIMITÉ</strong> (jusqu'à 5 images par produit avec carrousel interactif)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <span><strong>Accès Exclusif au module "Carte Élite"</strong> (Designs de luxe, export Ultra-HD PNG/PDF & impression ISO)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <span><strong>Marketplace VIP :</strong> Référencement prioritaire</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" />
                  <span>Bouton <strong>"Enregistrer le contact (vCard)"</strong> & QR Codes illimités</span>
                </li>
              </ul>
            </div>

            <div className="pt-6">
              {isElite ? (
                <button
                  disabled={true}
                  className="w-full py-3 rounded-xl text-xs font-bold bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 cursor-default flex items-center justify-center gap-1.5 shadow"
                >
                  <Crown className="w-4 h-4 text-[#D4AF37]" />
                  <span>👑 Pack Suprême Actif (Expire le : {formattedExpiration})</span>
                </button>
              ) : isPro ? (
                <button
                  onClick={() => {
                    onSelectPlan('elite');
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl text-xs font-bold bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all flex items-center justify-center gap-1.5 animate-pulse"
                >
                  <span>Passer à Élite VIP (10 000 FCFA)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    onSelectPlan('elite');
                    onClose();
                  }}
                  className="w-full py-3 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Choisir Élite VIP (10 000 FCFA)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
