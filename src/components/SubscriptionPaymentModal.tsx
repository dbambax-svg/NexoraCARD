import React, { useState } from 'react';
import { MobileMoneyOperator, PaymentProcessStatus, SubscriptionTicket, DigitalCard } from '../types/index.ts';
import { StorageService, OFFICIAL_PAYMENT_PHONE } from '../utils/storage.ts';
import { formatFCFA, generateTicketId, generateWhatsAppTicketUrl } from '../utils/formatters.ts';
import { Copy, Check, X, Send, PhoneCall, Sparkles, AlertTriangle, AlertCircle } from 'lucide-react';

interface SubscriptionPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPlan: 'pro' | 'elite';
  currentCard: DigitalCard;
  currentEmail: string;
}

export const SubscriptionPaymentModal: React.FC<SubscriptionPaymentModalProps> = ({
  isOpen,
  onClose,
  selectedPlan,
  currentCard,
  currentEmail,
}) => {
  const [operator, setOperator] = useState<MobileMoneyOperator>('Wave');
  const [payerPhone, setPayerPhone] = useState(currentCard.whatsappNumber || '');
  const [clientWhatsApp, setClientWhatsApp] = useState(currentCard.whatsappNumber || '');
  const [paymentStatus, setPaymentStatus] = useState<PaymentProcessStatus>(
    'Paiement déjà effectué (J\'envoie la capture)'
  );
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  if (!isOpen) return null;

  const planName = selectedPlan === 'elite' ? 'Élite VIP & Marketplace' : 'Pro Boutique';
  const planPrice = selectedPlan === 'elite' ? 10000 : 5000;

  const handleCopyPhone = () => {
    navigator.clipboard.writeText('+2250576046363');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payerPhone.trim()) {
      setFormError('Veuillez renseigner le numéro ayant effectué le transfert Mobile Money.');
      return;
    }
    if (!clientWhatsApp.trim()) {
      setFormError('Veuillez renseigner votre numéro WhatsApp pour la confirmation.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const now = new Date();
    const newTicket: SubscriptionTicket = {
      id: generateTicketId(),
      userEmail: currentEmail,
      businessName: currentCard.displayName || 'Ma Boutique de Prestige',
      clientWhatsApp: clientWhatsApp.trim(),
      plan: selectedPlan,
      amountFcfa: planPrice,
      mobileMoneyOperator: operator,
      payerPhone: payerPhone.trim(),
      paymentStatus: paymentStatus,
      status: 'en_attente',
      createdAt: now.toISOString(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    };

    // Save ticket in LocalStorage for Admin dashboard
    StorageService.addTicket(newTicket);

    // Open formatted WhatsApp link
    const waUrl = generateWhatsAppTicketUrl(newTicket);
    window.open(waUrl, '_blank');

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#101015] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-[#FAF8F5] my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient p-[1px]">
              <div className="w-full h-full bg-[#101015] rounded-[11px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              </div>
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-bold font-luxury text-gold-gradient">
                Abonnement {planName}
              </h3>
              <p className="text-xs text-gray-400">
                Paiement Mobile Money direct & activation prioritaire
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

        {/* Étape 1 : Instructions de Paiement & Règle des Frais */}
        <div className="bg-[#171720] border border-[#D4AF37]/30 rounded-2xl p-4 mb-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">
              Forfait Sélectionné :
            </span>
            <span className="text-sm font-bold text-[#D4AF37] bg-[#D4AF37]/15 px-2.5 py-0.5 rounded-full border border-[#D4AF37]/30">
              {formatFCFA(planPrice)} net / mois
            </span>
          </div>

          <p className="text-xs text-gray-300 leading-relaxed">
            Veuillez effectuer votre dépôt Mobile Money au numéro officiel ci-dessous via <strong>Wave</strong> ou <strong>MTN Mobile Money</strong> :
          </p>

          {/* Numéro officiel */}
          <div className="bg-[#0b0b0f] border border-[#D4AF37]/50 rounded-xl p-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-[#D4AF37]" />
              <div>
                <p className="text-[10px] uppercase tracking-wider text-gray-400">
                  Numéro Officiel Nexora
                </p>
                <p className="text-base font-bold font-mono text-[#FAF8F5] tracking-wider">
                  {OFFICIAL_PAYMENT_PHONE}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyPhone}
              className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] border border-[#D4AF37]/40 transition-colors flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copier le numéro</span>
                </>
              )}
            </button>
          </div>

          {/* Avertissement Obligatoire sur les Frais de Retrait / Envoi Inclus */}
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/40 text-amber-200 text-xs leading-relaxed space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>IMPORTANT : Frais d'envoi à votre charge</span>
            </div>
            <p className="text-[11px] text-amber-100/90 pl-5.5">
              Vous devez impérativement envoyer le montant <strong>avec les frais de retrait/envoi inclus</strong> afin que nous recevions le montant <strong>NET EXACT</strong> de l'abonnement (<strong>{formatFCFA(planPrice)} net</strong> — <em>et non {planPrice === 5000 ? '4 900 FCFA' : '9 800 FCFA'}</em>).
            </p>
          </div>

          {/* Réseaux Autorisés : UNIQUEMENT Wave et MTN Mobile Money */}
          <div>
            <p className="text-[11px] text-gray-400 mb-1.5 font-medium">
              Moyens de paiement acceptés sur ce numéro :
            </p>
            <div className="grid grid-cols-2 gap-2">
              <div className="text-center py-2.5 px-3 rounded-xl bg-[#1DA1F2]/10 border border-[#1DA1F2]/40 text-[#1DA1F2] text-xs font-bold tracking-wide">
                Wave Côte d'Ivoire
              </div>
              <div className="text-center py-2.5 px-3 rounded-xl bg-[#FFCC00]/10 border border-[#FFCC00]/40 text-[#FFCC00] text-xs font-bold tracking-wide">
                MTN Mobile Money
              </div>
            </div>
          </div>
        </div>

        {/* Étape 2 : Formulaire de Pré-validation */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Réseau Mobile Money Utilisé pour votre Envoi *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOperator('Wave')}
                className={`py-3 px-3 rounded-xl border text-xs font-bold tracking-wide transition-all flex items-center justify-between ${
                  operator === 'Wave'
                    ? 'bg-[#1DA1F2]/20 text-[#1DA1F2] border-[#1DA1F2] shadow-md ring-1 ring-[#1DA1F2]/50'
                    : 'bg-[#181822] border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                <span>Wave Côte d'Ivoire</span>
                {operator === 'Wave' && <Check className="w-4 h-4 text-[#1DA1F2]" />}
              </button>

              <button
                type="button"
                onClick={() => setOperator('MTN MoMo')}
                className={`py-3 px-3 rounded-xl border text-xs font-bold tracking-wide transition-all flex items-center justify-between ${
                  operator === 'MTN MoMo'
                    ? 'bg-[#FFCC00]/20 text-[#FFCC00] border-[#FFCC00] shadow-md ring-1 ring-[#FFCC00]/50'
                    : 'bg-[#181822] border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                <span>MTN Mobile Money</span>
                {operator === 'MTN MoMo' && <Check className="w-4 h-4 text-[#FFCC00]" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Numéro Ayant Payé *
              </label>
              <input
                type="text"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                placeholder="Ex: 05 XX XX XX XX"
                className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                Votre Numéro WhatsApp *
              </label>
              <input
                type="text"
                value={clientWhatsApp}
                onChange={(e) => setClientWhatsApp(e.target.value)}
                placeholder="Ex: 05 XX XX XX XX"
                className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Statut de votre Dépôt Mobile Money
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-white/10 bg-[#16161F] cursor-pointer hover:border-[#D4AF37]/50 text-xs">
                <input
                  type="radio"
                  name="paymentStatus"
                  checked={paymentStatus === 'Paiement déjà effectué (J\'envoie la capture)'}
                  onChange={() => setPaymentStatus('Paiement déjà effectué (J\'envoie la capture)')}
                  className="accent-[#D4AF37]"
                />
                <span className="text-gray-200">
                  ✅ <strong>Paiement déjà effectué</strong> (J'envoie la capture de reçu au +225 05 76 04 63 63)
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-white/10 bg-[#16161F] cursor-pointer hover:border-[#D4AF37]/50 text-xs">
                <input
                  type="radio"
                  name="paymentStatus"
                  checked={paymentStatus === 'Je souhaite payer avec l\'aide de l\'administrateur'}
                  onChange={() => setPaymentStatus('Je souhaite payer avec l\'aide de l\'administrateur')}
                  className="accent-[#D4AF37]"
                />
                <span className="text-gray-200">
                  💬 <strong>Je souhaite payer avec l'aide</strong> directe de l'administrateur
                </span>
              </label>
            </div>
          </div>

          {formError && (
            <div className="flex items-center gap-2 text-red-400 text-xs p-2.5 rounded-xl bg-red-950/30 border border-red-500/30">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl font-semibold text-sm bg-gold-gradient text-black hover:opacity-95 transition-all shadow-xl flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>Valider et Envoyer sur WhatsApp</span>
            </button>
            <p className="text-[11px] text-gray-400 text-center mt-2">
              Votre ticket d'activation officiel sera enregistré et transmis instantanément à l'administrateur.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
