import { DigitalCard, SubscriptionTicket, GoogleDriveConfig, UserAccount } from '../types/index.ts';
import { db, USERS_COLLECTION, TICKETS_COLLECTION } from './firebase.ts';
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { generateCardSlug } from './formatters.ts';

const CARDS_STORAGE_KEY = 'nexora_digital_cards';
const TICKETS_STORAGE_KEY = 'nexora_subscription_tickets';
const DRIVE_CONFIG_KEY = 'nexora_google_drive_config';
const CURRENT_USER_KEY = 'nexora_current_user_email';

export const ADMIN_EMAIL = 'nexoratechx@gmail.com';
export const ADMIN_PASSWORD = 'Loes 2026#';
export const OFFICIAL_PAYMENT_PHONE = '+225 05 76 04 63 63';
export const OFFICIAL_CLEAN_PHONE = '2250576046363';

// Initial realistic luxury demo cards (Exactement 3 comptes vitrines parfaits 100% conformes)
const INITIAL_DEMO_CARDS: DigitalCard[] = [
  // 1. "Maison de l'Or" (Élite VIP 👑) - Haute Joaillerie (25 000 à 45 000 FCFA) - 3 produits (Montre, Collier, Bague), 4 images/produit
  {
    id: 'card-maison-de-lor',
    ownerEmail: 'contact@maisondelor.ci',
    cardType: 'entreprise',
    displayName: "Maison de l'Or",
    titleSlogan: "Haute Joaillerie & Horlogerie Précieuse",
    bio: "Créations joaillières d'exception et garde-temps de prestige façonnés en or 18 carats et pierres précieuses certifiées à Abidjan.",
    whatsappNumber: '+225 07 48 20 20 20',
    logoUrl: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80',
    bannerTheme: 'or_obsidienne',
    socialLinks: [
      { id: 'mdo1', platform: 'instagram', label: 'Instagram @maisondelor', url: 'https://instagram.com' },
      { id: 'mdo2', platform: 'tiktok', label: 'Atelier & Coulisses', url: 'https://tiktok.com' },
      { id: 'mdo3', platform: 'whatsapp', label: 'Conciergerie VIP Or', url: 'https://wa.me/2250748202020' },
    ],
    products: [
      {
        id: 'prod-mdo1',
        title: 'Montre Chronographe Or 18K & Saphir',
        shortDescription: 'Boîtier forgé en or jaune 18 carats et verre saphir inrayable.',
        fullDescription: 'Pièce maîtresse d\'horlogerie de prestige. Mouvement chronographe suisse de précision, lunette or ciselée à la main et bracelet en cuir noir d\'alligator sélectionné.',
        price: 45000,
        imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Bijoux & Joaillerie',
        inStock: true,
      },
      {
        id: 'prod-mdo2',
        title: 'Collier Pendentif Émeraude & Or Pur',
        shortDescription: 'Émeraude naturelle taille poire sertie sur or jaune 18 carats.',
        fullDescription: 'Élégance impériale intemporelle. Chaîne en maille forçat diamantée en or 750/1000 et gemme naturelle sélectionnée pour sa pureté remarquable.',
        price: 35000,
        imageUrl: 'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1611591475152-47352331b269?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Bijoux & Joaillerie',
        inStock: true,
      },
      {
        id: 'prod-mdo3',
        title: 'Bague Solitaire Éternité Diamant & Or',
        shortDescription: 'Solitaire diamant éclatant monté sur anneau en or jaune brossé.',
        fullDescription: 'Symbole d\'amour et de perfection. Pavage 4 griffes rehaussant l\'éclat du diamant central, façonnée dans le respect des plus hauts standards de joaillerie.',
        price: 28000,
        imageUrl: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Bijoux & Joaillerie',
        inStock: true,
      },
    ],
    subscriptionTier: 'elite',
    subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    isMarketplaceListed: true,
    marketplaceVisible: true,
    hasVerifiedBlueTick: true,
    category: 'Bijoux & Joaillerie',
    stats: { views: 2420, clicks: 1140, qrScans: 580 },
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },

  // 2. "Tech Vision" (Élite VIP 👑) - High-Tech & Smartwatch (~30 000 FCFA) - 3 produits, 4 images/produit
  {
    id: 'card-tech-vision',
    ownerEmail: 'contact@techvision.ci',
    cardType: 'entreprise',
    displayName: 'Tech Vision',
    titleSlogan: 'High-Tech Futuriste & Montres Connectées',
    bio: 'Boutique spécialisée en électronique de pointe, montres connectées OLED et écouteurs sans fil à réduction de bruit active.',
    whatsappNumber: '+225 05 99 30 30 30',
    logoUrl: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=400&q=80',
    bannerTheme: 'carbone_luxe',
    socialLinks: [
      { id: 'tv1', platform: 'instagram', label: 'Instagram Tech Vision', url: 'https://instagram.com' },
      { id: 'tv2', platform: 'facebook', label: 'Page Facebook Officielle', url: 'https://facebook.com' },
      { id: 'tv3', platform: 'whatsapp', label: 'Commande Express WhatsApp', url: 'https://wa.me/2250599303030' },
    ],
    products: [
      {
        id: 'prod-tv1',
        title: 'Écouteurs Sans Fil Pro Spatial ANC',
        shortDescription: 'Réduction active du bruit, transducteurs haute fidélité et étui métal.',
        fullDescription: 'Immersion sonore totale. Bluetooth 5.3 à très faible latence, basses profondes et clarté vocale exceptionnelle pour vos appels professionnels.',
        price: 30000,
        imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'High-Tech & Gadgets',
        inStock: true,
      },
      {
        id: 'prod-tv2',
        title: 'Smartwatch Titanium OLED Sport & Business',
        shortDescription: 'Boîtier alliage titane, écran AMOLED HD et suivi cardiaque précis.',
        fullDescription: 'Élégance sportive et haute technologie au poignet. Autonomie de 7 jours, étanche 5ATM, notifications WhatsApp et appels Bluetooth intégrés.',
        price: 32000,
        imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1510017803434-a899398421b3?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'High-Tech & Gadgets',
        inStock: true,
      },
      {
        id: 'prod-tv3',
        title: 'Station de Charge Rapide 3-en-1 Magnétique',
        shortDescription: 'Charge rapide sans fil 15W pour smartphone, smartwatch et écouteurs.',
        fullDescription: 'Structure pliable en aluminium brossé et finition noir mat. Idéal sur table de chevet ou bureau de direction.',
        price: 28000,
        imageUrl: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1622445262464-84b14e0745b1?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1616440347437-b1c73416efc2?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'High-Tech & Gadgets',
        inStock: true,
      },
    ],
    subscriptionTier: 'elite',
    subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    isMarketplaceListed: true,
    marketplaceVisible: true,
    hasVerifiedBlueTick: true,
    category: 'High-Tech & Gadgets',
    stats: { views: 1890, clicks: 880, qrScans: 420 },
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },

  // 3. "Éclat Beauté" (Pro ✔️) - Cosmétiques (~15 000 FCFA) - 3 produits, strictement 3 images max/produit
  {
    id: 'card-eclat-beaute',
    ownerEmail: 'contact@eclatbeaute.ci',
    cardType: 'entreprise',
    displayName: 'Éclat Beauté',
    titleSlogan: 'Cosmétiques Botaniques & Soins Illuminants',
    bio: "Formulations cosmétiques douces aux huiles végétales et actifs botaniques. Sérums illuminateurs, crèmes veloutées et rituels bien-être pensés pour votre éclat au quotidien.",
    whatsappNumber: '+225 01 55 40 40 40',
    logoUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=400&q=80',
    bannerTheme: 'rose_quartz',
    socialLinks: [
      { id: 'eb1', platform: 'instagram', label: 'Instagram @eclatbeaute', url: 'https://instagram.com' },
      { id: 'eb2', platform: 'tiktok', label: 'Tutos Beauté & Conseils', url: 'https://tiktok.com' },
      { id: 'eb3', platform: 'whatsapp', label: 'Commande WhatsApp Directe', url: 'https://wa.me/2250155404040' },
    ],
    products: [
      {
        id: 'prod-eb1',
        title: 'Sérum Éclat Vitamine C & Rose Musquée',
        shortDescription: 'Élixir illuminateur anti-taches et révélateur de teint naturel.',
        fullDescription: 'Formule concentrée enrichie en Vitamine C et extrait de rose musquée bio. Pénètre rapidement sans fini gras.',
        price: 15000,
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1608248597359-00995a6ec891?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1601049541289-9b1b7abcfe19?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Beauté & Cosmétiques',
        inStock: true,
      },
      {
        id: 'prod-eb2',
        title: 'Crème Hydratation Intense Karité d\'Or',
        shortDescription: 'Hydratation 48h, texture fondante et parfum poudré délicat.',
        fullDescription: 'Soin confort d\'exception au beurre de karité pur et eau florale de rose. Restaure l\'élasticité et le confort cutané.',
        price: 14000,
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Beauté & Cosmétiques',
        inStock: true,
      },
      {
        id: 'prod-eb3',
        title: 'Élixir Visage Nuit Régénérant',
        shortDescription: 'Huile précieuse satinée anti-âge au parfum envoûtant.',
        fullDescription: 'Nourrit intensément pendant le sommeil et illumine le visage dès le réveil. Riche en antioxydants et acides gras essentiels.',
        price: 16000,
        imageUrl: 'https://images.unsplash.com/photo-1608248597359-00995a6ec891?auto=format&fit=crop&w=600&q=80',
        images: [
          'https://images.unsplash.com/photo-1608248597359-00995a6ec891?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1601049541289-9b1b7abcfe19?auto=format&fit=crop&w=600&q=80',
          'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80',
        ],
        category: 'Beauté & Cosmétiques',
        inStock: true,
      },
    ],
    subscriptionTier: 'pro',
    subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
    subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString(),
    isMarketplaceListed: false,
    marketplaceVisible: false,
    hasVerifiedBlueTick: true,
    category: 'Beauté & Cosmétiques',
    stats: { views: 1120, clicks: 530, qrScans: 260 },
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },

  // 4. "Nexora Tech X" (Super Admin 👑) - Accessible directement via ?c=nexoratechx
  {
    id: 'card-nexoratechx',
    ownerEmail: ADMIN_EMAIL,
    cardType: 'entreprise',
    displayName: 'Nexora Tech X',
    titleSlogan: 'Direction & Ingénierie des Cartes Digitales de Prestige',
    bio: 'Plateforme officielle Nexora Card. Cartes digitales intelligentes sans contact NFC, QR Codes dynamiques et vitrines de luxe à Abidjan.',
    whatsappNumber: OFFICIAL_PAYMENT_PHONE,
    logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
    bannerTheme: 'or_obsidienne',
    socialLinks: [
      { id: 'nx1', platform: 'whatsapp', label: 'Support & Conciergerie VIP', url: `https://wa.me/${OFFICIAL_CLEAN_PHONE}` },
      { id: 'nx2', platform: 'autre', label: 'Plateforme Officielle Nexora', url: 'https://nexora.ci' },
    ],
    products: [],
    subscriptionTier: 'elite',
    subscriptionExpiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
    subscriptionEndDate: new Date(Date.now() + 365 * 86400000).toISOString(),
    isMarketplaceListed: true,
    marketplaceVisible: true,
    hasVerifiedBlueTick: true,
    category: 'Technologie & Luxe',
    stats: { views: 5400, clicks: 2300, qrScans: 1200 },
    createdAt: new Date().toISOString(),
  },
];

