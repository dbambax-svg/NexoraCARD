/**
 * ============================================================================
 * UTILITAIRE DE DÉTECTION DE LUMINOSITÉ ET GESTION DU CONTRASTE (#111 vs #FFF)
 * ============================================================================
 * Analyse le fond sélectionné (bannerTheme) :
 * - Calcule la luminance relative standard (W3C sRGB)
 * - Identifie les thèmes de luxe clairs (Marbre Blanc, Blanc Pur, Ivoire & Or, etc.)
 * - Bascule automatiquement les couleurs de texte et des éléments de la boutique
 *   entre #111 (pour fonds clairs) et #FFF (pour fonds sombres) pour une lisibilité parfaite.
 */

export type ContrastTextColor = '#111' | '#FFF';

export interface ThemeLuminanceResult {
  themeKey: string;
  isLight: boolean;
  luminance: number; // 0.0 (noir absolu) à 1.0 (blanc pur)
  
  // Bascule stricte exigée : '#111' ou '#FFF'
  textColor: ContrastTextColor;
  contrastColor: ContrastTextColor;
  
  // Codes hexadécimaux
  primaryTextHex: '#111111' | '#FFFFFF';
  secondaryTextHex: '#2B2B36' | '#E5E7EB';
  mutedTextHex: '#555555' | '#9CA3AF';

  // Classes Tailwind pour l'intégration directe dans le DOM
  textClass: string;
  textPrimaryClass: string;
  textSecondaryClass: string;
  textMutedClass: string;

  // Éléments de la boutique (Catalogue & Fiches Produits)
  boutique: {
    containerClass: string;
    headerTitleClass: string;
    headerSubtitleClass: string;
    headerBorderClass: string;
    emptyTextClass: string;
    emptyBoxClass: string;
    productCardClass: string;
    productTitleClass: string;
    productDescClass: string;
    productPriceClass: string;
    productDividerClass: string;
    productBadgeClass: string;
    orderButtonClass: string;
    modalBgClass: string;
    modalTitleClass: string;
    modalTextClass: string;
  };

  // Section Identité & Logo
  identity: {
    panelClass: string;
    titleClass: string;
    sloganClass: string;
    bioClass: string;
    categoryBadgeClass: string;
  };

  // Coordonnées & Réseaux Sociaux
  social: {
    containerClass: string;
    titleClass: string;
    cardClass: string;
    labelClass: string;
    sublabelClass: string;
    linkIconClass: string;
  };
}

/**
 * Registre des couleurs de référence représentatives pour chaque thème
 */
export const THEME_BASE_COLORS: Record<string, { hex: string; isLight: boolean }> = {
  // Thèmes Clairs (Luminance élevée -> Texte et éléments en #111)
  marbre_blanc: { hex: '#F4EFE6', isLight: true },
  blanc_pur: { hex: '#FFFFFF', isLight: true },
  ivoire_or: { hex: '#FAF7F0', isLight: true },
  ivoire_prestige: { hex: '#F5F2EB', isLight: true },
  platine_glace: { hex: '#F0F4F8', isLight: true },
  vert_menthe: { hex: '#E8F5E9', isLight: true },

  // Thèmes Sombres (Luminance faible -> Texte et éléments en #FFF)
  noir_sombre: { hex: '#0A0A0D', isLight: false },
  bleu_nuit: { hex: '#060D1A', isLight: false },
  gris_classique: { hex: '#101216', isLight: false },
  or_obsidienne: { hex: '#070709', isLight: false },
  obsidienne_or: { hex: '#070709', isLight: false },
  carbone_luxe: { hex: '#08080A', isLight: false },
  acier_brosse: { hex: '#111317', isLight: false },
  emeraude_or: { hex: '#03140D', isLight: false },
  saphir_nuit: { hex: '#050C1B', isLight: false },
  rose_quartz: { hex: '#1E1118', isLight: false },
  cuir_noir: { hex: '#09090C', isLight: false },
  or_champagne: { hex: '#19150B', isLight: false },
  marbre_noir: { hex: '#09090C', isLight: false },
  rubis_royal: { hex: '#160608', isLight: false },
  rouge_rubis: { hex: '#160608', isLight: false },
  onyx_or: { hex: '#040406', isLight: false },
  bronze_antique: { hex: '#0F0C0A', isLight: false },
  améthyste: { hex: '#120A1E', isLight: false },
};

/**
 * Calcule la luminance relative standard (W3C sRGB) à partir des composantes R, G, B
 * Retourne une valeur entre 0.0 (noir absolu) et 1.0 (blanc pur).
 */
