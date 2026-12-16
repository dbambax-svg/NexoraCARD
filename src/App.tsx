import React, { useState, useEffect } from 'react';
import { DigitalCard } from './types/index.ts';
import { StorageService, ADMIN_EMAIL } from './utils/storage.ts';
import { generateCardSlug } from './utils/formatters.ts';
import { db, USERS_COLLECTION } from './utils/firebase.ts';
import { collection, onSnapshot } from 'firebase/firestore';
import { Navbar } from './components/Navbar.tsx';
import { DigitalCardView } from './components/DigitalCardView.tsx';
import { MarketplaceVIPView } from './components/MarketplaceVIPView.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CreationWizardModal } from './components/CreationWizardModal.tsx';
import { PhysicalCardStudioModal } from './components/PhysicalCardStudioModal.tsx';
import { SubscriptionPaymentModal } from './components/SubscriptionPaymentModal.tsx';
import { PricingModal } from './components/PricingModal.tsx';
import { AuthModal } from './components/AuthModal.tsx';

import { AlertTriangle, Sparkles } from 'lucide-react';

export default function App() {
  const [currentEmail, setCurrentEmail] = useState<string | null>(() => StorageService.getCurrentUserEmail());
  const [cards, setCards] = useState<DigitalCard[]>(() => StorageService.getCards());
  const [activeTab, setActiveTab] = useState<string>('carte');
  const [viewingCardOverride, setViewingCardOverride] = useState<DigitalCard | null>(null);
  const [isPublicView, setIsPublicView] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return Boolean(
      params.get('c') || 
      params.get('u') || 
      params.get('carte') || 
      params.get('card')
    );
  });
  const [publicCardNotFound, setPublicCardNotFound] = useState<boolean>(false);
  const [activeUserCardId, setActiveUserCardId] = useState<string | null>(null);

  // Modals state
  const [isCreationWizardOpen, setIsCreationWizardOpen] = useState(false);
  const [isPhysicalStudioOpen, setIsPhysicalStudioOpen] = useState(false);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedPaymentPlan, setSelectedPaymentPlan] = useState<'pro' | 'elite'>('pro');

  // Handle URL parameter on initial mount and card changes (e.g. ?c=davidbamba2025 or ?c=elysee-joaillerie)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const shortParam = 
      params.get('c') || 
      params.get('u') || 
      params.get('carte') || 
      params.get('card');

    let target = shortParam;
    if (!target && window.location.pathname) {
      const parts = window.location.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && (parts[0] === 'c' || parts[0] === 'u')) {
        target = parts[1];
      }
    }
    if (!target && window.location.hash) {
      const hashParts = window.location.hash.replace(/^#\/?/, '').split('/');
      if (hashParts.length >= 2 && (hashParts[0] === 'c' || hashParts[0] === 'u')) {
        target = hashParts[1];
      }
    }

    if (target) {
      const clean = target.toLowerCase().trim();
      const cleanNoDash = clean.replace(/[^a-z0-9]/g, '');
      let active = true;

      // 1. Recherche immédiate dans la mémoire
      const cached = cards.find((c) => {
        if (!c) return false;
        const cId = (c.id || '').toLowerCase().trim();
        if (cId === clean || cId === `card-${clean}` || clean === `card-${cId}`) return true;

        const slug = generateCardSlug(c.displayName || '').toLowerCase();
        if (slug === clean || slug.replace(/[^a-z0-9]/g, '') === cleanNoDash) return true;

        const nameNoDash = (c.displayName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (nameNoDash && nameNoDash === cleanNoDash) return true;

        const ownerEmail = (c.ownerEmail || '').toLowerCase().trim();
        if (ownerEmail === clean) return true;
        const emailPrefix = ownerEmail.split('@')[0];
        if (emailPrefix === clean) return true;

        return false;
      });

      if (cached) {
        setViewingCardOverride(cached);
        setIsPublicView(true);
        setPublicCardNotFound(false);
        setActiveTab('carte');
      }

      // 2. Lecture en direct depuis Firebase Firestore (getDoc en temps réel)
      StorageService.getCardFromFirestore(clean).then((liveCard) => {
        if (!active) return;
        if (liveCard) {
          setViewingCardOverride(liveCard);
          setIsPublicView(true);
          setPublicCardNotFound(false);
          setActiveTab('carte');
        } else if (!cached) {
          // Document inexistant sur Firestore : Carte Introuvable
          setViewingCardOverride(null);
          setIsPublicView(true);
          setPublicCardNotFound(true);
        }
      }).catch(() => {
        if (!active) return;
        if (!cached) {
          setViewingCardOverride(null);
          setIsPublicView(true);
          setPublicCardNotFound(true);
        }
      });

      return () => {
        active = false;
      };
    } else {
      setIsPublicView(false);
      setPublicCardNotFound(false);
    }
  }, [cards]);

  // Synchronisation Cloud Firestore et écoute en direct (Temps Réel Multi-Appareils)
  useEffect(() => {
    // 1. Synchro initiale depuis Firestore
    StorageService.syncCardsFromFirestore().then((remoteCards) => {
      if (remoteCards && remoteCards.length > 0) {
        setCards(remoteCards);
      }
    });

    // 2. Écoute temps réel des modifications cloud Firestore
    try {
      const unsub = onSnapshot(collection(db, USERS_COLLECTION), (snapshot) => {
        const liveCards: DigitalCard[] = [];
        const seen = new Set<string>();
        snapshot.forEach((d) => {
          const card = d.data() as DigitalCard;
          if (card && card.displayName && card.id) {
            if (!seen.has(card.id)) {
              seen.add(card.id);
              liveCards.push(card);
            }
          }
        });
        if (liveCards.length > 0) {
          setCards(liveCards);
          StorageService.saveCards(liveCards);
        }
      }, (err) => {
        console.warn('Firestore onSnapshot listener notice:', err);
      });

      return () => unsub();
    } catch (e) {
      console.warn('Firestore subscription notice:', e);
    }
  }, []);

  // Synchronize on local storage events
  useEffect(() => {
    const refreshCards = () => {
      setCards(StorageService.getCards());
    };
    const refreshUser = () => {
      setCurrentEmail(StorageService.getCurrentUserEmail());
    };

    window.addEventListener('nexora_cards_updated', refreshCards);
    window.addEventListener('nexora_user_changed', refreshUser);

    return () => {
      window.removeEventListener('nexora_cards_updated', refreshCards);
      window.removeEventListener('nexora_user_changed', refreshUser);
    };
  }, []);

  const handleUserChange = (email: string | null) => {
    if (!email) {
      StorageService.clearCurrentUser();
      setCurrentEmail(null);
      setViewingCardOverride(null);
      if (activeTab === 'admin') {
        setActiveTab('carte');
      }
      return;
    }

    StorageService.setCurrentUserEmail(email);
    setCurrentEmail(email);
    setViewingCardOverride(null); // Clear override to see own card

    if (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setActiveTab('admin');
    } else if (activeTab === 'admin') {
      setActiveTab('carte');
    }
  };

  const handleLogout = () => {
    handleUserChange(null);
  };

  const handleRefreshAllData = () => {
    setCards(StorageService.getCards());
  };

  // Find or create card for the current user (with multi-cards support for Élite VIP)
  const getUserCard = (): DigitalCard => {
    if (currentEmail) {
      const userCards = StorageService.getCardsByEmail(currentEmail);
      if (userCards.length > 0) {
        if (activeUserCardId) {
          const matched = userCards.find((c) => c.id === activeUserCardId);
          if (matched) return matched;
        }
        return userCards[0];
      }

      // Default template if new registered user
      const newCard: DigitalCard = {
        id: `card-${Date.now()}`,
        ownerEmail: currentEmail,
        cardType: 'entreprise',
        displayName: currentEmail.split('@')[0].toUpperCase(),
        titleSlogan: 'Maison de Prestige',
        bio: 'Bienvenue sur notre carte digitale exclusive. Découvrez nos créations et contactez-nous directement sur WhatsApp.',
        whatsappNumber: '+225 05 76 04 63 63',
        logoUrl: '',
        bannerTheme: 'or_champagne',
        socialLinks: [
          { id: 's-wa', platform: 'whatsapp', label: 'WhatsApp Conciergerie', url: 'https://wa.me/2250576046363' }
        ],
        products: [],
        subscriptionTier: 'gratuit',
        subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
        isMarketplaceListed: false,
        marketplaceVisible: false,
        category: 'Mode & Accessoires',
        stats: { views: 1, clicks: 0, qrScans: 0 },
        createdAt: new Date().toISOString(),
      };

      StorageService.saveOrUpdateCard(newCard);
      return newCard;
    }

    // Modèle vierge pour visiteurs non connectés (Strictement aucune donnée d'autrui)
    return {
      id: 'card-modele-vierge',
      ownerEmail: '',
      cardType: 'entreprise',
      displayName: 'Votre Enseigne de Prestige',
      titleSlogan: 'Carte Digitale & Vitrine Officielle',
      bio: 'Créez votre Carte Digitale de Prestige. Connectez-vous ou inscrivez-vous pour commencer à concevoir votre vitrine exclusive.',
      whatsappNumber: '+225 05 76 04 63 63',
      logoUrl: '',
      bannerTheme: 'or_obsidienne',
      socialLinks: [
        { id: 's-wa', platform: 'whatsapp', label: 'WhatsApp Conciergerie', url: 'https://wa.me/2250576046363' }
      ],
      products: [],
      subscriptionTier: 'gratuit',
      subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      isMarketplaceListed: false,
      marketplaceVisible: false,
      hasVerifiedBlueTick: false,
      category: 'Commerce & Prestige',
      stats: { views: 0, clicks: 0, qrScans: 0 },
      createdAt: new Date().toISOString(),
    };
  };

  // Handler for Élite VIP to create unlimited new digital business cards
  const handleCreateNewCard = () => {
    if (!currentEmail) {
      setIsAuthModalOpen(true);
      return;
    }
    const currentCard = getUserCard();
    if (currentCard.subscriptionTier !== 'elite') {
      setIsPricingModalOpen(true);
      return;
    }

    const existingCount = StorageService.getCardsByEmail(currentEmail).length;
    const newCardId = `card-${Date.now()}`;
    const newCard: DigitalCard = {
      id: newCardId,
      ownerEmail: currentEmail,
      cardType: 'entreprise',
      displayName: `NOUVELLE ENSEIGNE #${existingCount + 1}`,
      titleSlogan: 'Signature & Prestige',
      bio: 'Bienvenue sur la carte digitale de notre nouvelle activité de luxe. Contactez-nous directement sur WhatsApp.',
      whatsappNumber: currentCard.whatsappNumber || '+225 05 76 04 63 63',
      logoUrl: '',
      bannerTheme: 'or_obsidienne',
      socialLinks: [
        { id: `s-${Date.now()}`, platform: 'whatsapp', label: 'WhatsApp Conciergerie', url: 'https://wa.me/2250576046363' }
      ],
      products: [],
      subscriptionTier: 'elite',
      subscriptionExpiresAt: currentCard.subscriptionExpiresAt || new Date(Date.now() + 30 * 86400000).toISOString(),
      isMarketplaceListed: true,
      marketplaceVisible: true,
      hasVerifiedBlueTick: true,
      category: 'Commerce & Prestige',
      stats: { views: 0, clicks: 0, qrScans: 0 },
      createdAt: new Date().toISOString(),
    };

    StorageService.saveOrUpdateCard(newCard);
    setCards(StorageService.getCards());
    setActiveUserCardId(newCard.id);
    setViewingCardOverride(null);
    setIsCreationWizardOpen(true);
  };

  const activeCardToDisplay = viewingCardOverride || getUserCard();

  // VERROUILLAGE SÉCURITÉ STRICT : L'utilisateur n'est propriétaire QUE s'il est connecté
  // ET que son email correspond exactement à l'ownerEmail de la carte affichée,
  // et qu'il n'est pas en mode d'affichage public via lien partagé (?c=...)
  const isOwner = Boolean(
    !isPublicView &&
    currentEmail &&
    activeCardToDisplay &&
    activeCardToDisplay.ownerEmail &&
    currentEmail.toLowerCase().trim() === activeCardToDisplay.ownerEmail.toLowerCase().trim()
  );

  const handleOpenPayment = (plan: 'pro' | 'elite') => {
    setSelectedPaymentPlan(plan);
    setIsPaymentModalOpen(true);
  };

  // Titre dynamique de l'onglet et balises Open Graph pour partage viral
  useEffect(() => {
    const isSpecificCard = Boolean(
      (isPublicView || viewingCardOverride) &&
      activeCardToDisplay?.displayName &&
      activeCardToDisplay.id !== 'card-modele-vierge'
    );

    const docTitle = isSpecificCard
      ? `👑 ${activeCardToDisplay.displayName} - Nexora Card`
      : `👑 Nexora Card - L'Élite de la Carte Digitale`;

    document.title = docTitle;

    const desc = isSpecificCard
      ? `${activeCardToDisplay.displayName} — ${activeCardToDisplay.titleSlogan || 'Vitrine & Carte Digitale de Prestige'}. Commandez directement sur WhatsApp et découvrez nos créations exclusives.`
      : `L'élite de la carte de visite digitale haut de gamme. Mini-boutique avec commande WhatsApp directe, paiement Mobile Money, et technologie NFC sans contact.`;

    const image = isSpecificCard && (activeCardToDisplay.products?.[0]?.imageUrl || activeCardToDisplay.logoUrl)
      ? (activeCardToDisplay.products?.[0]?.imageUrl || activeCardToDisplay.logoUrl)
      : 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&h=630&q=85';

    const setOrCreateMeta = (attr: string, key: string, content: string) => {
      let meta = document.querySelector(`meta[${attr}="${key}"]`);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attr, key);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    setOrCreateMeta('name', 'description', desc);
    setOrCreateMeta('property', 'og:title', docTitle);
    setOrCreateMeta('property', 'og:description', desc);
    setOrCreateMeta('property', 'og:image', image);
    setOrCreateMeta('name', 'twitter:title', docTitle);
    setOrCreateMeta('name', 'twitter:description', desc);
    setOrCreateMeta('name', 'twitter:image', image);
  }, [activeCardToDisplay, isPublicView, viewingCardOverride]);

  return (
    <div className="min-h-screen bg-[#070709] text-[#FAF8F5] flex flex-col font-sans selection:bg-[#D4AF37]/30">
      {/* 1. Main Luxury Navigation Bar (TOTALEMENT CACHÉE EN MODE VISITEUR PUBLIC) */}
      {!isPublicView && (
        <Navbar
          activeTab={activeTab}
          onNavigateTab={(tab) => {
            setActiveTab(tab);
            setViewingCardOverride(null);
          }}
          currentEmail={currentEmail}
          isFreeTier={getUserCard().subscriptionTier === 'gratuit'}
          isEliteUser={getUserCard().subscriptionTier === 'elite'}
          onOpenPricing={() => setIsPricingModalOpen(true)}
          onOpenPhysicalStudio={() => {
            // Strictly reserved for Élite VIP
            if (getUserCard().subscriptionTier !== 'elite') {
              setIsPricingModalOpen(true);
            } else {
              setIsPhysicalStudioOpen(true);
            }
          }}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />
      )}

      {/* 2. Main Views */}
      <main className="flex-1">
        {/* Écran d'erreur propre si le lien public partagé n'existe pas */}
        {isPublicView && publicCardNotFound && (
          <div className="min-h-screen bg-[#070709] text-[#FAF8F5] flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-center justify-center mb-5 text-[#D4AF37] shadow-xl">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h1 className="font-luxury text-2xl sm:text-3xl font-bold text-white mb-3">
              Carte Digitale Introuvable
            </h1>
            <p className="text-gray-300 text-sm sm:text-base max-w-md mb-8 leading-relaxed font-medium">
              Cette carte digitale n'existe pas ou a été désactivée.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  window.history.replaceState({}, '', '/');
                  setIsPublicView(false);
                  setPublicCardNotFound(false);
                  setViewingCardOverride(null);
                  setActiveTab('carte');
                }}
                className="px-6 py-3 rounded-xl font-bold text-xs bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all"
              >
                Retourner à l'accueil
              </a>
              <button
                onClick={() => {
                  window.history.replaceState({}, '', '/');
                  setIsPublicView(false);
                  setPublicCardNotFound(false);
                  setViewingCardOverride(null);
                  setActiveTab('marketplace');
                }}
                className="px-6 py-3 rounded-xl font-bold text-xs bg-[#161622] hover:bg-[#202030] text-white border border-white/15 transition-all shadow-md"
              >
                Explorer la Marketplace VIP
              </button>
            </div>
          </div>
        )}

        {/* Vue Carte Digitale Active */}
        {(!isPublicView || !publicCardNotFound) && activeTab === 'carte' && (
          <DigitalCardView
            card={activeCardToDisplay}
            onOpenEditWizard={() => setIsCreationWizardOpen(true)}
            onOpenPhysicalStudio={() => {
              if (activeCardToDisplay.subscriptionTier !== 'elite') {
                setIsPricingModalOpen(true);
              } else {
                setIsPhysicalStudioOpen(true);
              }
            }}
            onOpenPricingModal={() => setIsPricingModalOpen(true)}
            onOpenPaymentModal={handleOpenPayment}
            isOwner={isOwner}
            isPublicView={isPublicView}
            userCards={currentEmail ? StorageService.getCardsByEmail(currentEmail) : [getUserCard()]}
            onSelectUserCard={(cardId) => {
              setActiveUserCardId(cardId);
              setViewingCardOverride(null);
            }}
            onCreateNewCard={handleCreateNewCard}
            onBackToMarketplace={() => {
              const url = new URL(window.location.href);
              url.searchParams.delete('c');
              url.searchParams.delete('u');
              url.searchParams.delete('carte');
              url.searchParams.delete('card');
              window.history.pushState({}, '', url.pathname + (url.search ? url.search : '') + url.hash);
              setIsPublicView(false);
              setViewingCardOverride(null);
              setActiveTab('marketplace');
            }}
            onCardUpdated={(updated) => {
              setCards(StorageService.getCards());
              if (viewingCardOverride?.id === updated.id) {
                setViewingCardOverride(updated);
              }
            }}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
          />
        )}

        {activeTab === 'marketplace' && (
          <MarketplaceVIPView
            cards={cards}
            onSelectMerchantCard={(card) => {
              const slug = generateCardSlug(card.displayName) || (card.id || '').replace(/^card-/, '');
              const url = new URL(window.location.href);
              url.searchParams.set('c', slug);
              window.history.pushState({}, '', url.toString());
              setViewingCardOverride(card);
              setIsPublicView(true);
              setPublicCardNotFound(false);
              setActiveTab('carte');
            }}
            onOpenPricingModal={() => setIsPricingModalOpen(true)}
            isCurrentUserElite={currentEmail ? getUserCard().subscriptionTier === 'elite' : false}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            cards={cards}
            onRefreshData={handleRefreshAllData}
            onUpdateCards={setCards}
            onViewCard={(card) => {
              setViewingCardOverride(card);
              setActiveTab('carte');
            }}
          />
        )}
      </main>

      {/* 3. Modals */}
      {/* Authentic Modal (Email + Password with secret Admin login & Password change) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        currentEmail={currentEmail}
        onLogin={(email) => handleUserChange(email)}
        onLogout={handleLogout}
      />

      {/* Creation / Edit Wizard "Simple comme ABC" */}
      <CreationWizardModal
        key={`wizard-${getUserCard().id}-${currentEmail || 'guest'}`}
        isOpen={isCreationWizardOpen}
        onClose={() => setIsCreationWizardOpen(false)}
        card={getUserCard()}
        currentUser={currentEmail}
        onCardUpdated={(updated) => {
          setCards(StorageService.getCards());
          if (viewingCardOverride?.id === updated.id) {
            setViewingCardOverride(updated);
          }
        }}
        onOpenPaymentModal={handleOpenPayment}
        onUserLogin={(email) => handleUserChange(email)}
      />

      {/* Physical Card 3D Flip Studio */}
      <PhysicalCardStudioModal
        key={`studio-${activeCardToDisplay.id}`}
        card={activeCardToDisplay}
        isOpen={isPhysicalStudioOpen}
        onClose={() => setIsPhysicalStudioOpen(false)}
      />

      {/* Pricing Modal */}
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        onSelectPlan={handleOpenPayment}
        currentPlan={currentEmail ? getUserCard().subscriptionTier : 'gratuit'}
        subscriptionEndDate={currentEmail ? (getUserCard().subscriptionEndDate || getUserCard().subscriptionExpiresAt) : undefined}
      />

      {/* Mobile Money Structured Payment Modal */}
      <SubscriptionPaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        selectedPlan={selectedPaymentPlan}
        currentCard={getUserCard()}
        currentEmail={currentEmail || ''}
      />
    </div>
  );
}
