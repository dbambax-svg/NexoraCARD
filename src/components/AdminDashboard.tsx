import React, { useState, useEffect } from 'react';
import { DigitalCard, SubscriptionTicket, SubscriptionTier, GoogleDriveConfig } from '../types/index.ts';
import { StorageService, GOOGLE_APPS_SCRIPT_SAMPLE } from '../utils/storage.ts';
import { 
  formatFCFA, 
  calculateMonthlyApprovedRevenue, 
  generateWhatsAppAdminReplyUrl 
} from '../utils/formatters.ts';
import { 
  Shield, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Users, 
  MessageCircle, 
  Check, 
  X, 
  Copy, 
  HardDrive, 
  Eye,
  Filter,
  Trash2,
  Ban,
  Calendar,
  AlertTriangle,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { VerifiedBlueTick } from './SocialIcons.tsx';
import { formatSubscriptionDate } from '../utils/storage.ts';

interface AdminDashboardProps {
  cards: DigitalCard[];
  onRefreshData: () => void;
  onUpdateCards?: (updatedCards: DigitalCard[]) => void;
  onViewCard?: (card: DigitalCard) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  cards,
  onRefreshData,
  onUpdateCards,
  onViewCard,
}) => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1); // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [activeAdminTab, setActiveAdminTab] = useState<'tickets' | 'utilisateurs' | 'drive'>('tickets');
  const [userFilterTier, setUserFilterTier] = useState<string>('Tous');

  // État local réactif des utilisateurs pour disparition instantanée au clic
  const [users, setUsers] = useState<DigitalCard[]>(() => cards);

  useEffect(() => {
    setUsers(cards);
  }, [cards]);

  const [tickets, setTickets] = useState<SubscriptionTicket[]>([]);
  const [driveConfig, setDriveConfig] = useState<GoogleDriveConfig>(StorageService.getDriveConfig());
  const [driveWebhookInput, setDriveWebhookInput] = useState(driveConfig.webhookUrl);
  const [codeCopied, setCodeCopied] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState('');
  const [cleaningFirestore, setCleaningFirestore] = useState(false);
  const [firestoreCleanMsg, setFirestoreCleanMsg] = useState('');

  // Initialisation Admin : Nettoyage automatique des doublons dans Firestore
  useEffect(() => {
    StorageService.cleanDuplicateUsersInFirestore().then((res) => {
      if (res.cleanedCount > 0) {
        setFirestoreCleanMsg(`🧹 Nettoyage automatique : ${res.cleanedCount} doublon(s) supprimé(s) de Firestore.`);
        onRefreshData();
      }
    });
  }, []);

  // Load tickets
  useEffect(() => {
    setTickets(StorageService.getTickets());
    const handleUpdate = () => {
      setTickets(StorageService.getTickets());
    };
    window.addEventListener('nexora_tickets_updated', handleUpdate);
    return () => window.removeEventListener('nexora_tickets_updated', handleUpdate);
  }, []);

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  // Calculate revenue and counts
  const monthlyStats = calculateMonthlyApprovedRevenue(tickets, selectedMonth, selectedYear);

  // User counts by tier based on users state
  const freeUsersCount = users.filter((c) => c.subscriptionTier === 'gratuit').length;
  const proUsersCount = users.filter((c) => c.subscriptionTier === 'pro').length;
  const eliteUsersCount = users.filter((c) => c.subscriptionTier === 'elite').length;
  const totalUsersCount = users.length;

  const handleApproveTicket = (ticketId: string) => {
    StorageService.updateTicketStatus(ticketId, 'approuve');
    const freshCards = StorageService.getCards();
    if (onUpdateCards) {
      onUpdateCards(freshCards);
    }
    onRefreshData();
    setTickets(StorageService.getTickets());
  };

  const handleRejectTicket = (ticketId: string) => {
    StorageService.updateTicketStatus(ticketId, 'refuse');
    onRefreshData();
    setTickets(StorageService.getTickets());
  };

  const handleUpdateUserTier = (cardId: string, newTier: SubscriptionTier) => {
    const card = users.find((c) => c.id === cardId);
    if (!card) return;
    const isElite = newTier === 'elite';
    const updated: DigitalCard = {
      ...card,
      subscriptionTier: newTier,
      hasVerifiedBlueTick: newTier !== 'gratuit',
      isMarketplaceListed: isElite,
      marketplaceVisible: isElite,
    };
    StorageService.saveOrUpdateCard(updated);
    const updatedUsers = users.map((c) => (c.id === cardId ? updated : c));
    setUsers(updatedUsers);
    if (onUpdateCards) {
      onUpdateCards(updatedUsers);
    }
    onRefreshData();
  };

  const handleToggleBlueTick = (cardId: string) => {
    const card = users.find((c) => c.id === cardId);
    if (!card) return;
    const updated: DigitalCard = {
      ...card,
      hasVerifiedBlueTick: !card.hasVerifiedBlueTick,
    };
    StorageService.saveOrUpdateCard(updated);
    const updatedUsers = users.map((c) => (c.id === cardId ? updated : c));
    setUsers(updatedUsers);
    if (onUpdateCards) {
      onUpdateCards(updatedUsers);
    }
    onRefreshData();
  };

  const handleToggleMarketplace = (cardId: string) => {
    const card = users.find((c) => c.id === cardId);
    if (!card) return;
    const isCurrentlyVisible = card.marketplaceVisible === true;
    const nextVis = !isCurrentlyVisible;
    const updated: DigitalCard = {
      ...card,
      isMarketplaceListed: nextVis,
      marketplaceVisible: nextVis,
    };
    StorageService.saveOrUpdateCard(updated);
    const updatedUsers = users.map((c) => (c.id === cardId ? updated : c));
    setUsers(updatedUsers);
    if (onUpdateCards) {
      onUpdateCards(updatedUsers);
    }
    onRefreshData();
  };

  const handleCancelSubscription = (cardId: string) => {
    StorageService.cancelSubscription(cardId);
    setSaveSuccessNotice("L'abonnement a été annulé avec succès. L'utilisateur a été rétrogradé au forfait Gratuit.");
    setTimeout(() => setSaveSuccessNotice(''), 4000);
    const freshCards = StorageService.getCards();
    setUsers(freshCards);
    if (onUpdateCards) {
      onUpdateCards(freshCards);
    }
    onRefreshData();
  };

  // Suppression Définitive 100% Fonctionnelle (État & Persistance immédiate)
  const handleDeleteUser = (email?: string, cardId?: string) => {
    const cleanEmail = (email || '').toLowerCase().trim();
    if (!cleanEmail && !cardId) return;

    // 1. Demande de confirmation préalable
    const confirmed = window.confirm(
      "Êtes-vous sûr de vouloir supprimer définitivement cet utilisateur et toutes ses données ?"
    );
    if (!confirmed) return;

    // 2. Mise à jour immédiate de l'état : filtre le tableau global des utilisateurs pour disparition instantanée de la ligne
    const updatedUsers = users.filter((u) => {
      if (cardId && u.id === cardId) return false;
      const uEmail = (u.ownerEmail || '').toLowerCase().trim();
      if (cleanEmail && uEmail === cleanEmail) return false;
      return true;
    });
    setUsers(updatedUsers);

    // 3. Persistance immédiate dans le stockage local (localStorage)
    const freshCards = StorageService.deleteUserAndCards(cleanEmail, cardId);

    // 4. Synchronisation avec le parent React
    if (onUpdateCards) {
      onUpdateCards(freshCards);
    }
    onRefreshData();

    setSaveSuccessNotice(`L'utilisateur ${email || cardId} et ses données ont été supprimés définitivement.`);
    setTimeout(() => setSaveSuccessNotice(''), 4000);
  };

  const handleSaveDriveWebhook = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: GoogleDriveConfig = {
      ...driveConfig,
      webhookUrl: driveWebhookInput.trim(),
      isEnabled: Boolean(driveWebhookInput.trim()),
      lastTestedAt: new Date().toISOString(),
    };
    StorageService.saveDriveConfig(updated);
    setDriveConfig(updated);
    setSaveSuccessNotice('Connecteur Google Drive enregistré avec succès ! (0 FCFA de frais)');
    setTimeout(() => setSaveSuccessNotice(''), 3500);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_SAMPLE);
    setCodeCopied(true);
    setTimeout(() => setCodeCopied(false), 2500);
  };

  // Filtered users
  const filteredCards = users.filter((c) => {
    if (userFilterTier === 'Tous') return true;
    return c.subscriptionTier.toLowerCase() === userFilterTier.toLowerCase();
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100vh-120px)] animate-fade-in space-y-6">
      {/* En-tête Administration */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-red-500/20">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-950/60 border border-red-500/40 flex items-center justify-center shadow-lg">
            <Shield className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold font-luxury text-white">
                Tableau de Bord Super Administrateur
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/40">
                nexoratechx@gmail.com
              </span>
            </div>
            <p className="text-xs text-gray-400">
              Contrôle des abonnements Wave & MTN MoMo, attribution des Coches Bleues et métriques en FCFA
            </p>
          </div>
        </div>

        {/* Sélecteur de Mois et Année pour le Calculateur */}
        <div className="flex items-center gap-2 bg-[#14141c] p-1.5 rounded-2xl border border-white/10">
          <label className="text-xs text-gray-400 px-2 font-medium">Mois de calcul :</label>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="bg-[#1c1c28] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          >
            {monthNames.map((name, idx) => (
              <option key={name} value={idx + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-[#1c1c28] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
          >
            <option value={2026}>2026</option>
            <option value={2027}>2027</option>
          </select>
        </div>
      </div>

      {/* ========================================================
          LES 4 CARTES DE STATISTIQUES CLAIRES EN HAUT
         ======================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Chiffre d'Affaires Mensuel Approuvé (en FCFA) */}
        <div className="p-5 rounded-3xl bg-gradient-to-br from-[#1b170d] to-[#121217] border border-[#D4AF37]/50 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between text-[#D4AF37] mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Chiffre d'Affaires ({monthNames[selectedMonth - 1]})
            </span>
            <TrendingUp className="w-5 h-5 text-[#D4AF37]" />
          </div>
          <p className="text-2xl font-bold font-mono text-gold-gradient tracking-tight">
            {formatFCFA(monthlyStats.totalFcfa)}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Total net validé pour {monthNames[selectedMonth - 1]} {selectedYear}
          </p>
        </div>

        {/* 2. Abonnements Approuvés ce Mois */}
        <div className="p-5 rounded-3xl bg-[#14141c] border border-emerald-500/30 shadow-xl">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Abonnements Validés
            </span>
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white tracking-tight">
            {monthlyStats.approvedCount}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            Comptes Pro & Élite actifs ce mois
          </p>
        </div>

        {/* 3. Demandes en Attente de Validation */}
        <div className="p-5 rounded-3xl bg-[#14141c] border border-amber-500/30 shadow-xl">
          <div className="flex items-center justify-between text-amber-400 mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Tickets en Attente
            </span>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-amber-300 tracking-tight">
            {monthlyStats.pendingCount}
          </p>
          <p className="text-[11px] text-gray-400 mt-1">
            En attente de vérification Wave / MTN
          </p>
        </div>

        {/* 4. Total Utilisateurs Inscrits */}
        <div className="p-5 rounded-3xl bg-[#14141c] border border-white/10 shadow-xl">
          <div className="flex items-center justify-between text-gray-300 mb-2">
            <span className="text-xs uppercase tracking-wider font-semibold">
              Total Utilisateurs : {totalUsersCount}
            </span>
            <Users className="w-5 h-5 text-gray-400" />
          </div>
          <div className="flex items-center gap-1.5 mt-2 flex-wrap">
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
              {freeUsersCount} Gratuit
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
              {proUsersCount} Pro
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">
              {eliteUsersCount} VIP
            </span>
          </div>
        </div>
      </div>

      {/* Bannière et Action de Nettoyage Automatique Firestore */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#12121a] border border-[#D4AF37]/30">
        <div>
          <h4 className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
            <span>Sécurité & Unicité Base de Données Firestore</span>
          </h4>
          <p className="text-[11px] text-gray-400 mt-0.5">
            Clé primaire stricte (email unique). Les doublons éventuels sont automatiquement purgés en conservant le forfait le plus élevé (Élite VIP).
          </p>
          {firestoreCleanMsg && (
            <div className="mt-2 text-xs font-semibold text-amber-300 flex items-center gap-1.5 animate-fade-in">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span>{firestoreCleanMsg}</span>
            </div>
          )}
        </div>
        <button
          onClick={async () => {
            setCleaningFirestore(true);
            setFirestoreCleanMsg('Analyse et assainissement des doublons Firestore en cours...');
            const res = await StorageService.cleanDuplicateUsersInFirestore();
            setCleaningFirestore(false);
            if (res.cleanedCount > 0) {
              setFirestoreCleanMsg(`✅ Nettoyage terminé : ${res.cleanedCount} doublon(s) purgé(s). ${res.remainingCount} compte(s) unique(s) actif(s).`);
            } else {
              setFirestoreCleanMsg(`✨ Aucun doublon : ${res.remainingCount} compte(s) unique(s) vérifié(s) dans Firestore.`);
            }
            onRefreshData();
            setTimeout(() => setFirestoreCleanMsg(''), 6000);
          }}
          disabled={cleaningFirestore}
          className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-[#D4AF37]/20 hover:from-amber-500/30 hover:to-[#D4AF37]/30 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-[#D4AF37]" />
          <span>{cleaningFirestore ? 'Nettoyage en cours...' : '🧹 Assainir Doublons Firestore'}</span>
        </button>
      </div>

      {/* ========================================================
          LES 3 ONGLETS BIEN SÉPARÉS
         ======================================================== */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveAdminTab('tickets')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeAdminTab === 'tickets'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>1. Demandes de Paiement (Approuver/Refuser + 1-clic WhatsApp) ({monthlyStats.pendingCount})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('utilisateurs')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeAdminTab === 'utilisateurs'
              ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/50 shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Users className="w-4 h-4 text-[#D4AF37]" />
          <span>2. Gestion des Utilisateurs ({totalUsersCount})</span>
        </button>

        <button
          onClick={() => setActiveAdminTab('drive')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
            activeAdminTab === 'drive'
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-md'
              : 'text-gray-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <HardDrive className="w-4 h-4 text-blue-400" />
          <span>3. Paramètres Drive / Système</span>
        </button>
      </div>

      {/* ========================================================
          ONGLET 1 : DEMANDES D'ABONNEMENT À VALIDER
         ======================================================== */}
      {activeAdminTab === 'tickets' && (
        <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h2 className="text-base font-bold font-luxury text-gold-gradient">
                Tickets d'Abonnement Mobile Money Reçus
              </h2>
              <p className="text-xs text-gray-400">
                Paiements par Wave et MTN Mobile Money au numéro officiel <strong>+225 05 76 04 63 63</strong>
              </p>
            </div>
            <span className="text-xs font-mono text-gray-400">
              {tickets.length} tickets enregistrés
            </span>
          </div>

          {tickets.length === 0 ? (
            <div className="text-center py-10 text-xs text-gray-400">
              Aucune demande d'abonnement pour le moment.
            </div>
          ) : (
            <div className="space-y-3.5">
              {tickets.map((t) => {
                const isPending = t.status === 'en_attente';
                const isApproved = t.status === 'approuve';

                return (
                  <div
                    key={t.id}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                      isPending
                        ? 'bg-[#181824] border-amber-500/50 shadow-lg'
                        : isApproved
                        ? 'bg-[#131718] border-emerald-500/30'
                        : 'bg-[#181313] border-red-500/20 opacity-70'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      {/* Détails du ticket */}
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-black/50 text-[#D4AF37] border border-[#D4AF37]/30">
                            {t.id}
                          </span>
                          <h3 className="text-sm font-bold text-white">
                            {t.businessName}
                          </h3>
                          <span
                            className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${
                              t.plan === 'elite'
                                ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40'
                                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                            }`}
                          >
                            {t.plan === 'elite' ? 'Élite VIP (10 000 FCFA)' : 'Pro Boutique (5 000 FCFA)'}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              isPending
                                ? 'bg-amber-500/20 text-amber-300'
                                : isApproved
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-red-500/20 text-red-300'
                            }`}
                          >
                            {isPending ? '⏳ En attente' : isApproved ? '✅ Approuvé (Actif 30 jours)' : '❌ Refusé'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-300 pt-1">
                          <div>
                            <span className="text-gray-500 text-[10px] uppercase block">Compte Gmail :</span>
                            <span className="font-mono text-[11px] text-white">{t.userEmail}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 text-[10px] uppercase block">WhatsApp Client :</span>
                            <span className="font-mono text-[11px] text-white">{t.clientWhatsApp}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 text-[10px] uppercase block font-semibold">Opérateur & Payeur :</span>
                            <span className="font-mono text-[11px] text-[#D4AF37] font-bold">
                              {t.mobileMoneyOperator} ({t.payerPhone})
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 text-[10px] uppercase block">Statut Déclaré :</span>
                            <span className="text-[11px] truncate block text-gray-300" title={t.paymentStatus}>
                              {t.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Boutons d'Action & Réponses WhatsApp en 1 Clic */}
                      <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto justify-end">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleApproveTicket(t.id)}
                              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Approuver (Activer 30j)</span>
                            </button>
                            <button
                              onClick={() => handleRejectTicket(t.id)}
                              className="px-3 py-2 rounded-xl text-xs font-medium bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-500/30"
                              title="Refuser"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}

                        {/* Réponse WhatsApp Automatique en 1 Clic */}
                        <a
                          href={generateWhatsAppAdminReplyUrl('confirmation', t)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 rounded-xl text-[11px] font-medium bg-[#1a281e] hover:bg-[#253b2c] text-emerald-300 border border-emerald-500/40 flex items-center gap-1"
                          title="Envoyer confirmation d'activation sur WhatsApp"
                        >
                          <MessageCircle className="w-3 h-3 text-emerald-400" />
                          <span>Confirmer Activation</span>
                        </a>

                        <a
                          href={generateWhatsAppAdminReplyUrl('preuve', t)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-2.5 py-2 rounded-xl text-[11px] font-medium bg-[#2b2416] hover:bg-[#3d3320] text-amber-300 border border-amber-500/40 flex items-center gap-1"
                          title="Demander la capture de paiement Mobile Money"
                        >
                          <MessageCircle className="w-3 h-3 text-amber-400" />
                          <span>Demander Capture</span>
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          ONGLET 2 : GESTION DES UTILISATEURS & CARTES
         ======================================================== */}
      {activeAdminTab === 'utilisateurs' && (
        <div className="bg-[#121218] border border-white/10 rounded-3xl p-6 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h2 className="text-base font-bold font-luxury text-gold-gradient">
                Gestion des Utilisateurs & Cartes
              </h2>
              <p className="text-xs text-gray-400">
                Ajustez manuellement les forfaits, basculez la Coche Bleue ✔ et gérez la visibilité Marketplace
              </p>
            </div>

            {/* Filtre par Offre */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-400">Filtrer :</span>
              {['Tous', 'Gratuit', 'Pro', 'Élite'].map((tier) => (
                <button
                  key={tier}
                  onClick={() => setUserFilterTier(tier)}
                  className={`px-2.5 py-1 rounded-lg text-xs transition-all ${
                    userFilterTier === tier
                      ? 'bg-gold-gradient text-black font-semibold'
                      : 'bg-white/5 text-gray-300 hover:bg-white/10'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Notice de confirmation d'action administrateur */}
          {saveSuccessNotice && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>{saveSuccessNotice}</span>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-300">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] tracking-wider">
                  <th className="py-2.5 px-3">Boutique / Titulaire</th>
                  <th className="py-2.5 px-3">Compte / Email</th>
                  <th className="py-2.5 px-3">Forfait & Coche</th>
                  <th className="py-2.5 px-3">Date d'Expiration</th>
                  <th className="py-2.5 px-3">Marketplace VIP</th>
                  <th className="py-2.5 px-3 text-right">Actions Administrateur</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredCards.map((c) => (
                  <tr key={c.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        {c.logoUrl ? (
                          <img src={c.logoUrl} alt="" className="w-8 h-8 rounded-lg object-cover" />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-black/60 flex items-center justify-center">
                            <Users className="w-4 h-4 text-gray-400" />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1">
                            <span className="font-semibold text-white">{c.displayName}</span>
                            {c.hasVerifiedBlueTick && <VerifiedBlueTick size={16} />}
                          </div>
                          <span className="text-[10px] text-gray-400">{c.category}</span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-gray-400">
                      {c.ownerEmail}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <select
                          value={c.subscriptionTier}
                          onChange={(e) => handleUpdateUserTier(c.id, e.target.value as SubscriptionTier)}
                          className="bg-[#1c1c28] border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                        >
                          <option value="gratuit">Gratuit (0 FCFA)</option>
                          <option value="pro">Pro Boutique (5 000 FCFA)</option>
                          <option value="elite">Élite VIP (10 000 FCFA)</option>
                        </select>
                        <button
                          onClick={() => handleToggleBlueTick(c.id)}
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-lg border transition-all flex items-center gap-1 ${
                            c.hasVerifiedBlueTick
                              ? 'bg-[#1D9BF0]/15 text-[#1D9BF0] border-[#1D9BF0]/40'
                              : 'bg-white/5 text-gray-500 border-white/10'
                          }`}
                          title="Bascule manuelle de la Coche Bleue"
                        >
                          <VerifiedBlueTick size={12} />
                          <span>{c.hasVerifiedBlueTick ? 'Active' : 'Off'}</span>
                        </button>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      {c.subscriptionTier === 'gratuit' ? (
                        <span className="text-[11px] text-gray-500 italic">Forfait Gratuit</span>
                      ) : (
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-1 text-[11px] font-mono text-amber-300 font-semibold">
                            <Calendar className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0" />
                            <span>Expire le : {formatSubscriptionDate(c.subscriptionEndDate || c.subscriptionExpiresAt)}</span>
                          </div>
                          <span className="text-[10px] text-gray-400 font-mono">Cycle mensuel de 30 jours</span>
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <button
                        onClick={() => handleToggleMarketplace(c.id)}
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                          c.marketplaceVisible === true
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30 shadow-sm'
                            : 'bg-red-500/20 text-red-300 border-red-500/40 hover:bg-red-500/30 shadow-sm'
                        }`}
                        title="Cliquer pour basculer instantanément la visibilité sur la Marketplace VIP"
                      >
                        {c.marketplaceVisible === true ? '✅ Visible' : '❌ Masquée'}
                      </button>
                    </td>

                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {/* Bouton [❌ Annuler l'abonnement] */}
                        {c.subscriptionTier !== 'gratuit' && (
                          <button
                            onClick={() => handleCancelSubscription(c.id)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-[11px] font-semibold flex items-center gap-1 transition-all shadow-sm"
                            title="Rétrograde immédiatement l'utilisateur au forfait Gratuit et retire ses privilèges"
                          >
                            <Ban className="w-3 h-3 text-amber-400" />
                            <span>❌ Annuler l'abonnement</span>
                          </button>
                        )}

                        {/* Bouton rouge [🗑️ Supprimer l'utilisateur] */}
                        <button
                          onClick={() => handleDeleteUser(c.ownerEmail, c.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/35 text-red-300 border border-red-500/40 text-[11px] font-semibold flex items-center gap-1 transition-all shadow-sm active:scale-95"
                          title="Efface définitivement le compte, la carte et les produits de cet utilisateur"
                        >
                          <Trash2 className="w-3 h-3 text-red-400" />
                          <span>🗑️ Supprimer l'utilisateur</span>
                        </button>

                        {/* Bouton Voir la carte */}
                        {onViewCard && (
                          <button
                            onClick={() => onViewCard(c)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                            title="Voir la carte"
                          >
                            <Eye className="w-4 h-4 text-[#D4AF37]" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================
          ONGLET 3 : STOCKAGE GOOGLE DRIVE & PARAMÈTRES
         ======================================================== */}
      {activeAdminTab === 'drive' && (
        <div className="bg-[#121218] border border-[#D4AF37]/30 rounded-3xl p-6 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center border border-[#D4AF37]/40">
              <HardDrive className="w-5 h-5 text-[#D4AF37]" />
            </div>
            <div>
              <h2 className="text-base font-bold font-luxury text-gold-gradient">
                Connecteur Gratuit Google Drive (0 FCFA de Frais Cloud)
              </h2>
              <p className="text-xs text-gray-400">
                Sauvegardez gratuitement les logos et images des boutiques sur votre propre Google Drive
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
              <form onSubmit={handleSaveDriveWebhook} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    URL Webhook de l'Application Web Google Apps Script :
                  </label>
                  <input
                    type="url"
                    value={driveWebhookInput}
                    onChange={(e) => setDriveWebhookInput(e.target.value)}
                    placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                    className="w-full bg-[#181824] border border-white/15 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-gray-400">
                    Statut : {driveConfig.isEnabled ? (
                      <strong className="text-emerald-400">Actif & Connecté</strong>
                    ) : (
                      <strong className="text-amber-400">Stockage local direct (Fallback 100% prêt)</strong>
                    )}
                  </span>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md"
                  >
                    Enregistrer l'URL
                  </button>
                </div>

                {saveSuccessNotice && (
                  <p className="text-xs text-emerald-400 font-medium">{saveSuccessNotice}</p>
                )}
              </form>

              <div className="p-4 rounded-2xl bg-[#171722] border border-white/5 space-y-2 text-xs text-gray-300">
                <h4 className="font-semibold text-white">Comment activer ce connecteur en 2 minutes :</h4>
                <ol className="list-decimal list-inside space-y-1 text-gray-400 text-[11px]">
                  <li>Ouvrez <a href="https://script.google.com" target="_blank" rel="noreferrer" className="text-[#D4AF37] underline">script.google.com</a> avec votre compte Gmail.</li>
                  <li>Créez un nouveau projet et collez le script ci-contre dans <strong>Code.gs</strong>.</li>
                  <li>Cliquez sur <strong>Déployer</strong> ➔ <strong>Nouveau déploiement</strong> ➔ Type <strong>Application Web</strong>.</li>
                  <li>Réglez "Qui a accès" sur <strong>Tout le monde</strong>.</li>
                  <li>Collez l'URL générée ci-dessus !</li>
                </ol>
              </div>
            </div>

            {/* Script Google Apps Script prêt à copier */}
            <div className="relative">
              <div className="flex items-center justify-between pb-2">
                <span className="text-[11px] font-semibold text-gray-300 uppercase tracking-wider">
                  Code Google Apps Script (Code.gs) :
                </span>
                <button
                  onClick={handleCopyCode}
                  className="px-3 py-1 rounded-lg text-[11px] font-medium bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37]/30 transition-all flex items-center gap-1"
                >
                  {codeCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{codeCopied ? 'Code Copié !' : 'Copier le script'}</span>
                </button>
              </div>
              <pre className="bg-[#0b0b0f] border border-white/10 rounded-2xl p-4 text-[10px] font-mono text-gray-300 h-64 overflow-y-auto overflow-x-auto leading-relaxed">
                {GOOGLE_APPS_SCRIPT_SAMPLE}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