export function calculateRgbLuminance(r: number, g: number, b: number): number {
  const rs = Math.max(0, Math.min(255, r)) / 255;
  const gs = Math.max(0, Math.min(255, g)) / 255;
  const bs = Math.max(0, Math.min(255, b)) / 255;

  const rLin = rs <= 0.03928 ? rs / 12.92 : Math.pow((rs + 0.055) / 1.055, 2.4);
  const gLin = gs <= 0.03928 ? gs / 12.92 : Math.pow((gs + 0.055) / 1.055, 2.4);
  const bLin = bs <= 0.03928 ? bs / 12.92 : Math.pow((bs + 0.055) / 1.055, 2.4);

  return 0.2126 * rLin + 0.7152 * gLin + 0.0722 * bLin;
}

/**
 * Convertit une couleur Hex (#RGB ou #RRGGBB) en luminance W3C
 */
export function calculateHexLuminance(hexColor: string): number {
  if (!hexColor || typeof hexColor !== 'string') return 0;

  const clean = hexColor.trim().replace(/^#/, '');

  let r = 0;
  let g = 0;
  let b = 0;

  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length >= 6) {
    r = parseInt(clean.substring(0, 2), 16);
    g = parseInt(clean.substring(2, 4), 16);
    b = parseInt(clean.substring(4, 6), 16);
  } else {
    return 0;
  }

  if (isNaN(r) || isNaN(g) || isNaN(b)) return 0;
  return calculateRgbLuminance(r, g, b);
}

/**
 * Extrait les couleurs d'une chaîne CSS (HEX, RGB ou dégradé) et calcule la luminance moyenne
 */
export function extractCssStringLuminance(cssString: string): number | null {
  if (!cssString || typeof cssString !== 'string') return null;

  // 1. Recherche de codes hexadécimaux (#FFFFFF, #121217, etc.)
  const hexMatches = cssString.match(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g);
  if (hexMatches && hexMatches.length > 0) {
    const sum = hexMatches.reduce((acc, h) => acc + calculateHexLuminance(h), 0);
    return sum / hexMatches.length;
  }

  // 2. Recherche de motifs rgb(r, g, b) ou rgba(r, g, b, a)
  const rgbMatches = cssString.match(/rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatches) {
    const r = parseInt(rgbMatches[1], 10);
    const g = parseInt(rgbMatches[2], 10);
    const b = parseInt(rgbMatches[3], 10);
    return calculateRgbLuminance(r, g, b);
  }

  return null;
}

/**
 * Détermine si un thème ou une chaîne de couleur correspond à un fond clair
 */
export function isLightBannerTheme(bannerTheme?: string | null): boolean {
  if (!bannerTheme) return false;

  const clean = bannerTheme.toLowerCase().trim();

  // 1. Correspondance directe dans le registre des thèmes officiels
  if (THEME_BASE_COLORS[clean]) {
    return THEME_BASE_COLORS[clean].isLight;
  }

  // 2. Vérification par mots-clés typiques de thèmes clairs
  const lightKeywords = [
    'blanc',
    'white',
    'ivoire',
    'ivory',
    'platine',
    'platinum',
    'clair',
    'light',
    'creme',
    'cream',
    'neige',
    'snow',
  ];

  if (lightKeywords.some((kw) => clean.includes(kw))) {
    // Sauf si c'est explicitement le marbre noir
    if (clean.includes('marbre_noir') || clean.includes('noir')) {
      return false;
    }
    return true;
  }

  // 3. Calcul par luminance mathématique si c'est un code couleur ou un dégradé
  const extractedLuminance = extractCssStringLuminance(bannerTheme);
  if (extractedLuminance !== null) {
    return extractedLuminance >= 0.45;
  }

  return false;
}

/**
 * Fonction utilitaire principale :
 * Détecte la luminosité du fond sélectionné (bannerTheme)
 * et bascule automatiquement les couleurs et classes entre #111 et #FFF.
 */
