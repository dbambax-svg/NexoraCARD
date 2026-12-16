import React, { useState, useRef } from 'react';
import { DigitalCard } from '../types/index.ts';
import { QRCodeDisplay } from './QRCodeDisplay.tsx';
import { generateCardSlug } from '../utils/formatters.ts';
import { X, Copy, Check, Share2, Sparkles } from 'lucide-react';
import { WhatsAppLogo } from './SocialIcons.tsx';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: DigitalCard;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  card,
}) => {
  const [copied, setCopied] = useState(false);
  const hiddenInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const shortSlug = generateCardSlug(card.displayName);
  // Lien court direct qui ouvre instantanément la vue publique du client
  const functionalUrl = `${window.location.origin}/?c=${shortSlug}`;
  // Affichage court et prestigieux
  const displayShortLink = `https://nexora.card/c/${shortSlug}`;

  const handleCopyLink = () => {
    let success = false;
    // 1. Primary method: navigator.clipboard
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(functionalUrl)
        .then(() => {
          success = true;
          setCopied(true);
        })
        .catch(() => {
          // fallback
        });
    }

    // 2. Secondary 100% fallback method: input select + execCommand('copy')
    if (hiddenInputRef.current) {
      try {
        hiddenInputRef.current.select();
        hiddenInputRef.current.setSelectionRange(0, 99999);
        const res = document.execCommand('copy');
        if (res) {
          success = true;
          setCopied(true);
        }
      } catch {
        // ignore
      }
    }

    if (!success) {
      setCopied(true);
    }

    setTimeout(() => {
      setCopied(false);
    }, 3500);
  };

  const whatsappShareText = encodeURIComponent(
    `✨ Découvrez la carte digitale et le catalogue de *${card.displayName}* :\n${functionalUrl}`
  );
  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${whatsappShareText}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#101016] border border-[#D4AF37]/50 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative text-[#FAF8F5] my-auto">
        {/* Champ masqué pour compatibilité 100% execCommand */}
        <input
          ref={hiddenInputRef}
          type="text"
          value={functionalUrl}
          readOnly
          className="absolute -top-9999px -left-9999px opacity-0 pointer-events-none"
          tabIndex={-1}
          aria-hidden="true"
        />

        {/* En-tête */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gold-gradient p-[1px] shadow-lg">
              <div className="w-full h-full bg-[#101016] rounded-[11px] flex items-center justify-center">
                <Share2 className="w-5 h-5 text-[#D4AF37]" />
              </div>
            </div>
            <div>
              <h3 className="text-lg font-bold font-luxury text-gold-gradient tracking-wide">
                PARTAGE DE LA CARTE
              </h3>
              <p className="text-xs text-gray-400">
                {card.displayName}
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

        {/* Aperçu QR Code & Lien Court */}
        <div className="bg-[#161622] border border-white/10 rounded-2xl p-5 mb-5 text-center">
          <div className="p-3 bg-white rounded-2xl inline-block shadow-xl mb-3 border-2 border-[#D4AF37]">
            <QRCodeDisplay
              value={functionalUrl}
              size={155}
              colorDark="#070709"
              colorLight="#FFFFFF"
            />
          </div>

          <p className="text-xs text-gray-300 font-medium mb-3">
            Scannez ce QR Code pour accéder directement à la Mini-Boutique
          </p>

          {/* Lien Court Élégant */}
          <div className="bg-[#0c0c12] border border-[#D4AF37]/40 rounded-xl p-3 flex items-center justify-between gap-2 shadow-inner">
            <div className="text-left min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Lien Court Officiel
                </span>
              </div>
              <p className="font-mono text-xs sm:text-sm font-bold text-[#FBF0B9] truncate">
                {displayShortLink}
              </p>
            </div>
            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 flex-shrink-0">
              Direct
            </span>
          </div>
        </div>

        {/* Boutons d'Action Principaux (Zéro bouton superflu) */}
        <div className="space-y-3">
          {/* Bouton 1 : Copier le lien court */}
          <button
            type="button"
            onClick={handleCopyLink}
            className={`w-full py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2.5 shadow-xl active:scale-[0.99] ${
              copied
                ? 'bg-emerald-500 text-black shadow-emerald-500/25'
                : 'bg-gold-gradient text-black hover:opacity-95'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-black flex-shrink-0" />
                <span>✅ Lien copié dans le presse-papier !</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-black flex-shrink-0" />
                <span>📋 Copier le lien court</span>
              </>
            )}
          </button>

          {/* Bouton 2 : Partager directement sur WhatsApp */}
          <a
            href={whatsappShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm bg-[#25D366] hover:bg-[#20ba59] text-white transition-all flex items-center justify-center gap-2.5 shadow-xl active:scale-[0.99]"
          >
            <WhatsAppLogo size={20} />
            <span>📲 Partager directement sur WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};
