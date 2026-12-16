export type SubscriptionTier = 'gratuit' | 'pro' | 'elite';

export type UserRole = 'admin' | 'client';

export type CardType = 'personnel' | 'entreprise';

export type SocialPlatform = 'tiktok' | 'instagram' | 'facebook' | 'whatsapp' | 'youtube' | 'autre';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
}

export interface Product {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  price: number; // In FCFA
  imageUrl: string;
  images?: string[]; // Carrousel d'images (max 3 pour Pro, max 5 pour Élite)
  category: string;
  inStock: boolean;
}

export interface DigitalCard {
  id: string;
  ownerEmail: string;
  cardType: CardType;
  displayName: string;
  titleSlogan: string;
  bio: string;
  whatsappNumber: string;
  logoUrl: string;
  bannerTheme: string;
  design?: string; // Design physique / Carte Élite fallback
  socialLinks: SocialLink[];
  products: Product[];
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt: string;
  subscriptionEndDate?: string; // Date de fin d'abonnement (calculée à 30 jours après activation)
  isMarketplaceListed: boolean;
  marketplaceVisible?: boolean;
  hasVerifiedBlueTick?: boolean;
  category: string;
  stats: {
    views: number;
    clicks: number;
    qrScans: number;
  };
  createdAt: string;
}

export interface UserAccount {
  name: string;
  email: string;
  password?: string;
  createdAt: string;
  subscriptionTier?: SubscriptionTier;
  subscriptionEndDate?: string;
}

export type MobileMoneyOperator = 'Wave' | 'MTN MoMo';

export type PaymentProcessStatus = 
  | 'Paiement déjà effectué (J\'envoie la capture)' 
  | 'Je souhaite payer avec l\'aide de l\'administrateur';

export type TicketStatus = 'en_attente' | 'approuve' | 'refuse';

export interface SubscriptionTicket {
  id: string; // e.g. #NX-204
  userEmail: string;
  businessName: string;
  clientWhatsApp: string;
  plan: 'pro' | 'elite';
  amountFcfa: number;
  mobileMoneyOperator: MobileMoneyOperator;
  payerPhone: string;
  paymentStatus: PaymentProcessStatus;
  status: TicketStatus;
  createdAt: string;
  approvedAt?: string;
  month: number; // 1-12
  year: number;
}

export type PrintTheme = 
  | 'obsidienne_or'
  | 'marbre_blanc'
  | 'carbone_luxe'
  | 'acier_brosse'
  | 'emeraude_or'
  | 'saphir_nuit'
  | 'rose_quartz'
  | 'cuir_noir'
  | 'ivoire_or'
  | 'or_champagne'
  // Backward compatibility keys
  | 'marbre_noir'
  | 'or_obsidienne'
  | 'ivoire_prestige';

export type PageBgTheme = 'sombre' | 'ivoire' | 'rose';

export interface GoogleDriveConfig {
  webhookUrl: string;
  folderName: string;
  isEnabled: boolean;
  lastTestedAt?: string;
}