export function detectThemeLuminance(bannerTheme?: string | null): ThemeLuminanceResult {
  const key = (bannerTheme || 'or_obsidienne').toLowerCase().trim();
  const isLight = isLightBannerTheme(key);

  // Luminance calculée ou déduite
  let luminance = 0.05;
  if (THEME_BASE_COLORS[key]) {
    luminance = calculateHexLuminance(THEME_BASE_COLORS[key].hex);
  } else {
    const extracted = extractCssStringLuminance(bannerTheme || '');
    luminance = extracted !== null ? extracted : (isLight ? 0.85 : 0.05);
  }

  // BASCULE STRICTE DU TEXTE ENTRE #111 ET #FFF
  const textColor: ContrastTextColor = isLight ? '#111' : '#FFF';
  const contrastColor = textColor;

  const primaryTextHex = isLight ? '#111111' : '#FFFFFF';
  const secondaryTextHex = isLight ? '#2B2B36' : '#E5E7EB';
  const mutedTextHex = isLight ? '#555555' : '#9CA3AF';

  const textClass = isLight ? 'text-[#111]' : 'text-[#FFF]';
  const textPrimaryClass = isLight ? 'text-[#111111]' : 'text-white';
  const textSecondaryClass = isLight ? 'text-[#2B2B36]' : 'text-gray-200';
  const textMutedClass = isLight ? 'text-[#555555]' : 'text-gray-400';

  return {
    themeKey: key,
    isLight,
    luminance,
    textColor,
    contrastColor,
    primaryTextHex,
    secondaryTextHex,
    mutedTextHex,
    textClass,
    textPrimaryClass,
    textSecondaryClass,
    textMutedClass,

    // Styles complets de la Mini-Boutique
    boutique: {
      containerClass: isLight
        ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
        : 'bg-[#101016]/80 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]',
      headerTitleClass: isLight ? 'text-[#111]' : 'text-white',
      headerSubtitleClass: isLight ? 'text-[#555]' : 'text-gray-400',
      headerBorderClass: isLight ? 'border-black/10' : 'border-white/10',
      emptyTextClass: isLight ? 'text-[#444]' : 'text-gray-300',
      emptyBoxClass: isLight ? 'bg-black/5 border-black/10' : 'bg-black/20 border-white/5',
      productCardClass: isLight
        ? 'bg-white/95 border-black/10 text-[#111] shadow-sm hover:border-[#D4AF37] hover:shadow-md'
        : 'bg-[#14141d] border-white/10 text-white hover:border-[#D4AF37]/50',
      productTitleClass: isLight ? 'text-[#111] font-bold' : 'text-white font-bold',
      productDescClass: isLight ? 'text-[#444]' : 'text-gray-400',
      productPriceClass: isLight ? 'text-[#7C5A0A] font-black' : 'text-gold-gradient font-black',
      productDividerClass: isLight ? 'border-black/10' : 'border-white/10',
      productBadgeClass: isLight
        ? 'bg-black/85 text-[#FBF0B9] border-black/20'
        : 'bg-black/80 text-[#FBF0B9] border-[#D4AF37]/40',
      orderButtonClass: 'bg-[#25D366] hover:bg-[#20ba59] text-white',
      modalBgClass: 'bg-[#121218] border-[#D4AF37]/50 text-[#FAF8F5]',
      modalTitleClass: 'text-white font-bold',
      modalTextClass: 'text-gray-200',
    },

    // Styles complets de la Section Identité
    identity: {
      panelClass: isLight
        ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
        : 'bg-[#101016]/85 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]',
      titleClass: isLight ? 'text-[#111]' : 'text-white',
      sloganClass: isLight ? 'text-[#2B2B36]' : 'text-gray-200',
      bioClass: isLight ? 'text-[#374151]' : 'text-gray-300',
      categoryBadgeClass: isLight
        ? 'bg-[#C59B27]/15 text-[#7C5A0A] border-[#C59B27]/40 font-bold'
        : 'bg-[#D4AF37]/20 text-[#D4AF37] border-[#D4AF37]/50 font-bold',
    },

    // Styles complets des Coordonnées & Réseaux Sociaux
    social: {
      containerClass: isLight
        ? 'bg-white/85 border-black/10 shadow-[0_12px_32px_rgba(0,0,0,0.06)]'
        : 'bg-[#101016]/80 border-white/10 shadow-[0_12px_32px_rgba(0,0,0,0.4)]',
      titleClass: isLight ? 'text-[#7C5A0A]' : 'text-[#D4AF37]/80',
      cardClass: isLight
        ? 'bg-[#FAF8F5] hover:bg-[#F2ECE1] border-black/10 text-[#111] font-bold shadow-sm'
        : 'bg-[#14141d]/90 hover:bg-[#1e1e2c] border-white/10 text-white font-bold shadow-sm',
      labelClass: isLight ? 'text-[#111]' : 'text-white',
      sublabelClass: isLight ? 'text-[#555]' : 'text-gray-400',
      linkIconClass: isLight ? 'text-[#777] group-hover:text-[#D4AF37]' : 'text-gray-400 group-hover:text-[#D4AF37]',
    },
  };
}

/**
 * Raccourci direct pour obtenir la couleur de contraste (#111 ou #FFF)
 */
export function getContrastTextColor(bannerTheme?: string | null): ContrastTextColor {
  return isLightBannerTheme(bannerTheme) ? '#111' : '#FFF';
}
