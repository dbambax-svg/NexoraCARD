import type { SubscriptionTicket, Product, DigitalCard } from '../types/index.ts';

/**
 * Format a number into FCFA currency format in French style
 * e.g., 5000 -> "5 000 FCFA"
 */
export function formatFCFA(amount: number): string {
  if (isNaN(amount)) return '0 FCFA';
  const rounded = Math.round(amount);
  const formatted = rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatted} FCFA`;
}

/**
 * Clean phone number for WhatsApp wa.me links
 * e.g. "+225 05 76 04 63 63" -> "2250576046363"
 */
export function cleanPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('00')) {
    return digits.substring(2);
  }
  if (!digits.startsWith('225') && digits.length === 10) {
    return `225${digits}`;
  }
  return digits;
}

/**
 * Generate a unique ticket ID like "#NX-204"
 */
export function generateTicketId(seedNumber?: number): string {
  const num = seedNumber !== undefined ? seedNumber : Math.floor(100 + Math.random() * 900);
  return `#NX-${num}`;
}

/**
 * Build WhatsApp order message for a product
 */
export function generateWhatsAppOrderUrl(
  whatsappPhone: string,
  product: Product,
  businessName: string
): string {
  const cleanPhone = cleanPhoneForWhatsApp(whatsappPhone || '2250576046363');
  const message = [
    `Bonjour *${businessName}*,`,
    ``,
    `🛍️ *COMMANDE DEPUIS VOTRE MINI-BOUTIQUE NEXORA*`,
    `──────────────────────`,
    `📦 *Produit :* ${product.title}`,
    `💰 *Prix :* ${formatFCFA(product.price)}`,
    `📝 *Détails :* ${product.shortDescription}`,
    `──────────────────────`,
    `Je souhaite commander cet article. Pouvez-vous me confirmer la disponibilité et les modalités de livraison ? Merci !`,
  ].join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Build WhatsApp ticket message sent to Admin (+2250576046363)
 */
export function generateWhatsAppTicketUrl(ticket: SubscriptionTicket): string {
  const adminPhone = '2250576046363';
  const planName = ticket.plan === 'elite' ? 'Élite VIP & Marketplace' : 'Pro Boutique';

  const message = [
    `👑 *FICHE D'ABONNEMENT NEXORA CARD* 👑`,
    `──────────────────────`,
    `🔖 *Ticket N° :* ${ticket.id}`,
    `👤 *Nom / Entreprise :* ${ticket.businessName}`,
    `📧 *Compte Gmail :* ${ticket.userEmail}`,
    `📱 *WhatsApp Client :* ${ticket.clientWhatsApp}`,
    `💎 *Forfait choisi :* ${planName}`,
    `💰 *Montant :* ${formatFCFA(ticket.amountFcfa)} / mois`,
    `💳 *Réseau Mobile Money :* ${ticket.mobileMoneyOperator}`,
    `📞 *Numéro payeur :* ${ticket.payerPhone}`,
    `🧾 *Statut :* ${ticket.paymentStatus}`,
    `──────────────────────`,
    `Bonjour Admin Nexora, voici ma demande d'abonnement complétée. Merci de valider mon accès !`,
  ].join('\n');

  return `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Build automated WhatsApp replies from Admin to Client in 1 click
 */
export function generateWhatsAppAdminReplyUrl(
  type: 'confirmation' | 'preuve' | 'rappel',
  ticket: SubscriptionTicket
): string {
  const clientPhone = cleanPhoneForWhatsApp(ticket.clientWhatsApp);
  const planName = ticket.plan === 'elite' ? 'Élite VIP & Marketplace' : 'Pro Boutique';

  let message = '';

  if (type === 'confirmation') {
    message = [
      `👑 *NEXORA CARD — VALIDATION D'ACCÈS* 👑`,
      `Bonjour *${ticket.businessName}*,`,
      ``,
      `Excellente nouvelle ! Votre abonnement *${planName}* a été validé avec succès par l'équipe administrative Nexora.`,
      ``,
      `🔖 *Ticket :* ${ticket.id}`,
      `⏳ *Durée de validité :* 30 jours`,
      `✨ Vos fonctionnalités (catalogue produits, commandes WhatsApp et présence prioritaire) sont désormais pleinement actives.`,
      ``,
      `Merci pour votre confiance et plein succès pour vos ventes de prestige !`,
      `L'équipe Nexora Card.`
    ].join('\n');
  } else if (type === 'preuve') {
    message = [
      `👑 *NEXORA CARD — DEMANDE DE CONFIRMATION DE PAIEMENT* 👑`,
      `Bonjour *${ticket.businessName}*,`,
      ``,
      `Nous avons bien reçu votre ticket d'abonnement *${ticket.id}* pour l'offre *${planName}* (${formatFCFA(ticket.amountFcfa)}).`,
      ``,
      `Afin de finaliser l'activation immédiate de votre carte, merci de nous envoyer en réponse la capture d'écran de votre dépôt Mobile Money effectué au :`,
      `📞 *+225 05 76 04 63 63* (${ticket.mobileMoneyOperator}).`,
      ``,
      `Dès réception de la capture, votre espace sera activé sous 5 minutes !`,
      `Cordialement, Direction Nexora.`
    ].join('\n');
  } else {
    message = [
      `👑 *NEXORA CARD — RAPPEL DE RENOUVELLEMENT MENSUEL* 👑`,
      `Bonjour *${ticket.businessName}*,`,
      ``,
      `Votre abonnement mensuel *${planName}* arrive bientôt à échéance pour votre carte digitale Nexora.`,
      ``,
      `Pour maintenir vos produits visibles et vos commandes WhatsApp actives sans interruption, vous pouvez renouveler votre forfait de *${formatFCFA(ticket.amountFcfa)}* par dépôt Mobile Money au *+225 05 76 04 63 63*.`,
      ``,
      `Besoin d'aide ? Nous sommes à votre entière disposition.`,
      `L'équipe Nexora Card.`
    ].join('\n');
  }

  return `https://wa.me/${clientPhone}?text=${encodeURIComponent(message)}`;
}