// Initial realistic subscription tickets for Admin revenue calculation (3 vitrines officielles)
const INITIAL_DEMO_TICKETS: SubscriptionTicket[] = [
  {
    id: '#NX-101',
    userEmail: 'contact@maisondelor.ci',
    businessName: "Maison de l'Or",
    clientWhatsApp: '+225 07 48 20 20 20',
    plan: 'elite',
    amountFcfa: 10000,
    mobileMoneyOperator: 'Wave',
    payerPhone: '0748202020',
    paymentStatus: "Paiement déjà effectué (J'envoie la capture)",
    status: 'approuve',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    approvedAt: new Date(Date.now() - 5 * 86400000 + 900000).toISOString(),
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  },
  {
    id: '#NX-102',
    userEmail: 'contact@techvision.ci',
    businessName: 'Tech Vision',
    clientWhatsApp: '+225 05 99 30 30 30',
    plan: 'elite',
    amountFcfa: 10000,
    mobileMoneyOperator: 'Wave',
    payerPhone: '0599303030',
    paymentStatus: "Paiement déjà effectué (J'envoie la capture)",
    status: 'approuve',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    approvedAt: new Date(Date.now() - 3 * 86400000 + 600000).toISOString(),
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  },
  {
    id: '#NX-103',
    userEmail: 'contact@eclatbeaute.ci',
    businessName: 'Éclat Beauté',
    clientWhatsApp: '+225 01 55 40 40 40',
    plan: 'pro',
    amountFcfa: 5000,
    mobileMoneyOperator: 'MTN MoMo',
    payerPhone: '0155404040',
    paymentStatus: "Paiement déjà effectué (J'envoie la capture)",
    status: 'approuve',
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    approvedAt: new Date(Date.now() - 2 * 86400000 + 1200000).toISOString(),
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  },
];

