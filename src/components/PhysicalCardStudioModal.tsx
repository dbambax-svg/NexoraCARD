import React, { useState, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { DigitalCard, PrintTheme, SocialPlatform } from '../types/index.ts';
import { generateCardSlug } from '../utils/formatters.ts';
import { QRCodeDisplay } from './QRCodeDisplay.tsx';
import { 
  RotateCw, 
  Download, 
  Printer, 
  X, 
  Sparkles, 
  Check, 
  Wifi, 
  ShieldCheck, 
  Layers,
  FileText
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

interface PhysicalCardStudioModalProps {
  card: DigitalCard;
  isOpen: boolean;
  onClose: () => void;
}

interface CardDesignDefinition {
  id: PrintTheme;
  name: string;
  subtitle: string;
  bgFront: string;
  bgBack: string;
  border: string;
  textColor: string;
  titleColor: string;
  subText: string;
  accentText: string;
  goldBorderColor: string;
  chipStyle: string;
  magneticStripe: string;
  swatch: string;
  textureType: 
    | 'obsidienne_or'
    | 'marbre_blanc'
    | 'carbone_luxe'
    | 'acier_brosse'
    | 'emeraude_or'
    | 'saphir_nuit'
    | 'rose_quartz'
    | 'cuir_noir'
    | 'ivoire_or'
    | 'or_champagne';
}

const LUXURY_DESIGNS: Record<string, CardDesignDefinition> = {
  obsidienne_or: {
    id: 'obsidienne_or',
    name: 'Obsidienne & Lignes Or',
    subtitle: 'Noir profond & lignes géométriques dorées',
    bgFront: 'radial-gradient(circle at 50% 20%, #15151c 0%, #07070a 70%, #020204 100%)',
    bgBack: 'radial-gradient(circle at 50% 50%, #121218 0%, #060608 100%)',
    border: 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50',
    textColor: 'text-white',
    titleColor: 'text-white',
    subText: 'text-gray-300',
    accentText: 'text-[#FBF0B9]',
    goldBorderColor: '#D4AF37',
    chipStyle: 'from-[#FBF0B9] via-[#D4AF37] to-[#AA7C11]',
    magneticStripe: 'bg-[#0e0e14] border-y border-[#D4AF37]/35',
    swatch: 'linear-gradient(135deg, #07070a 0%, #15151c 50%, #D4AF37 100%)',
    textureType: 'obsidienne_or',
  },
  marbre_blanc: {
    id: 'marbre_blanc',
    name: 'Marbre Blanc Impérial',
    subtitle: 'Ivoire blanc & veines de marbre subtiles',
    bgFront: 'linear-gradient(135deg, #FAF8F5 0%, #F4EFE6 50%, #EAE2D5 100%)',
    bgBack: 'linear-gradient(135deg, #F4EFE6 0%, #FAF8F5 100%)',
    border: 'border-[#C59B27] ring-1 ring-[#D4AF37]/50',
    textColor: 'text-[#121217]',
    titleColor: 'text-[#121217]',
    subText: 'text-[#3E3E4A]',
    accentText: 'text-[#8E6D14]',
    goldBorderColor: '#C59B27',
    chipStyle: 'from-[#D4AF37] via-[#FBF0B9] to-[#AA7C11]',
    magneticStripe: 'bg-[#2D2A24] border-y border-[#C59B27]/40',
    swatch: 'linear-gradient(135deg, #FAF8F5 0%, #EAE2D5 50%, #C59B27 100%)',
    textureType: 'marbre_blanc',
  },
  carbone_luxe: {
    id: 'carbone_luxe',
    name: 'Fibre de Carbone Luxe',
    subtitle: 'Texture tissée carbone 3D sombre',
    bgFront: 'radial-gradient(circle at 50% 30%, #1a1a24 0%, #0d0d12 80%, #050508 100%)',
    bgBack: 'linear-gradient(135deg, #121218 0%, #07070a 100%)',
    border: 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50',
    textColor: 'text-white',
    titleColor: 'text-white',
    subText: 'text-gray-300',
    accentText: 'text-[#FBF0B9]',
    goldBorderColor: '#D4AF37',
    chipStyle: 'from-[#FBF0B9] via-[#D4AF37] to-[#8C650A]',
    magneticStripe: 'bg-[#0a0a0e] border-y border-[#D4AF37]/35',
    swatch: 'linear-gradient(135deg, #111116 0%, #20202a 50%, #07070a 100%)',
    textureType: 'carbone_luxe',
  },
  acier_brosse: {
    id: 'acier_brosse',
    name: 'Acier Brossé Inoxydable',
    subtitle: 'Métal brossé horizontal & reflets satinés',
    bgFront: 'linear-gradient(125deg, #2E3238 0%, #444951 35%, #23262B 70%, #3B4048 100%)',
    bgBack: 'linear-gradient(125deg, #23262B 0%, #3B4048 50%, #1F2126 100%)',
    border: 'border-[#CBD5E1] ring-1 ring-[#94A3B8]/60',
    textColor: 'text-white',
    titleColor: 'text-white',
    subText: 'text-slate-200',
    accentText: 'text-[#F1F5F9]',
    goldBorderColor: '#CBD5E1',
    chipStyle: 'from-[#FFFFFF] via-[#CBD5E1] to-[#64748B]',
    magneticStripe: 'bg-[#181A1D] border-y border-white/25',
    swatch: 'linear-gradient(135deg, #3B4048 0%, #CBD5E1 50%, #23262B 100%)',
    textureType: 'acier_brosse',
  },
  emeraude_or: {
    id: 'emeraude_or',
    name: 'Velours Émeraude & Or',
    subtitle: 'Vert impérial profond & reflets velours radiaux',
    bgFront: 'radial-gradient(circle at 50% 35%, #0B4A3A 0%, #05261E 60%, #02140F 100%)',
    bgBack: 'radial-gradient(circle at 50% 50%, #0A4334 0%, #031A14 100%)',
    border: 'border-[#D4AF37] ring-1 ring-[#D4AF37]/60',
    textColor: 'text-white',
    titleColor: 'text-[#FBF0B9]',
    subText: 'text-emerald-100',
    accentText: 'text-[#FBF0B9]',
    goldBorderColor: '#D4AF37',
    chipStyle: 'from-[#FBF0B9] via-[#D4AF37] to-[#AA7C11]',
    magneticStripe: 'bg-[#031C15] border-y border-[#D4AF37]/35',
    swatch: 'linear-gradient(135deg, #02140F 0%, #0B4A3A 50%, #D4AF37 100%)',
    textureType: 'emeraude_or',
  },
  saphir_nuit: {
    id: 'saphir_nuit',
    name: 'Saphir Bleu Nuit',
    subtitle: 'Bleu roi très sombre & texture verre dépoli',
    bgFront: 'radial-gradient(circle at 50% 30%, #0E2756 0%, #071530 65%, #030A18 100%)',
    bgBack: 'radial-gradient(circle at 50% 50%, #0A1E42 0%, #030A18 100%)',
    border: 'border-[#38BDF8] ring-1 ring-[#38BDF8]/60',
    textColor: 'text-white',
    titleColor: 'text-white',
    subText: 'text-[#BAE6FD]',
    accentText: 'text-[#E0F2FE]',
    goldBorderColor: '#38BDF8',
    chipStyle: 'from-[#E0F2FE] via-[#38BDF8] to-[#0284C7]',
    magneticStripe: 'bg-[#040C1A] border-y border-[#38BDF8]/35',
    swatch: 'linear-gradient(135deg, #030A18 0%, #0E2756 50%, #38BDF8 100%)',
    textureType: 'saphir_nuit',
  },
  rose_quartz: {
    id: 'rose_quartz',
    name: 'Rose Quartz Poudré',
    subtitle: 'Dégradé rose très pâle & blanc nacré',
    bgFront: 'linear-gradient(135deg, #FAF2F4 0%, #F5E1E6 50%, #EBD0D7 100%)',
    bgBack: 'linear-gradient(135deg, #F5E1E6 0%, #FAF2F4 100%)',
    border: 'border-[#E8A598] ring-1 ring-[#C5857A]/50',
    textColor: 'text-[#2D1522]',
    titleColor: 'text-[#2D1522]',
    subText: 'text-[#8C4F5A]',
    accentText: 'text-[#B76E79]',
    goldBorderColor: '#E8A598',
    chipStyle: 'from-[#FDDCD5] via-[#E8A598] to-[#B76E79]',
    magneticStripe: 'bg-[#3D1D2B] border-y border-[#E8A598]/40',
    swatch: 'linear-gradient(135deg, #FAF2F4 0%, #F5E1E6 50%, #E8A598 100%)',
    textureType: 'rose_quartz',
  },
  cuir_noir: {
    id: 'cuir_noir',
    name: 'Cuir Noir Texturé',
    subtitle: 'Fond noir mat & léger grain texturé avec surpiqûres',
    bgFront: 'radial-gradient(circle at 50% 40%, #18181D 0%, #0E0E12 70%, #08080A 100%)',
    bgBack: 'linear-gradient(135deg, #141418 0%, #08080A 100%)',
    border: 'border-[#D4AF37]/80 ring-1 ring-white/10',
    textColor: 'text-white',
    titleColor: 'text-[#FAF8F5]',
    subText: 'text-gray-300',
    accentText: 'text-[#FBF0B9]',
    goldBorderColor: '#D4AF37',
    chipStyle: 'from-[#FBF0B9] via-[#D4AF37] to-[#AA7C11]',
    magneticStripe: 'bg-[#08080B] border-y border-[#D4AF37]/35',
    swatch: 'linear-gradient(135deg, #08080A 0%, #18181D 50%, #D4AF37 100%)',
    textureType: 'cuir_noir',
  },
  ivoire_or: {
    id: 'ivoire_or',
    name: 'Ivoire Pur & Bordures Or',
    subtitle: 'Fond crème mat avec cadre intérieur doré',
    bgFront: 'linear-gradient(135deg, #FAF8F5 0%, #F4EDE2 50%, #EAE0D0 100%)',
    bgBack: 'linear-gradient(135deg, #F4EDE2 0%, #FAF8F5 100%)',
    border: 'border-[#AA7C11] ring-1 ring-[#D4AF37]/50',
    textColor: 'text-[#121217]',
    titleColor: 'text-[#121217]',
    subText: 'text-[#4A4237]',
    accentText: 'text-[#7A5B0B]',
    goldBorderColor: '#AA7C11',
    chipStyle: 'from-[#D4AF37] via-[#FBF0B9] to-[#8C650A]',
    magneticStripe: 'bg-[#382E22] border-y border-[#AA7C11]/40',
    swatch: 'linear-gradient(135deg, #FAF8F5 0%, #EAE0D0 50%, #AA7C11 100%)',
    textureType: 'ivoire_or',
  },
  or_champagne: {
    id: 'or_champagne',
    name: 'Or Champagne Métallisé',
    subtitle: 'Dégradé or riche, métallique et lumineux',
    bgFront: 'linear-gradient(135deg, #DFB752 0%, #FDF4CD 25%, #D4AF37 55%, #AA7C11 80%, #ECC86A 100%)',
    bgBack: 'linear-gradient(135deg, #AA7C11 0%, #D4AF37 50%, #FDF4CD 100%)',
    border: 'border-[#7C5908] ring-1 ring-[#FDF4CD]/70',
    textColor: 'text-[#121008]',
    titleColor: 'text-[#121008]',
    subText: 'text-[#3E2F0A]',
    accentText: 'text-[#2D2207]',
    goldBorderColor: '#7C5908',
    chipStyle: 'from-[#FFFFFF] via-[#FDF4CD] to-[#D4AF37]',
    magneticStripe: 'bg-[#2D2106] border-y border-[#FDF4CD]/40',
    swatch: 'linear-gradient(135deg, #DFB752 0%, #FDF4CD 50%, #AA7C11 100%)',
    textureType: 'or_champagne',
  },
};

export const PhysicalCardStudioModal: React.FC<PhysicalCardStudioModalProps> = ({
  card,
  isOpen,
  onClose,
}) => {
  const initialThemeKey = (() => {
    const raw = (card as any)?.design || card?.bannerTheme || 'obsidienne_or';
    if (raw && LUXURY_DESIGNS[raw]) return raw;
    if (raw === 'or_obsidienne') return 'obsidienne_or';
    if (raw === 'emeraude_or') return 'emeraude_or';
    if (raw === 'marbre_noir') return 'obsidienne_or';
    if (raw === 'ivoire_prestige') return 'ivoire_or';
    if (raw === 'rose_quartz') return 'rose_quartz';
    return 'obsidienne_or';
  })();

  const [isFlipped, setIsFlipped] = useState(false);
  const [selectedThemeKey, setSelectedThemeKey] = useState<string>(initialThemeKey);
  const [isGeneratingDownload, setIsGeneratingDownload] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState('');
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  // Synchroniser le thème sélectionné à l'ouverture si défini
  React.useEffect(() => {
    if (card) {
      const raw = (card as any)?.design || card?.bannerTheme || 'obsidienne_or';
      if (raw && LUXURY_DESIGNS[raw]) {
        setSelectedThemeKey(raw);
      }
    }
  }, [card]);

  // Refs for pixel-perfect 2D planar export (Zero 3D distortion)
  const exportSheetRef = useRef<HTMLDivElement>(null);
  const exportFrontRef = useRef<HTMLDivElement>(null);
  const exportBackRef = useRef<HTMLDivElement>(null);

  // Safe fallback to prevent any runtime crash if card is partially defined
  const safeCard: DigitalCard = card || {
    id: 'card-default',
    ownerEmail: '',
    cardType: 'entreprise',
    displayName: 'Entreprise de Prestige',
    titleSlogan: 'Maison de Prestige',
    bio: '',
    whatsappNumber: '+225 05 76 04 63 63',
    logoUrl: '',
    bannerTheme: 'obsidienne_or',
    socialLinks: [],
    products: [],
    subscriptionTier: 'elite',
    category: 'Commerce & Prestige',
    createdAt: new Date().toISOString(),
    isMarketplaceListed: true,
    marketplaceVisible: true,
    stats: { views: 0, clicks: 0, qrScans: 0 },
  };

  const displayNameSafe = safeCard.displayName || 'Entreprise de Prestige';
  const shortSlug = generateCardSlug(displayNameSafe);
  // Clean short dynamic URL strictly matching format: https://nexoracard.vercel.app/?c=davidbamba2025
  const cleanShortUrl = `https://nexoracard.vercel.app/?c=${shortSlug}`;
  const showBlueTick = safeCard.subscriptionTier !== 'gratuit';

  // Pre-generate ultra high-definition QR code - MUST BE BEFORE ANY EARLY RETURN (Rules of Hooks)
  React.useEffect(() => {
    let active = true;
    QRCode.toDataURL(cleanShortUrl, {
      width: 500,
      margin: 1,
      color: {
        dark: '#070709',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (active) setQrCodeDataUrl(url);
      })
      .catch((err) => {
        console.error('Erreur génération QR Code HD:', err);
      });

    return () => {
      active = false;
    };
  }, [cleanShortUrl]);

  // Early return ONLY after all hooks have been declared
  if (!isOpen) return null;

  const activeCard = safeCard;
  const currentTheme = LUXURY_DESIGNS[selectedThemeKey] || LUXURY_DESIGNS.obsidienne_or || Object.values(LUXURY_DESIGNS)[0];

  const renderMiniSocialIcon = (platform: SocialPlatform) => {
    switch (platform) {
      case 'whatsapp':
        return <WhatsAppLogo size={15} />;
      case 'instagram':
        return <InstagramLogo size={15} />;
      case 'facebook':
        return <FacebookLogo size={15} />;
      case 'tiktok':
        return <TikTokLogo size={15} />;
      case 'youtube':
        return <YouTubeLogo size={15} />;
      default:
        return <GoldenWebGlobe size={15} />;
    }
  };

  // Render texture overlay according to theme
  const renderTextureOverlay = (theme: CardDesignDefinition) => {
    switch (theme.textureType) {
      case 'obsidienne_or':
        return (
          <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="goldLattice" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 0 40 L 40 0 M 0 0 L 40 40" stroke="#D4AF37" strokeWidth="0.8" strokeOpacity="0.45" />
                <circle cx="20" cy="20" r="1.2" fill="#FBF0B9" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#goldLattice)" />
            <path d="M0 60 C 120 30, 240 120, 430 40" stroke="#D4AF37" strokeWidth="1.2" fill="none" opacity="0.3" />
            <path d="M0 180 C 160 130, 300 240, 430 160" stroke="#D4AF37" strokeWidth="1.2" fill="none" opacity="0.3" />
          </svg>
        );

      case 'marbre_blanc':
        return (
          <svg className="absolute inset-0 w-full h-full opacity-35 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <path d="M-20 40 Q 80 120 180 60 T 380 90 T 450 30" stroke="#C59B27" strokeWidth="1.5" fill="none" opacity="0.4" />
            <path d="M30 -10 Q 140 80 220 180 T 360 220" stroke="#B8A99A" strokeWidth="1.8" fill="none" opacity="0.3" />
            <path d="M120 280 Q 240 180 320 240 T 450 160" stroke="#C59B27" strokeWidth="1.2" fill="none" opacity="0.35" />
            <path d="M0 220 Q 90 200 160 250" stroke="#A89B8B" strokeWidth="1" fill="none" opacity="0.25" />
          </svg>
        );

      case 'carbone_luxe':
        return (
          <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="carbonGrid" width="10" height="10" patternUnits="userSpaceOnUse">
                <rect width="5" height="5" fill="#242430" />
                <rect x="5" y="0" width="5" height="5" fill="#14141c" />
                <rect x="0" y="5" width="5" height="5" fill="#101017" />
                <rect x="5" y="5" width="5" height="5" fill="#282836" />
                <line x1="0" y1="0" x2="10" y2="10" stroke="#D4AF37" strokeWidth="0.3" strokeOpacity="0.15" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#carbonGrid)" />
          </svg>
        );

      case 'acier_brosse':
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Horizontal micro streaks */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                background: 'repeating-linear-gradient(0deg, transparent 0px, rgba(255,255,255,0.08) 1px, transparent 2px, rgba(0,0,0,0.15) 3px)'
              }}
            />
            {/* Specular diagonal sheen */}
            <div 
              className="absolute inset-0 opacity-30"
              style={{
                background: 'linear-gradient(115deg, rgba(255,255,255,0.3) 0%, transparent 40%, rgba(255,255,255,0.15) 60%, transparent 100%)'
              }}
            />
          </div>
        );

      case 'emeraude_or':
        return (
          <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="215" cy="130" r="90" stroke="#D4AF37" strokeWidth="1" fill="none" opacity="0.3" />
            <circle cx="215" cy="130" r="140" stroke="#D4AF37" strokeWidth="0.8" fill="none" opacity="0.2" />
            <circle cx="215" cy="130" r="190" stroke="#D4AF37" strokeWidth="0.6" fill="none" opacity="0.15" />
            <path d="M0 70 L 430 70" stroke="#D4AF37" strokeWidth="0.6" strokeDasharray="4 4" opacity="0.3" />
            <path d="M0 200 L 430 200" stroke="#D4AF37" strokeWidth="0.6" strokeDasharray="4 4" opacity="0.3" />
          </svg>
        );

      case 'saphir_nuit':
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <polygon points="50,0 120,80 80,180 0,130" stroke="#38BDF8" strokeWidth="0.8" fill="none" opacity="0.25" />
              <polygon points="350,20 430,90 390,200 300,160" stroke="#38BDF8" strokeWidth="0.8" fill="none" opacity="0.25" />
              <line x1="0" y1="0" x2="430" y2="260" stroke="#38BDF8" strokeWidth="0.5" strokeDasharray="3 6" opacity="0.2" />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-tr from-[#38BDF8]/10 via-transparent to-[#38BDF8]/5 pointer-events-none" />
          </div>
        );

      case 'rose_quartz':
        return (
          <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
            <path d="M-20 60 Q 100 20 220 90 T 450 70" stroke="#E8A598" strokeWidth="1.2" fill="none" opacity="0.4" />
            <path d="M20 220 Q 180 180 300 240 T 450 190" stroke="#C5857A" strokeWidth="1" fill="none" opacity="0.35" />
            <circle cx="90" cy="160" r="35" stroke="#E8A598" strokeWidth="0.8" fill="none" opacity="0.25" />
            <circle cx="340" cy="90" r="45" stroke="#E8A598" strokeWidth="0.8" fill="none" opacity="0.2" />
          </svg>
        );

      case 'cuir_noir':
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Pebble grain overlay */}
            <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
              <filter id="leatherNoise">
                <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#leatherNoise)" />
            </svg>
            {/* Saddle stitch perimeter line */}
            <div className="absolute inset-2 rounded-xl border border-dashed border-[#D4AF37]/50 pointer-events-none" />
          </div>
        );

      case 'ivoire_or':
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Elegant double inner gold frame */}
            <div className="absolute inset-3 rounded-xl border border-[#AA7C11]/50 pointer-events-none">
              <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-[#AA7C11]" />
              <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-[#AA7C11]" />
              <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-[#AA7C11]" />
              <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-[#AA7C11]" />
            </div>
            <div className="absolute inset-4 rounded-lg border border-[#AA7C11]/25 pointer-events-none" />
          </div>
        );

      case 'or_champagne':
        return (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Diagonal sunburst sheen */}
            <div 
              className="absolute inset-0 opacity-40"
              style={{
                background: 'linear-gradient(45deg, rgba(255,255,255,0.4) 0%, transparent 40%, rgba(255,255,255,0.5) 60%, transparent 100%)'
              }}
            />
            {/* Fine geometric diamond lattice */}
            <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="champagneLattice" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 12 0 L 24 12 L 12 24 L 0 12 Z" stroke="#7C5908" strokeWidth="0.6" fill="none" opacity="0.3" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#champagneLattice)" />
            </svg>
          </div>
        );

      default:
        return null;
    }
  };

  // Reusable Face Avant (Recto) Component
  const renderFrontCard = (isExport = false) => {
    return (
      <div
        style={{ background: currentTheme.bgFront }}
        className={`w-full h-full rounded-2xl p-5 sm:p-6 border-2 ${currentTheme.border} flex flex-col justify-between shadow-2xl overflow-hidden relative ${
          isExport ? '' : 'backface-hidden'
        }`}
      >
        {/* Motif / Texture CSS */}
        {renderTextureOverlay(currentTheme)}

        {/* Reflet de brillance métallique diagonale */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-transparent pointer-events-none" />

        {/* Ornements d'angle dorés */}
        <div
          className="absolute top-2.5 right-2.5 w-7 h-7 border-t-2 border-r-2 opacity-50 rounded-tr-lg pointer-events-none"
          style={{ borderColor: currentTheme.goldBorderColor }}
        />
        <div
          className="absolute bottom-2.5 left-2.5 w-7 h-7 border-b-2 border-l-2 opacity-50 rounded-bl-lg pointer-events-none"
          style={{ borderColor: currentTheme.goldBorderColor }}
        />

        {/* Haut de la carte : Puce Métallique ATM + Onde Contactless */}
        <div className="flex items-center justify-between relative z-10">
          <div className="flex items-center gap-3">
            {/* Puce Électronique ATM EMV Ultra-Réaliste */}
            <div className={`w-10 h-7 rounded-md bg-gradient-to-tr ${currentTheme.chipStyle} shadow-md border border-black/40 p-0.5 relative overflow-hidden flex items-center justify-center`}>
              <div className="w-full h-full border border-black/30 rounded-xs grid grid-cols-3 gap-0.5 p-0.5 opacity-85">
                <div className="border-r border-black/40"></div>
                <div className="border-r border-black/40"></div>
                <div></div>
              </div>
            </div>

            {/* Symbole Sans-Contact / NFC */}
            <div className="flex items-center text-xs opacity-75 rotate-90" style={{ color: currentTheme.goldBorderColor }}>
              <Wifi className="w-4 h-4" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 opacity-70">
            <ShieldCheck className="w-4 h-4" style={{ color: currentTheme.goldBorderColor }} />
            <span className="text-[10px] font-mono tracking-widest uppercase font-bold" style={{ color: currentTheme.goldBorderColor }}>
              NFC SMART PASS
            </span>
          </div>
        </div>

        {/* Centre de la carte : Logo Réel + Nom en Grand + Coche Bleue */}
        <div className="text-center my-auto relative z-10 px-2 py-1">
          {safeCard.logoUrl ? (
            <div 
              className="w-16 h-16 mx-auto mb-2 rounded-2xl overflow-hidden border-2 shadow-xl bg-black/50"
              style={{ borderColor: currentTheme.goldBorderColor }}
            >
              <img
                src={safeCard.logoUrl}
                alt={safeCard.displayName}
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            </div>
          ) : (
            <div 
              className="w-16 h-16 mx-auto mb-2 rounded-2xl border-2 flex items-center justify-center bg-black/50 shadow-lg"
              style={{ borderColor: currentTheme.goldBorderColor }}
            >
              <Sparkles className="w-8 h-8" style={{ color: currentTheme.goldBorderColor }} />
            </div>
          )}

          {/* Nom du Client ou de l'Entreprise en Grand avec Coche Bleue */}
          <div className="flex items-center justify-center gap-1.5 flex-wrap">
            <h4 className={`text-xl font-luxury font-bold tracking-wider ${currentTheme.titleColor}`}>
              {safeCard.displayName}
            </h4>
            {showBlueTick && (
              <VerifiedBlueTick size={20} className="drop-shadow-md flex-shrink-0" />
            )}
          </div>

          <p className={`text-xs mt-1 italic font-medium line-clamp-1 ${currentTheme.subText}`}>
            {safeCard.titleSlogan || 'Maison de Prestige'}
          </p>
        </div>

        {/* Bas du Recto : Catégorie + Réseaux Sociaux disponibles */}
        <div className="flex items-center justify-between pt-2 border-t border-white/15 relative z-10">
          <span className={`text-[10px] font-bold uppercase tracking-wider ${currentTheme.accentText}`}>
            {safeCard.category}
          </span>

          {/* Mini logos officiels vectoriels colorés */}
          <div className="flex items-center gap-1.5 bg-black/40 px-2 py-1 rounded-full border border-white/15">
            {safeCard.socialLinks && safeCard.socialLinks.length > 0 ? (
              safeCard.socialLinks.slice(0, 4).map((l) => (
                <span key={l.id} className="opacity-95">
                  {renderMiniSocialIcon(l.platform)}
                </span>
              ))
            ) : (
              <span className="text-[10px] text-gray-300 font-medium">Carte Interactive</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Reusable Face Arrière (Verso) Component
  const renderBackCard = (isExport = false) => {
    return (
      <div
        style={{ background: currentTheme.bgBack }}
        className={`w-full h-full rounded-2xl p-5 border-2 ${currentTheme.border} flex flex-col justify-between shadow-2xl overflow-hidden relative ${
          isExport ? '' : 'backface-hidden rotate-y-180'
        }`}
      >
        {/* Motif / Texture CSS */}
        {renderTextureOverlay(currentTheme)}

        {/* Bandeau Magnétique ATM supérieur */}
        <div className={`-mx-5 -mt-5 h-8 ${currentTheme.magneticStripe} flex items-center justify-between px-4`}>
          <span className="text-[9px] font-mono tracking-widest text-gray-400">
            DIGITAL PASS • CONTACTLESS NFC • AUTHENTIC
          </span>
          <span className="text-[9px] font-mono tracking-wider font-bold" style={{ color: currentTheme.goldBorderColor }}>
            #VIP-{(safeCard.id || 'NEXORA').substring(0, 6).toUpperCase()}
          </span>
        </div>

        {/* Contenu Central : GRAND QR CODE HAUTE DÉFINITION + LIEN COURT CENTRÉ */}
        <div className="flex items-center justify-center gap-5 my-auto px-2 relative z-10">
          {/* Bloc QR Code Haute Définition + URL COURTE CENTRÉE SOUS LE QR CODE */}
          <div className="flex flex-col items-center flex-shrink-0">
            <div 
              className="p-2.5 bg-white rounded-2xl shadow-[0_0_20px_rgba(212,175,55,0.3)] border-2 flex flex-col items-center"
              style={{ borderColor: currentTheme.goldBorderColor }}
            >
              {qrCodeDataUrl ? (
                <img
                  src={qrCodeDataUrl}
                  alt="QR Code HD"
                  className="w-[125px] h-[125px] object-contain rounded-xl"
                  crossOrigin="anonymous"
                />
              ) : (
                <QRCodeDisplay
                  value={cleanShortUrl}
                  size={125}
                  colorDark="#070709"
                  colorLight="#FFFFFF"
                />
              )}
            </div>

            {/* LIEN COURT DYNAMIQUE ET PROPRE CENTRÉ SOUS LE QR CODE (EX: nexoracard.vercel.app/?c=...) */}
            <div className="mt-2 text-center w-full max-w-[160px] overflow-hidden">
              <span 
                className="font-mono font-bold text-[8.5px] sm:text-[9px] text-[#FBF0B9] bg-black/95 px-2 py-0.5 rounded border border-[#D4AF37]/50 block text-center truncate tracking-tight shadow-md"
                title={`https://nexoracard.vercel.app/?c=${shortSlug}`}
              >
                nexoracard.vercel.app/?c={shortSlug}
              </span>
            </div>
          </div>

          {/* Instructions & Rappel élégant du Logo Propriétaire */}
          <div className="flex flex-col justify-center text-left flex-1 min-w-0">
            {safeCard.logoUrl && (
              <img
                src={safeCard.logoUrl}
                alt=""
                className="w-9 h-9 rounded-full object-cover border-2 mb-2 shadow"
                style={{ borderColor: currentTheme.goldBorderColor }}
                crossOrigin="anonymous"
              />
            )}
            <h5 className={`text-base font-luxury font-bold truncate ${currentTheme.titleColor}`}>
              {safeCard.displayName}
            </h5>
            <p className={`text-xs font-semibold leading-snug mt-1 ${currentTheme.subText}`}>
              Scannez pour accéder à ma Mini-Boutique
            </p>
            <p className="text-[10px] text-gray-300 mt-1 leading-relaxed">
              Accès instantané à mes collections, tarifs & messagerie WhatsApp.
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Commande WhatsApp Directe</span>
            </div>
          </div>
        </div>

        {/* Pied de Carte Verso : URL Directe & Nette */}
        <div className="pt-2 border-t border-white/15 flex items-center justify-between relative z-10">
          <span className="text-[10px] font-mono text-gray-300 truncate tracking-tight max-w-[280px]">
            {cleanShortUrl}
          </span>
          <span className={`text-[10px] font-mono font-bold tracking-widest ${currentTheme.accentText}`}>
            PRESTIGE EDITION
          </span>
        </div>
      </div>
    );
  };

  // Pixel-Perfect Ultra-HD Planche Capture (scale: 3, 300+ DPI print quality)
  const handleDownloadHDPlanche = async () => {
    try {
      setIsGeneratingDownload(true);

      if (!exportSheetRef.current) {
        throw new Error('Export sheet container introuvable');
      }

      // Capture exact 2D DOM elements via html2canvas with scale: 3
      const canvas = await html2canvas(exportSheetRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#07070A',
        logging: false,
        imageTimeout: 15000,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1024,
      });

      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const a = document.createElement('a');
      a.download = 'Carte-Nexora.png';
      a.href = dataUrl;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setDownloadSuccess('Planche Ultra-HD (PNG) téléchargée : Carte-Nexora.png');
      setTimeout(() => setDownloadSuccess(''), 4500);
    } catch (err) {
      console.error('Erreur export HD via html2canvas:', err);
    } finally {
      setIsGeneratingDownload(false);
    }
  };

  // Pixel-Perfect PDF Export (Calcul dynamique des dimensions pour centrage parfait et zéro coupure)
  const handleDownloadPDF = async () => {
    try {
      setIsGeneratingPDF(true);

      if (!exportSheetRef.current) {
        throw new Error('Export sheet container introuvable');
      }

      const canvas = await html2canvas(exportSheetRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#07070A',
        logging: false,
        imageTimeout: 15000,
        scrollX: 0,
        scrollY: 0,
        windowWidth: 1024,
      });

      const imgData = canvas.toDataURL('image/png', 1.0);
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // Calcul proportionnel strict : Recto et Verso 100% visibles et centrés sur la page
      const margin = 10;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;
      const ratio = Math.min(maxWidth / imgWidth, maxHeight / imgHeight);

      const finalWidth = imgWidth * ratio;
      const finalHeight = imgHeight * ratio;
      const x = (pageWidth - finalWidth) / 2;
      const y = (pageHeight - finalHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, finalWidth, finalHeight);
      pdf.save('Carte-Nexora.pdf');

      setDownloadSuccess('Planche PDF Haute Définition téléchargée : Carte-Nexora.pdf');
      setTimeout(() => setDownloadSuccess(''), 4500);
    } catch (err) {
      console.error('Erreur export PDF via jsPDF:', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* ========================================================
          MODALE PRINCIPALE À L'ÉCRAN
         ======================================================== */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md overflow-y-auto animate-fade-in no-print">
        <div className="bg-[#101015] border border-[#D4AF37]/50 rounded-3xl p-5 sm:p-8 max-w-3xl w-full shadow-2xl relative text-[#FAF8F5] my-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4 sm:mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 flex items-center justify-center border border-[#D4AF37]/50">
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold font-luxury text-gold-gradient">
                  Carte Élite (Finition Physique ATM)
                </h3>
                <p className="text-xs text-gray-300 font-medium">
                  Module Carte Élite • 10 finitions de luxe texturées & synchronisation d'exportation parfaite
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

          {downloadSuccess && (
            <div className="mb-4 p-3 rounded-2xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs flex items-center gap-2">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{downloadSuccess}</span>
            </div>
          )}

          {/* ========================================================
              1. 10 DESIGNS DE CARTES PREMIUM (MOTIFS ET TEXTURES CSS)
             ======================================================== */}
          <div className="mb-5">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>10 Designs de Luxe & Textures :</span>
              </label>
              <span className="text-[11px] font-semibold text-[#D4AF37]">
                {currentTheme.name}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {Object.keys(LUXURY_DESIGNS).map((key) => {
                const design = LUXURY_DESIGNS[key];
                const isSelected = selectedThemeKey === key;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedThemeKey(key)}
                    className={`p-2 rounded-xl border text-left text-xs transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#D4AF37] bg-[#D4AF37]/20 shadow-md ring-1 ring-[#D4AF37]/70 scale-[1.02]'
                        : 'border-white/10 bg-[#16161F] hover:bg-[#1E1E2B]'
                    }`}
                  >
                    <span className="font-bold text-white text-[10.5px] line-clamp-1">
                      {design.name}
                    </span>
                    <div className="flex items-center justify-between mt-2 pt-1 border-t border-white/5">
                      <span
                        className="w-4 h-4 rounded-full border border-white/40 inline-block shadow-inner"
                        style={{ background: design.swatch }}
                      />
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-[#D4AF37]" />
                      ) : (
                        <span className="text-[9px] text-gray-500">Choisir</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ========================================================
              ZONE 3D ATM CARD DISPLAY INTERACTIVE
             ======================================================== */}
          <div style={{ perspective: '1400px' }} className="flex justify-center py-2 sm:py-3">
            <div
              onClick={() => setIsFlipped(!isFlipped)}
              className={`relative w-full max-w-[430px] h-[260px] rounded-2xl cursor-pointer preserve-3d transition-transform duration-700 ease-in-out shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9),0_0_35px_rgba(212,175,55,0.25)] ${
                isFlipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Face Avant (Recto) */}
              {renderFrontCard(false)}

              {/* Face Arrière (Verso) */}
              {renderBackCard(false)}
            </div>
          </div>

          {/* Boutons d'Action sous la carte */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-4 sm:mt-5">
            <button
              onClick={() => setIsFlipped(!isFlipped)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1C1C26] hover:bg-[#252533] text-white border border-[#D4AF37]/40 transition-all flex items-center gap-2 shadow-sm active:scale-95"
            >
              <RotateCw className="w-4 h-4 text-[#D4AF37]" />
              <span>Retourner la Carte 3D</span>
            </button>

            {/* BOUTON TÉLÉCHARGER PDF CARTE BANCAIRE (85.6 x 53.98 mm) */}
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gold-gradient text-black hover:opacity-95 transition-all flex items-center gap-2 shadow-lg active:scale-95 disabled:opacity-50"
            >
              <FileText className="w-4 h-4 text-black" />
              <span>
                {isGeneratingPDF
                  ? 'Génération PDF ISO en cours...'
                  : '📄 Télécharger en PDF (Format Bancaire 85.6 × 53.98 mm)'}
              </span>
            </button>

            {/* BOUTON TÉLÉCHARGER IMAGE PLANCHE ULTRA-HD (PNG 300 DPI) */}
            <button
              onClick={handleDownloadHDPlanche}
              disabled={isGeneratingDownload}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#1C1C26] hover:bg-[#252533] text-white border border-[#D4AF37]/50 transition-all flex items-center gap-2 shadow-sm active:scale-95 disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-[#D4AF37]" />
              <span>
                {isGeneratingDownload
                  ? 'Génération Image Ultra-HD...'
                  : '📥 Image Planche Ultra-HD (PNG)'}
              </span>
            </button>

            {/* BOUTON IMPRIMER FONCTIONNEL DÉCLENCHANT WINDOW.PRINT() */}
            <button
              onClick={handlePrint}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/20 transition-all flex items-center gap-1.5 active:scale-95 shadow-md"
              title="Imprimer directement les deux faces au format standard carte bancaire"
            >
              <Printer className="w-4 h-4 text-[#D4AF37]" />
              <span>🖨️ Imprimer</span>
            </button>
          </div>

          {/* Notice de fabrication pour l'imprimeur physique */}
          <p className="text-[11px] text-gray-300 text-center mt-3 leading-relaxed">
            ✨ <strong>Format standard de fabrication :</strong> 85.6 × 53.98 mm (Standard bancaire ISO/IEC 7810 ID-1). Planche haute résolution prête pour l'imprimeur physique ou gravure PVC/vernis or.
          </p>
        </div>
      </div>

      {/* ========================================================
          2. EXPORT CONTAINER 2D PLANAIRE HORS ÉCRAN
          UTILISÉ PAR HTML2CANVAS POUR UNE SYNCHRONISATION PARFAITE
          (AUCUN PROBLÈME 3D, AUCUN DÉGRADÉ NOIR CORROMPU, CAPTURE EXACTE)
         ======================================================== */}
      <div 
        ref={exportSheetRef}
        style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0,
          width: '960px',
          padding: '30px',
          background: '#07070A',
          color: '#FFFFFF',
          zIndex: -50,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      >
        {/* En-tête de la planche exportée */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '24px', fontWeight: 'bold', color: '#D4AF37', margin: '0 0 6px 0', letterSpacing: '0.05em' }}>
            PLANCHE D'IMPRESSION HAUTE DÉFINITION — {safeCard.displayName.toUpperCase()}
          </h2>
          <p style={{ fontSize: '13px', color: '#A0A0B0', margin: 0, fontFamily: 'sans-serif' }}>
            Format Standard Bancaire ISO/IEC 7810 ID-1 (85.6 × 53.98 mm) • Résolution Export 300+ DPI
          </p>
        </div>

        {/* Disposition des deux faces côte à côte */}
        <div style={{ display: 'flex', gap: '30px', justifyContent: 'center', alignItems: 'center' }}>
          {/* Face Avant (Recto) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '11px', color: '#D4AF37', fontWeight: 'bold', marginBottom: '8px', textAlign: 'center', letterSpacing: '0.08em' }}>
              FACE AVANT (RECTO)
            </div>
            <div ref={exportFrontRef} style={{ width: '428px', height: '269.9px', position: 'relative' }}>
              {renderFrontCard(true)}
            </div>
          </div>

          {/* Face Arrière (Verso) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '11px', color: '#D4AF37', fontWeight: 'bold', marginBottom: '8px', textAlign: 'center', letterSpacing: '0.08em' }}>
              FACE ARRIÈRE (VERSO)
            </div>
            <div ref={exportBackRef} style={{ width: '428px', height: '269.9px', position: 'relative' }}>
              {renderBackCard(true)}
            </div>
          </div>
        </div>

        {/* Pied de planche */}
        <div style={{ marginTop: '30px', paddingTop: '15px', borderTop: '1px solid rgba(212,175,55,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#888899', fontFamily: 'monospace' }}>
          <span>Lien d'accès : {cleanShortUrl}</span>
          <span style={{ color: '#D4AF37', fontWeight: 'bold' }}>NEXORA CARD • PRESTIGE SMART PASS</span>
        </div>
      </div>

      {/* ========================================================
          3. CONTENEUR POUR L'IMPRESSION PHYSIQUE STRICTE
          VISIBLE UNIQUEMENT LORS DE WINDOW.PRINT() (@MEDIA PRINT)
         ======================================================== */}
      <div id="nexora-print-sheet" className="hidden print:flex">
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '20px', fontWeight: 'bold', margin: '0 0 4px 0', color: '#000' }}>
            Planche d'Impression Carte Physique — {safeCard.displayName}
          </h2>
          <p style={{ fontSize: '12px', color: '#444', margin: 0, fontFamily: 'sans-serif' }}>
            Format standard bancaire ISO/IEC 7810 ID-1 (85.6 × 53.98 mm)
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px', alignItems: 'center' }}>
          {/* Face Avant (Recto) Exact 85.6 x 53.98 mm */}
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              Face Avant (Recto)
            </span>
            <div className="print-card-exact" style={{ border: '1px dashed #999', padding: '1px' }}>
              {renderFrontCard(true)}
            </div>
          </div>

          {/* Face Arrière (Verso) Exact 85.6 x 53.98 mm */}
          <div style={{ textAlign: 'center' }}>
            <span style={{ fontSize: '10px', fontWeight: 'bold', color: '#666', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
              Face Arrière (Verso)
            </span>
            <div className="print-card-exact" style={{ border: '1px dashed #999', padding: '1px' }}>
              {renderBackCard(true)}
            </div>
          </div>
        </div>

        <div style={{ marginTop: '30px', textAlign: 'center', fontSize: '11px', color: '#666', fontFamily: 'sans-serif' }}>
          Lien de la carte : <strong>{cleanShortUrl}</strong> • Découpez suivant les lignes en pointillés.
        </div>
      </div>
    </>
  );
};