/**
 * Calculate total approved revenue for a given month & year
 */
export function calculateMonthlyApprovedRevenue(
  tickets: SubscriptionTicket[],
  month: number,
  year: number
): { totalFcfa: number; approvedCount: number; pendingCount: number } {
  let totalFcfa = 0;
  let approvedCount = 0;
  let pendingCount = 0;

  for (const t of tickets) {
    if (t.status === 'en_attente') {
      pendingCount++;
    }
    if (t.status === 'approuve') {
      const matchMonth = t.month === month;
      const matchYear = t.year === year;
      if (matchMonth && matchYear) {
        totalFcfa += t.amountFcfa;
        approvedCount++;
      }
    }
  }

  return { totalFcfa, approvedCount, pendingCount };
}

/**
 * Filter public marketplace cards
 */
export function filterMarketplaceCards(
  cards: DigitalCard[],
  query: string,
  category: string
): DigitalCard[] {
  if (!cards || !Array.isArray(cards)) return [];
  const q = query.trim().toLowerCase();
  return cards.filter((card) => {
    // 1. Condition stricte 1 : Le niveau de l'utilisateur doit être Élite VIP
    const tier = (card.subscriptionTier || '').toLowerCase();
    const isElite = 
      tier === 'elite' || 
      tier === 'élite' ||
      tier === 'élite vip' || 
      tier.includes('elite') || 
      tier.includes('élite');

    if (!isElite) {
      return false;
    }

    // 2. Condition stricte 2 : La boutique doit être visible sur la marketplace
    const isVisible = card.marketplaceVisible !== undefined ? card.marketplaceVisible : (card.isMarketplaceListed === true);
    if (!isVisible) {
      return false;
    }

    const matchesCategory =
      category === 'Tous' ||
      Boolean(card.category && card.category.toLowerCase() === category.toLowerCase());

    if (!matchesCategory) return false;

    if (!q) return true;

    const inName = card.displayName?.toLowerCase().includes(q) ?? false;
    const inSlogan = card.titleSlogan?.toLowerCase().includes(q) ?? false;
    const inProducts = card.products?.some(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.shortDescription?.toLowerCase().includes(q)
    ) ?? false;

    return inName || inSlogan || inProducts;
  });
}

/**
 * Create a clean short slug from a card or business name
 * e.g. "Maison Élysée Joaillerie" -> "elysee-joaillerie"
 */
export function generateCardSlug(name: string): string {
  if (!name) return 'carte';
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return clean || 'carte';
}

/**
 * Convert any Google Drive sharing link or web image URL to an optimized direct viewable URL.
 * Detects patterns like:
 * - https://drive.google.com/file/d/FILE_ID/view?usp=sharing
 * - https://drive.google.com/open?id=FILE_ID
 * - https://drive.google.com/uc?id=FILE_ID
 * and returns Google's high-speed direct content URL:
 * https://lh3.googleusercontent.com/d/FILE_ID
 */
export function convertGoogleDriveImageUrl(url: string): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const driveMatch = trimmed.match(/(?:file\/d\/|open\?id=|uc\?id=|uc\?export=view&id=)([a-zA-Z0-9_-]{20,})/);
  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return `https://lh3.googleusercontent.com/d/${fileId}`;
  }
  return trimmed;
}

// Re-export utility functions for theme luminance detection & contrast switching (#111 vs #FFF)
export {
  detectThemeLuminance,
  isLightBannerTheme,
  getContrastTextColor,
  calculateHexLuminance,
  calculateRgbLuminance,
} from './themeLuminance.ts';
export type { ThemeLuminanceResult, ContrastTextColor } from './themeLuminance.ts';