// Initial Google Drive Webhook Free Connector configuration
const INITIAL_DRIVE_CONFIG: GoogleDriveConfig = {
  webhookUrl: '',
  folderName: 'NEXORA_CARD_MEDIA',
  isEnabled: false,
};

// Ready-to-copy Google Apps Script free code for Google Drive zero-billing uploads
export const GOOGLE_APPS_SCRIPT_SAMPLE = `// ========================================================
// CONNECTEUR GOOGLE APPS SCRIPT GRATUIT POUR NEXORA CARD
// 0 FCFA DE FACTURATION - STOCKAGE SUR GOOGLE DRIVE
// ========================================================
// 1. Allez sur https://script.google.com et créez un "Nouveau projet"
// 2. Collez ce code intégralement dans le fichier Code.gs
// 3. Cliquez sur "Déployer" > "Nouveau déploiement"
// 4. Choisissez le type : "Application Web"
// 5. Exécuter en tant que : "Moi"
// 6. Qui a accès : "Tout le monde" (indispensable pour recevoir les uploads)
// 7. Cliquez sur Déployer et collez l'URL Webhook dans Nexora Admin !

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var folderName = data.folderName || "NEXORA_CARD_MEDIA";
    var fileName = data.fileName || ("image_" + new Date().getTime() + ".jpg");
    var base64Data = data.base64Data;
    var contentType = data.contentType || "image/jpeg";

    // Recherche ou création du dossier principal
    var folders = DriveApp.getFoldersByName(folderName);
    var targetFolder;
    if (folders.hasNext()) {
      targetFolder = folders.next();
    } else {
      targetFolder = DriveApp.createFolder(folderName);
    }

    // Sous-dossier par utilisateur si fourni
    if (data.userEmail) {
      var userFolders = targetFolder.getFoldersByName(data.userEmail);
      if (userFolders.hasNext()) {
        targetFolder = userFolders.next();
      } else {
        targetFolder = targetFolder.createFolder(data.userEmail);
      }
    }

    // Décodage du fichier et création sur Drive
    var decoded = Utilities.base64Decode(base64Data);
    var blob = Utilities.newBlob(decoded, contentType, fileName);
    var file = targetFolder.createFile(blob);
    
    // Rendre le fichier lisible publiquement pour affichage dans la boutique
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var fileId = file.getId();
    var publicUrl = "https://lh3.googleusercontent.com/d/" + fileId;

    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      fileId: fileId,
      url: publicUrl,
      fileName: fileName
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: "ok",
    message: "Connecteur Google Drive Nexora actif et opérationnel (0 FCFA de frais Cloud)."
  })).setMimeType(ContentService.MimeType.JSON);
}`;

