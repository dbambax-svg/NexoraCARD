import React, { useState } from 'react';
import { DigitalCard } from '../types/index.ts';
import { formatFCFA, filterMarketplaceCards, generateCardSlug } from '../utils/formatters.ts';
import { QRCodeDisplay } from './QRCodeDisplay.tsx';
import { 
  Store, 
  Search, 
  QrCode, 
  ShoppingBag, 
  Crown, 
  Sparkles, 
  X
} from 'lucide-react';
import { VerifiedBlueTick, WhatsAppLogo } from './SocialIcons.tsx';

interface MarketplaceVIPViewProps {
  cards: DigitalCard[];
  onSelectMerchantCard: (card: DigitalCard) => void;
  onOpenPricingModal: () => void;
  isCurrentUserElite?: boolean;
}

export const MarketplaceVIPView: React.FC<MarketplaceVIPViewProps> = ({
  cards,
  onSelectMerchantCard,
  onOpenPricingModal,
  isCurrentUserElite = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [viewingQrCard, setViewingQrCard] = useState<DigitalCard | null>(null);

  const categories = [
    'Tous',
    'Mode & Accessoires',
    'Joaillerie & Horlogerie',
    'Restauration',
    'Beauté & Bien-être',
    'Services',
  ];

  const filteredCards = filterMarketplaceCards(cards, searchQuery, selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 min-h-[calc(100vh-120px)] animate-fade-in">
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto mb-8">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold mb-3">
          <Crown className="w-3.5 h-3.5" />
          <span>GALERIE DE PRESTIGE</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-luxury text-gold-gradient tracking-wide">
          Marketplace VIP Nexora
        </h1>
        <p className="text-xs sm:text-sm text-gray-300 mt-2 leading-relaxed">
          Découvrez la sélection exclusive des maisons de haute horlogerie, créateurs de mode et enseignes de grand luxe vérifiées.
        </p>
      </div>

      {/* Barre de Recherche & Filtres */}
      <div className="max-w-3xl mx-auto mb-8 space-y-3">
        {/* Barre de Recherche */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une boutique, une montre, un vêtement de prestige..."
            className="w-full bg-[#121218] border border-[#D4AF37]/30 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37] shadow-lg"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Boutons Catégories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-gold-gradient text-black font-semibold shadow-md'
                  : 'bg-[#161620] hover:bg-[#1E1E2B] text-gray-300 border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grille des Boutiques Élite VIP */}
      {filteredCards.length === 0 ? (
        <div className="text-center py-16 bg-[#101015]/80 border border-white/10 rounded-3xl max-w-xl mx-auto p-8">
          <Store className="w-10 h-10 text-gray-500 mx-auto mb-3" />
          <h3 className="text-base font-bold font-luxury text-white">
            Aucune boutique ne correspond à votre recherche
          </h3>
          <p className="text-xs text-gray-400 mt-1 mb-4">
            Essayez un autre mot-clé ou filtrez par une autre catégorie.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('Tous');
            }}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white"
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card, index) => {
            const shortSlug = generateCardSlug(card.displayName);
            const shareUrl = `${window.location.origin}/?c=${shortSlug}`;
            return (
              <div
                key={card.id}
                style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }}
                className="bg-[#121218]/90 border border-[#D4AF37]/35 rounded-3xl p-5 hover:border-[#D4AF37]/75 transition-all duration-300 shadow-xl hover:shadow-[0_12px_35px_rgba(212,175,55,0.15)] hover:-translate-y-1 flex flex-col justify-between group animate-slide-up will-change-transform"
              >
                <div>
                  {/* Haut de la carte boutique */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl overflow-hidden border border-[#D4AF37]/50 bg-black/60 flex-shrink-0 group-hover:border-[#D4AF37] transition-colors">
                        {card.logoUrl ? (
                          <img
                            src={card.logoUrl}
                            alt={card.displayName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Sparkles className="w-6 h-6 text-[#D4AF37]" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold font-luxury text-white group-hover:text-gold-gradient transition-colors line-clamp-1">
                            {card.displayName}
                          </h3>
                          <VerifiedBlueTick size={17} />
                          <span title="Membre Élite VIP Officiel">
                            <Crown className="w-3.5 h-3.5 text-[#D4AF37] flex-shrink-0 animate-pulse" />
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-400 line-clamp-1">
                          {card.titleSlogan || card.category}
                        </p>
                        <span className="inline-block mt-1 text-[9px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                          {card.category}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => setViewingQrCard(card)}
                      className="w-8 h-8 rounded-xl bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-[#D4AF37] transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                      title="Afficher le QR Code de la boutique"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Aperçu Produits de la boutique */}
                  {card.products && card.products.length > 0 && (
                    <div className="space-y-2 mb-4 pt-2 border-t border-white/5">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
                        Articles Vedettes :
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {card.products.slice(0, 2).map((prod, pIdx) => (
                          <div
                            key={prod.id}
                            style={{ animationDelay: `${Math.min(index * 70 + pIdx * 90 + 80, 500)}ms` }}
                            className="p-2 rounded-xl bg-[#181822] border border-white/5 hover:border-[#D4AF37]/40 text-left transition-all duration-200 hover:-translate-y-0.5 group/prod animate-slide-up will-change-transform"
                          >
                            {prod.imageUrl && (
                              <div className="w-full h-16 rounded-lg overflow-hidden mb-1.5 bg-black/40">
                                <img
                                  src={prod.imageUrl}
                                  alt={prod.title}
                                  className="w-full h-full object-cover group-hover/prod:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <h5 className="text-[10px] font-semibold text-white line-clamp-1 group-hover/prod:text-[#D4AF37] transition-colors">
                              {prod.title}
                            </h5>
                            <p className="text-[10px] font-mono text-[#D4AF37] font-bold">
                              {formatFCFA(prod.price)}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions sous la carte boutique */}
                <div className="flex items-center gap-2 pt-3 border-t border-white/10">
                  <button
                    onClick={() => onSelectMerchantCard(card)}
                    className="flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Visiter la Mini-Boutique</span>
                  </button>

                  {card.whatsappNumber && (
                    <a
                      href={`https://wa.me/${card.whatsappNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center transition-colors flex-shrink-0 shadow-sm"
                      title="Contacter directement sur WhatsApp"
                    >
                      <WhatsAppLogo size={18} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bannière Rejoindre la Marketplace VIP ou Statut Actif */}
      {isCurrentUserElite ? (
        <div className="mt-12 bg-gradient-to-r from-[#18150E] via-[#241C10] to-[#18150E] border-2 border-[#D4AF37] rounded-3xl p-6 sm:p-8 text-center max-w-4xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="w-12 h-12 rounded-2xl bg-gold-gradient p-0.5 mx-auto mb-3 shadow-xl">
            <div className="w-full h-full bg-[#121218] rounded-[14px] flex items-center justify-center">
              <Crown className="w-6 h-6 text-[#D4AF37]" />
            </div>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-luxury text-gold-gradient">
            👑 Votre compte Élite VIP est Actif
          </h2>
          <p className="text-xs sm:text-sm text-gray-200 max-w-xl mx-auto mt-2 leading-relaxed font-medium">
            Votre mini-boutique de prestige et votre carte digitale bénéficient de la visibilité prioritaire avec la Coche Bleue officielle sur la Marketplace VIP.
          </p>
        </div>
      ) : (
        <div className="mt-12 bg-gradient-to-r from-[#18150E] via-[#211B0F] to-[#18150E] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 text-center max-w-4xl mx-auto shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
          <Crown className="w-10 h-10 text-[#D4AF37] mx-auto mb-3" />
          <h2 className="text-xl sm:text-2xl font-bold font-luxury text-gold-gradient">
            Vous possédez une Marque ou une Enseigne de Prestige ?
          </h2>
          <p className="text-xs sm:text-sm text-gray-300 max-w-xl mx-auto mt-2 mb-5 leading-relaxed">
            Rejoignez la Marketplace VIP Nexora avec le badge officiel "Boutique Vérifiée", publiez votre catalogue illimité et bénéficiez de votre studio d'impression carte physique recto-verso.
          </p>
          <button
            onClick={onOpenPricingModal}
            className="px-6 py-3 rounded-xl font-semibold text-xs bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all"
          >
            Découvrir l'Offre Élite VIP (10 000 FCFA/mois)
          </button>
        </div>
      )}

      {/* Modal Aperçu QR Code Direct */}
      {viewingQrCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
          <div className="bg-[#121218] border border-[#D4AF37]/50 rounded-3xl p-6 max-w-sm w-full shadow-2xl text-center relative text-[#FAF8F5] animate-scale-in">
            <button
              onClick={() => setViewingQrCard(null)}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <h4 className="text-base font-bold font-luxury text-gold-gradient mb-1">
              QR Code Boutique VIP
            </h4>
            <p className="text-xs text-gray-400 mb-4">{viewingQrCard.displayName}</p>

            <div className="p-3 bg-white rounded-2xl inline-block shadow-xl mb-4">
              <QRCodeDisplay
                value={`${window.location.origin}/?carte=${viewingQrCard.id}`}
                size={180}
              />
            </div>

            <p className="text-[11px] text-gray-400">
              Scannez ce QR Code avec l'appareil photo d'un smartphone pour ouvrir instantanément la carte et commander.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