// Formatage élégant de la date d'expiration d'abonnement en français
export function formatSubscriptionDate(dateStr?: string): string {
  if (!dateStr) return 'Non définie';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

export const StorageService = {
  // Expiration Automatique du Système (30 jours de validité)
  // À chaque chargement, si la date actuelle dépasse la subscriptionEndDate,
  // rétrograde automatiquement l'utilisateur au forfait "Gratuit" et désactive la Coche Bleue
  checkAndApplySubscriptionExpirations(): void {
    try {
      const data = localStorage.getItem(CARDS_STORAGE_KEY);
      if (!data) return;
      const parsed: DigitalCard[] = JSON.parse(data);
      if (!Array.isArray(parsed)) return;

      const now = new Date();
      let hasChanges = false;

      const updated = parsed.map((card) => {
        if (card.subscriptionTier !== 'gratuit') {
          const expDateStr = card.subscriptionEndDate || card.subscriptionExpiresAt;
          if (expDateStr) {
            const expDate = new Date(expDateStr);
            if (!isNaN(expDate.getTime()) && now > expDate) {
              hasChanges = true;
              return {
                ...card,
                subscriptionTier: 'gratuit' as const,
                hasVerifiedBlueTick: false,
                isMarketplaceListed: false,
                marketplaceVisible: false,
                subscriptionEndDate: expDate.toISOString(),
              };
            }
          }
        }
        return card;
      });

      if (hasChanges) {
        localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new Event('nexora_cards_updated'));
      }
    } catch {
      // ignore
    }
  },

  // Purge et réinitialisation forcée de la base de données locale (Users & Tickets)
  runInitialStoragePurgeIfNeeded(): void {
    const PURGE_KEY = 'nexora_db_v10_final_purge';
    try {
      if (typeof window === 'undefined') return;
      const isPurged = localStorage.getItem(PURGE_KEY);
      if (isPurged !== 'true') {
        // Purge totale des anciens comptes de tests et tickets corrompus
        localStorage.removeItem(CARDS_STORAGE_KEY);
        localStorage.removeItem(TICKETS_STORAGE_KEY);
        localStorage.removeItem('nexora_user_accounts');
        localStorage.removeItem('nexora_deleted_accounts');

        // Réinjection exacte des 3 comptes vitrines parfaits et du Super Admin
        localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_CARDS));
        localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(INITIAL_DEMO_TICKETS));
        localStorage.setItem('nexora_user_accounts', JSON.stringify([
          { name: 'Super Administrateur', email: ADMIN_EMAIL, createdAt: new Date().toISOString() },
          { name: "Maison de l'Or", email: 'contact@maisondelor.ci', createdAt: new Date().toISOString(), subscriptionTier: 'elite', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
          { name: 'Tech Vision', email: 'contact@techvision.ci', createdAt: new Date().toISOString(), subscriptionTier: 'elite', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
          { name: 'Éclat Beauté', email: 'contact@eclatbeaute.ci', createdAt: new Date().toISOString(), subscriptionTier: 'pro', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
        ]));

        localStorage.setItem(PURGE_KEY, 'true');
      }
    } catch {
      // ignore
    }
  },

  // Gestion des comptes supprimés définitivement (Persistance anti-résurrection)
  getDeletedEmails(): string[] {
    try {
      const data = localStorage.getItem('nexora_deleted_accounts');
      if (data) return JSON.parse(data);
    } catch {
      // ignore
    }
    return [];
  },

  addDeletedEmail(email: string): void {
    const deleted = this.getDeletedEmails();
    const clean = email.toLowerCase().trim();
    if (!deleted.includes(clean)) {
      deleted.push(clean);
      localStorage.setItem('nexora_deleted_accounts', JSON.stringify(deleted));
    }
  },

  // Cards
  getCards(): DigitalCard[] {
    // 0. Purge automatique initiale si version précédente
    this.runInitialStoragePurgeIfNeeded();

    // 1. Contrôle automatique d'expiration au chargement
    this.checkAndApplySubscriptionExpirations();

    const deletedEmails = this.getDeletedEmails();

    try {
      const data = localStorage.getItem(CARDS_STORAGE_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed)) {
          // Filtrer strictement TOUS les anciens comptes de test et les utilisateurs supprimés
          const filtered = parsed.filter(
            (c: DigitalCard) =>
              c.id !== 'card-chateau-royal' &&
              c.id !== 'card-alexandre-k' &&
              c.id !== 'davidbamba2025' &&
              c.id !== 'card-elysee-joaillerie' &&
              c.id !== 'card-kente-soie' &&
              c.id !== 'card-nouveau-visiteur' &&
              c.ownerEmail?.toLowerCase() !== 'visiteur_draft@nexora.card' &&
              c.ownerEmail?.toLowerCase() !== 'davidbamba@gmail.com' &&
              c.ownerEmail?.toLowerCase() !== 'elysee_joaillerie@gmail.com' &&
              c.ownerEmail?.toLowerCase() !== 'kente_soie@gmail.com' &&
              !deletedEmails.includes(c.ownerEmail?.toLowerCase().trim())
          );

          const list: DigitalCard[] = filtered.map((c: DigitalCard) => ({
            ...c,
            subscriptionEndDate: c.subscriptionEndDate || c.subscriptionExpiresAt || new Date(Date.now() + 30 * 86400000).toISOString(),
            marketplaceVisible:
              typeof c.marketplaceVisible === 'boolean'
                ? c.marketplaceVisible
                : (c.subscriptionTier === 'elite' && c.isMarketplaceListed === true),
          }));

          return list;
        }
      }
    } catch {
      // fallback
    }

    // Premier chargement si aucun stockage existant : initialiser les 3 vitrines
    const initialList = INITIAL_DEMO_CARDS.filter(
      (c) => !deletedEmails.includes(c.ownerEmail?.toLowerCase().trim())
    );
    this.saveCards(initialList);
    return initialList;
  },

  saveCards(cards: DigitalCard[]): void {
    try {
      localStorage.setItem(CARDS_STORAGE_KEY, JSON.stringify(cards));
      window.dispatchEvent(new Event('nexora_cards_updated'));
    } catch {
      // storage quota or private mode
    }
  },

  getCardByEmail(email: string): DigitalCard | undefined {
    const cards = this.getCards();
    return cards.find((c) => c.ownerEmail.toLowerCase() === email.toLowerCase());
  },

  getCardsByEmail(email: string): DigitalCard[] {
    const cards = this.getCards();
    const clean = email.toLowerCase().trim();
    return cards.filter((c) => c.ownerEmail.toLowerCase() === clean);
  },

  // ========================================================
  // FIRESTORE LIVE SYNCHRONISATION (SaaS Cloud Database)
  // ========================================================

  // ========================================================
  // FIRESTORE LIVE SYNCHRONISATION (SaaS Cloud Database)
  // Clé Primaire Strictement Unique : email.toLowerCase()
  // ========================================================

  /**
   * Sauvegarde en direct d'une carte dans la collection Firestore 'users'
   * Clé primaire obligatoire : doc(db, "users", email.toLowerCase())
   */
  async saveCardToFirestore(card: DigitalCard): Promise<void> {
    const cleanEmail = (card.ownerEmail || '').toLowerCase().trim();
    if (!cleanEmail) return;

    const slug = generateCardSlug(card.displayName) || (card.id || '').replace(/^card-/, '');

    try {
      const userDocRef = doc(db, USERS_COLLECTION, cleanEmail);
      const payload = {
        ...card,
        email: cleanEmail,
        ownerEmail: cleanEmail,
        slug,
        docId: cleanEmail,
        updatedAt: new Date().toISOString(),
      };
      await setDoc(userDocRef, payload, { merge: true });
    } catch (err) {
      console.warn('Erreur Firestore saveCardToFirestore:', err);
    }
  },

  /**
   * Lecture publique en direct depuis Firestore via getDoc
   * Utilisée lors du chargement de l'URL ?c=nom-utilisateur
   * Pointage univoque vers le bon document Firestore unique
   */
  async getCardFromFirestore(slugOrId: string): Promise<DigitalCard | null> {
    if (!slugOrId) return null;
    const clean = slugOrId.toLowerCase().trim();
    const cleanNoDash = clean.replace(/[^a-z0-9]/g, '');

    try {
      // 1. Tentative getDoc direct par identifiant exact (si email ou ID direct)
      const directRef = doc(db, USERS_COLLECTION, clean);
      const directSnap = await getDoc(directRef);
      if (directSnap.exists()) {
        const data = directSnap.data();
        if (data && data.displayName) {
          return data as DigitalCard;
        }
      }

      // 2. Recherche élargie et univoque dans la collection Firestore 'users'
      const colSnap = await getDocs(collection(db, USERS_COLLECTION));
      if (!colSnap.empty) {
        for (const docSnap of colSnap.docs) {
          const docId = docSnap.id.toLowerCase();
          const card = docSnap.data() as DigitalCard;
          if (!card || !card.displayName) continue;

          const em = (card.ownerEmail || (card as any).email || '').toLowerCase().trim();
          const emailPrefix = em.split('@')[0];

          // Correspondance par email ou préfixe d'email (ex: ?c=nexoratechx pour nexoratechx@gmail.com)
          if (em === clean || emailPrefix === clean) return card;
          if (docId === clean || docId.split('@')[0] === clean) return card;

          // Correspondance par slug personnalisé
          const cardSlug = ((card as any).slug || generateCardSlug(card.displayName || '')).toLowerCase();
          if (cardSlug === clean || cardSlug.replace(/[^a-z0-9]/g, '') === cleanNoDash) return card;

          // Correspondance par ID technique
          const cId = (card.id || '').toLowerCase();
          if (cId === clean || cId === `card-${clean}` || clean === `card-${cId}`) return card;

          // Correspondance par raison sociale sans tirets
          const nameNoDash = (card.displayName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          if (nameNoDash && nameNoDash === cleanNoDash) return card;
        }
      }
    } catch (err) {
      console.warn('Erreur Firestore getCardFromFirestore:', err);
    }

    return null;
  },

  /**
   * Synchronisation de toutes les cartes depuis Firestore pour la Marketplace et l'Admin
   */
  async syncCardsFromFirestore(): Promise<DigitalCard[]> {
    try {
      const snap = await getDocs(collection(db, USERS_COLLECTION));
      if (snap.empty) {
        // Premier lancement sur nouvelle base : injection des 4 comptes de démonstration
        await this.seedDemoCardsToFirestore();
        return INITIAL_DEMO_CARDS;
      }

      const list: DigitalCard[] = [];
      const seenEmails = new Set<string>();

      snap.forEach((d) => {
        const card = d.data() as DigitalCard;
        if (card && card.displayName) {
          const emailKey = (card.ownerEmail || (card as any).email || d.id).toLowerCase().trim();
          if (!seenEmails.has(emailKey)) {
            seenEmails.add(emailKey);
            list.push(card);
          }
        }
      });

      if (list.length > 0) {
        this.saveCards(list);
        return list;
      }
    } catch (err) {
      console.warn('Erreur Firestore syncCardsFromFirestore:', err);
    }
    return this.getCards();
  },

  /**
   * Injection des cartes démo initiales dans Firestore (chacune avec pour clé primaire son email)
   */
  async seedDemoCardsToFirestore(): Promise<void> {
    try {
      for (const card of INITIAL_DEMO_CARDS) {
        const cleanEmail = (card.ownerEmail || '').toLowerCase().trim();
        if (!cleanEmail) continue;
        const slug = generateCardSlug(card.displayName) || card.id.replace(/^card-/, '');
        const payload = {
          ...card,
          email: cleanEmail,
          ownerEmail: cleanEmail,
          slug,
          docId: cleanEmail,
          password: cleanEmail === ADMIN_EMAIL.toLowerCase() ? ADMIN_PASSWORD : 'password123',
          updatedAt: new Date().toISOString(),
        };
        await setDoc(doc(db, USERS_COLLECTION, cleanEmail), payload, { merge: true });
      }
    } catch (err) {
      console.warn('Erreur seedDemoCardsToFirestore:', err);
    }
  },

  /**
   * NETTOYAGE AUTOMATIQUE DES DOUBLONS FIRESTORE
   * Parcourt la collection 'users'. Si plusieurs documents possèdent le même champ email,
   * conserve uniquement celui avec le forfait le plus élevé (Élite VIP > Pro > Gratuit),
   * consolide les données sous la clé primaire doc(db, "users", email.toLowerCase())
   * et supprime automatiquement tous les autres documents pour assainir la base de données.
   */
  async cleanDuplicateUsersInFirestore(): Promise<{ cleanedCount: number; remainingCount: number }> {
    try {
      const snap = await getDocs(collection(db, USERS_COLLECTION));
      if (snap.empty) return { cleanedCount: 0, remainingCount: 0 };

      const tierRank = (tier?: string): number => {
        const t = (tier || '').toLowerCase();
        if (t === 'elite' || t === 'vip') return 3;
        if (t === 'pro') return 2;
        return 1;
      };

      // Regrouper les documents par adresse email normalisée
      const groups = new Map<string, Array<{ id: string; ref: any; data: any }>>();
      const orphanedDocs: Array<{ id: string; ref: any }> = [];

      for (const d of snap.docs) {
        const data = d.data();
        const rawEmail = (data.ownerEmail || data.email || (d.id.includes('@') ? d.id : '')).toLowerCase().trim();

        if (!rawEmail) {
          if (d.id.startsWith('card-') && !d.id.includes('nexora')) {
            orphanedDocs.push({ id: d.id, ref: d.ref });
          }
          continue;
        }

        const list = groups.get(rawEmail) || [];
        list.push({ id: d.id, ref: d.ref, data });
        groups.set(rawEmail, list);
      }

      let cleanedCount = 0;

      // Nettoyer les orphelins sans email
      for (const orph of orphanedDocs) {
        try {
          await deleteDoc(orph.ref);
          cleanedCount++;
        } catch {
          // ignore
        }
      }

      for (const [email, docList] of groups.entries()) {
        // Trier : priorité au forfait le plus élevé, puis au plus récent
        docList.sort((a, b) => {
          const rankA = tierRank(a.data.subscriptionTier);
          const rankB = tierRank(b.data.subscriptionTier);
          if (rankA !== rankB) return rankB - rankA;

          if (a.id === email && b.id !== email) return -1;
          if (b.id === email && a.id !== email) return 1;

          const dateA = new Date(a.data.updatedAt || a.data.createdAt || 0).getTime();
          const dateB = new Date(b.data.updatedAt || b.data.createdAt || 0).getTime();
          return dateB - dateA;
        });

        const bestDoc = docList[0];
        const primaryRef = doc(db, USERS_COLLECTION, email);

        // Consolider le document gagnant sous l'ID primaire email.toLowerCase()
        const mergedData = {
          ...bestDoc.data,
          email,
          ownerEmail: email,
          updatedAt: new Date().toISOString(),
        };
        await setDoc(primaryRef, mergedData, { merge: true });

        // Supprimer tous les doublons (dont l'ID != email)
        for (let i = 0; i < docList.length; i++) {
          const item = docList[i];
          if (item.id !== email) {
            try {
              await deleteDoc(item.ref);
              cleanedCount++;
            } catch (err) {
              console.warn('Erreur suppression doublon:', item.id, err);
            }
          }
        }
      }

      return { cleanedCount, remainingCount: groups.size };
    } catch (err) {
      console.warn('Erreur cleanDuplicateUsersInFirestore:', err);
      return { cleanedCount: 0, remainingCount: 0 };
    }
  },

  /**
   * Suppression définitive d'un utilisateur dans Firestore
   */
  async deleteUserFromFirestore(ownerEmail?: string, cardId?: string): Promise<void> {
    const cleanEmail = (ownerEmail || '').toLowerCase().trim();
    try {
      if (cleanEmail) {
        // Supprimer le document primaire par email
        await deleteDoc(doc(db, USERS_COLLECTION, cleanEmail));

        const prefix = cleanEmail.split('@')[0];
        await deleteDoc(doc(db, USERS_COLLECTION, prefix));

        const q = query(collection(db, USERS_COLLECTION), where('ownerEmail', '==', cleanEmail));
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          await deleteDoc(d.ref);
        }
      }
      if (cardId) {
        await deleteDoc(doc(db, USERS_COLLECTION, cardId));
      }
    } catch (err) {
      console.warn('Erreur Firestore deleteUserFromFirestore:', err);
    }
  },

  saveOrUpdateCard(card: DigitalCard): void {
    const cards = this.getCards();
    const index = cards.findIndex((c) => c.id === card.id);
    if (index >= 0) {
      cards[index] = card;
    } else {
      cards.push(card);
    }
    this.saveCards(cards);

    // Synchronisation en direct avec la collection Firestore 'users'
    this.saveCardToFirestore(card).catch((err) => {
      console.warn('Synchro Firestore différée:', err);
    });
  },

  // Pouvoirs Administrateur : Annuler l'abonnement
  cancelSubscription(cardId: string): void {
    const cards = this.getCards();
    const card = cards.find((c) => c.id === cardId);
    if (!card) return;

    const nowIso = new Date().toISOString();
    const updated: DigitalCard = {
      ...card,
      subscriptionTier: 'gratuit',
      hasVerifiedBlueTick: false,
      isMarketplaceListed: false,
      marketplaceVisible: false,
      subscriptionExpiresAt: nowIso,
      subscriptionEndDate: nowIso,
    };
    this.saveOrUpdateCard(updated);

    // Mettre également à jour le compte utilisateur enregistré
    const users = this.getRegisteredUsers();
    const uIdx = users.findIndex((u) => u.email.toLowerCase() === card.ownerEmail.toLowerCase());
    if (uIdx >= 0) {
      users[uIdx].subscriptionTier = 'gratuit';
      users[uIdx].subscriptionEndDate = nowIso;
      localStorage.setItem('nexora_user_accounts', JSON.stringify(users));
    }

    window.dispatchEvent(new Event('nexora_cards_updated'));
    window.dispatchEvent(new Event('nexora_user_changed'));
  },

  // Pouvoirs Administrateur : Supprimer définitivement l'utilisateur et sa carte
  deleteUserAndCards(ownerEmail?: string, cardId?: string): DigitalCard[] {
    const cleanEmail = (ownerEmail || '').toLowerCase().trim();
    if (cleanEmail) {
      // Enregistrer l'email dans la liste noire des comptes supprimés pour persistance absolue
      this.addDeletedEmail(cleanEmail);
    }

    // Suppression en direct dans Firestore 'users'
    this.deleteUserFromFirestore(cleanEmail, cardId).catch((err) => {
      console.warn('Suppression Firestore différée:', err);
    });

    // 1. Supprimer immédiatement la carte de cet utilisateur
    const currentCards = this.getCards();
    const updatedCards = currentCards.filter((c) => {
      if (cardId && c.id === cardId) return false;
      const cEmail = (c.ownerEmail || '').toLowerCase().trim();
      if (cleanEmail && cEmail === cleanEmail) return false;
      return true;
    });
    this.saveCards(updatedCards);

    // 2. Supprimer définitivement le compte utilisateur enregistré
    const users = this.getRegisteredUsers();
    const updatedUsers = users.filter((u) => {
      const uEmail = (u.email || '').toLowerCase().trim();
      return cleanEmail ? uEmail !== cleanEmail : true;
    });
    localStorage.setItem('nexora_user_accounts', JSON.stringify(updatedUsers));

    // 3. Supprimer les tickets d'abonnement associés
    const tickets = this.getTickets();
    const updatedTickets = tickets.filter((t) => {
      const tEmail = (t.userEmail || '').toLowerCase().trim();
      return cleanEmail ? tEmail !== cleanEmail : true;
    });
    this.saveTickets(updatedTickets);

    // 4. Si l'utilisateur connecté était celui-ci, déconnecter
    const current = this.getCurrentUserEmail();
    if (current && cleanEmail && current.toLowerCase().trim() === cleanEmail) {
      this.clearCurrentUser();
    }

    window.dispatchEvent(new Event('nexora_cards_updated'));
    window.dispatchEvent(new Event('nexora_user_changed'));
    window.dispatchEvent(new Event('nexora_tickets_updated'));

    return updatedCards;
  },

  // Tickets
  getTickets(): SubscriptionTicket[] {
    this.runInitialStoragePurgeIfNeeded();
    try {
      const data = localStorage.getItem(TICKETS_STORAGE_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // fallback
    }
    this.saveTickets(INITIAL_DEMO_TICKETS);
    return INITIAL_DEMO_TICKETS;
  },

  saveTickets(tickets: SubscriptionTicket[]): void {
    try {
      localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(tickets));
      window.dispatchEvent(new Event('nexora_tickets_updated'));
    } catch {
      // storage quota
    }
  },

  addTicket(ticket: SubscriptionTicket): void {
    const tickets = this.getTickets();
    tickets.unshift(ticket);
    this.saveTickets(tickets);
  },

  updateTicketStatus(ticketId: string, status: 'approuve' | 'refuse'): SubscriptionTicket | null {
    const tickets = this.getTickets();
    const ticket = tickets.find((t) => t.id === ticketId);
    if (!ticket) return null;

    ticket.status = status;
    if (status === 'approuve') {
      ticket.approvedAt = new Date().toISOString();
      // Also automatically upgrade the corresponding user's card!
      const card = this.getCardByEmail(ticket.userEmail);
      if (card) {
        card.subscriptionTier = ticket.plan;
        card.hasVerifiedBlueTick = true;
        // 30 days validity
        const expires = new Date();
        expires.setDate(expires.getDate() + 30);
        card.subscriptionExpiresAt = expires.toISOString();
        card.subscriptionEndDate = expires.toISOString();
        if (ticket.plan === 'elite') {
          card.isMarketplaceListed = true;
          card.marketplaceVisible = true;
        }
        this.saveOrUpdateCard(card);

        // Mettre à jour également le compte utilisateur
        const users = this.getRegisteredUsers();
        const u = users.find((usr) => usr.email.toLowerCase() === ticket.userEmail.toLowerCase());
        if (u) {
          u.subscriptionTier = ticket.plan;
          u.subscriptionEndDate = expires.toISOString();
          localStorage.setItem('nexora_user_accounts', JSON.stringify(users));
        }
      }
    }
    this.saveTickets(tickets);
    return ticket;
  },

  // Current User Session (null by default if not logged in)
  getCurrentUserEmail(): string | null {
    const val = localStorage.getItem(CURRENT_USER_KEY);
    if (!val || val === 'null' || val === 'undefined') {
      return null;
    }
    return val;
  },

  setCurrentUserEmail(email: string): void {
    localStorage.setItem(CURRENT_USER_KEY, email);
    window.dispatchEvent(new Event('nexora_user_changed'));
  },

  clearCurrentUser(): void {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.dispatchEvent(new Event('nexora_user_changed'));
  },

  // Registered Accounts (Email + Password + Name + Subscription)
  getRegisteredUsers(): UserAccount[] {
    this.runInitialStoragePurgeIfNeeded();
    const deletedEmails = this.getDeletedEmails();
    try {
      const data = localStorage.getItem('nexora_user_accounts');
      if (data) {
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Filtrer strictement TOUS les anciens comptes de test et comptes supprimés
          return parsed.filter((u: UserAccount) => {
            const em = (u.email || '').toLowerCase().trim();
            return (
              em &&
              em !== 'davidbamba@gmail.com' &&
              em !== 'elysee_joaillerie@gmail.com' &&
              em !== 'kente_soie@gmail.com' &&
              em !== 'visiteur_draft@nexora.card' &&
              !deletedEmails.includes(em)
            );
          });
        }
      }
    } catch {
      // ignore
    }
    const defaultUsers: UserAccount[] = [
      { name: 'Super Administrateur', email: ADMIN_EMAIL, createdAt: new Date().toISOString() },
      { name: "Maison de l'Or", email: 'contact@maisondelor.ci', createdAt: new Date().toISOString(), subscriptionTier: 'elite', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
      { name: 'Tech Vision', email: 'contact@techvision.ci', createdAt: new Date().toISOString(), subscriptionTier: 'elite', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
      { name: 'Éclat Beauté', email: 'contact@eclatbeaute.ci', createdAt: new Date().toISOString(), subscriptionTier: 'pro', subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString() },
    ];
    return defaultUsers.filter((u) => !deletedEmails.includes(u.email.toLowerCase().trim()));
  },

  getAdminPassword(): string {
    return localStorage.getItem('nexora_admin_password') || ADMIN_PASSWORD;
  },

  setAdminPassword(password: string): void {
    localStorage.setItem('nexora_admin_password', password);
  },

  registerUser(name: string, email: string, password?: string): boolean {
    const users = this.getRegisteredUsers();
    const cleanEmail = email.trim().toLowerCase();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      existing.name = name || existing.name;
      if (password) existing.password = password;
    } else {
      users.push({
        name: name.trim() || cleanEmail.split('@')[0],
        email: cleanEmail,
        password: password || '123456',
        createdAt: new Date().toISOString(),
      });
    }
    localStorage.setItem('nexora_user_accounts', JSON.stringify(users));
    this.setCurrentUserEmail(cleanEmail);
    return true;
  },

  /**
   * Inscription stricte avec vérification préalable d'unicité dans Firestore
   * Clé primaire obligatoire : doc(db, "users", email.toLowerCase())
   */
  async registerUserWithFirestore(
    name: string,
    email: string,
    password?: string
  ): Promise<{ success: boolean; message?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      return { success: false, message: 'Veuillez saisir une adresse email valide.' };
    }

    try {
      // 1. Vérification préalable : effectue un getDoc avec l'e-mail
      const userDocRef = doc(db, USERS_COLLECTION, cleanEmail);
      const existingSnap = await getDoc(userDocRef);
      if (existingSnap.exists()) {
        return {
          success: false,
          message: 'Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.',
        };
      }

      // Vérification élargie si un document possède ce même champ email
      const colSnap = await getDocs(collection(db, USERS_COLLECTION));
      for (const d of colSnap.docs) {
        const dData = d.data();
        const em = (dData.ownerEmail || dData.email || d.id).toLowerCase().trim();
        if (em === cleanEmail) {
          return {
            success: false,
            message: 'Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.',
          };
        }
      }
    } catch (err) {
      console.warn('Vérification Firestore inscription:', err);
    }

    // Vérification sur les comptes locaux
    const localUsers = this.getRegisteredUsers();
    if (localUsers.some((u) => (u.email || '').toLowerCase().trim() === cleanEmail)) {
      return {
        success: false,
        message: 'Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.',
      };
    }

    const newCardId = `card-${cleanEmail.replace(/[^a-z0-9]/g, '-')}`;
    const initialCard: DigitalCard = {
      id: newCardId,
      cardType: 'entreprise',
      displayName: name.trim() || cleanEmail.split('@')[0],
      titleSlogan: 'Signature & Prestige',
      bio: 'Bienvenue sur notre vitrine digitale exclusive Nexora.',
      ownerEmail: cleanEmail,
      whatsappNumber: '',
      category: 'Mode & Accessoires',
      bannerTheme: 'or_obsidienne',
      logoUrl: '',
      subscriptionTier: 'gratuit',
      subscriptionExpiresAt: new Date(Date.now() + 30 * 86400000).toISOString(),
      subscriptionEndDate: new Date(Date.now() + 30 * 86400000).toISOString(),
      hasVerifiedBlueTick: false,
      isMarketplaceListed: false,
      marketplaceVisible: false,
      stats: { views: 0, clicks: 0, qrScans: 0 },
      products: [],
      socialLinks: [],
      createdAt: new Date().toISOString(),
    };

    const userData = {
      ...initialCard,
      email: cleanEmail,
      ownerEmail: cleanEmail,
      name: name.trim() || cleanEmail.split('@')[0],
      displayName: name.trim() || cleanEmail.split('@')[0],
      password: password || '123456',
      role: cleanEmail === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user',
      subscriptionTier: 'gratuit' as const,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      // Utilise obligatoirement setDoc(doc(db, "users", email.toLowerCase()), userData)
      await setDoc(doc(db, USERS_COLLECTION, cleanEmail), userData);
    } catch (err) {
      console.warn('Erreur Firestore création utilisateur:', err);
    }

    // Enregistrement local et session
    this.registerUser(name, cleanEmail, password);
    this.saveOrUpdateCard(initialCard);
    this.setCurrentUserEmail(cleanEmail);

    return { success: true };
  },

  /**
   * Connexion stricte avec vérification correspondance e-mail ET mot de passe
   */
  async validateUserLoginWithFirestore(
    email: string,
    passwordInput: string
  ): Promise<{ success: boolean; message?: string; isAdmin?: boolean }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanAdmin = ADMIN_EMAIL.toLowerCase();

    // 1. Super Administrateur
    if (cleanEmail === cleanAdmin) {
      const adminPwd = this.getAdminPassword();
      if (passwordInput !== adminPwd) {
        return { success: false, message: 'Identifiants incorrects.' };
      }
      this.setCurrentUserEmail(cleanEmail);
      return { success: true, isAdmin: true };
    }

    // 2. Recherche et vérification stricte dans Firestore
    try {
      const userRef = doc(db, USERS_COLLECTION, cleanEmail);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data();
        const storedPwd = data.password || '123456';
        if (storedPwd !== passwordInput) {
          return { success: false, message: 'Identifiants incorrects.' };
        }
        if (data.displayName) {
          this.saveOrUpdateCard(data as DigitalCard);
        }
        this.registerUser(data.name || data.displayName || cleanEmail.split('@')[0], cleanEmail, storedPwd);
        this.setCurrentUserEmail(cleanEmail);
        return { success: true, isAdmin: false };
      }

      // Recherche par champ email si ID de document différent
      const colSnap = await getDocs(collection(db, USERS_COLLECTION));
      for (const d of colSnap.docs) {
        const dData = d.data();
        const em = (dData.ownerEmail || dData.email || d.id).toLowerCase().trim();
        if (em === cleanEmail) {
          const storedPwd = dData.password || '123456';
          if (storedPwd !== passwordInput) {
            return { success: false, message: 'Identifiants incorrects.' };
          }
          if (dData.displayName) {
            this.saveOrUpdateCard(dData as DigitalCard);
          }
          this.registerUser(dData.name || dData.displayName || cleanEmail.split('@')[0], cleanEmail, storedPwd);
          this.setCurrentUserEmail(cleanEmail);
          return { success: true, isAdmin: false };
        }
      }
    } catch (err) {
      console.warn('Erreur Firestore validateUserLogin:', err);
    }

    // 3. Fallback sur compte local
    const localUsers = this.getRegisteredUsers();
    const existing = localUsers.find((u) => (u.email || '').toLowerCase().trim() === cleanEmail);
    if (existing) {
      const storedPwd = existing.password || '123456';
      if (storedPwd !== passwordInput) {
        return { success: false, message: 'Identifiants incorrects.' };
      }
      this.setCurrentUserEmail(cleanEmail);
      return { success: true, isAdmin: false };
    }

    // 4. Compte inexistant : rejet strict sans auto-création
    return {
      success: false,
      message: 'Identifiants incorrects.',
    };
  },

  validateUserLogin(email: string, passwordInput: string): { success: boolean; message?: string; isAdmin?: boolean } {
    const cleanEmail = email.trim().toLowerCase();
    const cleanAdmin = ADMIN_EMAIL.toLowerCase();

    // Check if Administrator
    if (cleanEmail === cleanAdmin) {
      const requiredAdminPassword = this.getAdminPassword();
      if (passwordInput !== requiredAdminPassword) {
        return {
          success: false,
          message: 'Identifiants incorrects.',
        };
      }
      return { success: true, isAdmin: true };
    }

    // Normal User Verification
    const users = this.getRegisteredUsers();
    const existing = users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      const storedPassword = existing.password || '123456';
      if (storedPassword !== passwordInput) {
        return {
          success: false,
          message: 'Identifiants incorrects.',
        };
      }
      return { success: true, isAdmin: false };
    }

    // Compte inexistant : rejet strict obligatoire
    return {
      success: false,
      message: 'Identifiants incorrects.',
    };
  },

  changeUserPassword(email: string, currentPassword: string, newPassword: string): { success: boolean; message: string } {
    const cleanEmail = email.trim().toLowerCase();
    const cleanAdmin = ADMIN_EMAIL.toLowerCase();

    // 1. Admin account password change
    if (cleanEmail === cleanAdmin) {
      const currentAdminPassword = this.getAdminPassword();
      if (currentPassword !== currentAdminPassword) {
        return { success: false, message: 'Le mot de passe actuel est incorrect.' };
      }
      this.setAdminPassword(newPassword);
      return { success: true, message: '🔑 Mot de passe modifié avec succès !' };
    }

    // 2. Client / Standard account password change
    const users = this.getRegisteredUsers();
    const existingIndex = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
    if (existingIndex >= 0) {
      const user = users[existingIndex];
      const actualCurrent = user.password || '123456';
      if (currentPassword !== actualCurrent) {
        return { success: false, message: 'Le mot de passe actuel est incorrect.' };
      }
      user.password = newPassword;
      localStorage.setItem('nexora_user_accounts', JSON.stringify(users));
      return { success: true, message: '🔑 Mot de passe modifié avec succès !' };
    }

    // If user not in accounts list yet, register with new password
    this.registerUser(cleanEmail.split('@')[0], cleanEmail, newPassword);
    return { success: true, message: '🔑 Mot de passe modifié avec succès !' };
  },

  // Google Drive config
  getDriveConfig(): GoogleDriveConfig {
    try {
      const data = localStorage.getItem(DRIVE_CONFIG_KEY);
      if (data) {
        return JSON.parse(data);
      }
    } catch {
      // fallback
    }
    return INITIAL_DRIVE_CONFIG;
  },

  saveDriveConfig(config: GoogleDriveConfig): void {
    localStorage.setItem(DRIVE_CONFIG_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event('nexora_drive_updated'));
  },

  // Reset to initial demo data
  resetAllDemoData(): void {
    localStorage.removeItem(CARDS_STORAGE_KEY);
    localStorage.removeItem(TICKETS_STORAGE_KEY);
    localStorage.removeItem(DRIVE_CONFIG_KEY);
    localStorage.removeItem('nexora_user_accounts');
    this.saveCards(INITIAL_DEMO_CARDS);
    this.saveTickets(INITIAL_DEMO_TICKETS);
    this.saveDriveConfig(INITIAL_DRIVE_CONFIG);
    this.setCurrentUserEmail('contact@maisonebene.ci');
  },
};
