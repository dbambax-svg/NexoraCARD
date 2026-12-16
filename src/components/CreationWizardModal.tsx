import React, { useState } from 'react';
import { DigitalCard, CardType, SocialLink, Product } from '../types/index.ts';
import { StorageService } from '../utils/storage.ts';
import { 
  User, 
  Building2, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  Check, 
  Plus, 
  Trash2, 
  Sparkles, 
  Crown, 
  X,
  Palette,
  Image as ImageIcon,
  AlertTriangle
} from 'lucide-react';
import { convertGoogleDriveImageUrl } from '../utils/formatters.ts';
import { fileToBase64 } from '../utils/imageUtils.ts';
import { 
  WhatsAppLogo, 
  TikTokLogo, 
  InstagramLogo, 
  FacebookLogo, 
  GoldenWebGlobe 
} from './SocialIcons.tsx';

interface CreationWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  card: DigitalCard;
  currentUser: string | null;
  onCardUpdated: (updatedCard: DigitalCard) => void;
  onOpenPaymentModal: (plan: 'pro' | 'elite') => void;
  onUserLogin?: (email: string) => void;
}

export const CreationWizardModal: React.FC<CreationWizardModalProps> = ({
  isOpen,
  onClose,
  card,
  currentUser,
  onCardUpdated,
  onOpenPaymentModal,
  onUserLogin,
}) => {
  // Wizard steps: 1 (type), 2 (identite), 3 (logo), 4 (reseaux sociaux 1 à 5), 5 (produits / upsell / enregistrement)
  const [step, setStep] = useState<number>(1);
  const [subStepSocial, setSubStepSocial] = useState<number>(1); 
  // subStepSocial: 1: WhatsApp, 2: TikTok, 3: Instagram, 4: Facebook, 5: Autre site/lien

  // Visitor Auth State if not logged in at final step
  const [visitorAuthEmail, setVisitorAuthEmail] = useState('');
  const [visitorAuthPassword, setVisitorAuthPassword] = useState('');
  const [visitorAuthName, setVisitorAuthName] = useState('');
  const [visitorAuthMode, setVisitorAuthMode] = useState<'register' | 'login'>('register');
  const [visitorAuthError, setVisitorAuthError] = useState('');
  const [visitorAuthSuccess, setVisitorAuthSuccess] = useState('');

  // Temporary wizard state initialized from existing card
  const [cardType, setCardType] = useState<CardType>(card.cardType || 'entreprise');
  const [displayName, setDisplayName] = useState(card.displayName || '');
  const [titleSlogan, setTitleSlogan] = useState(card.titleSlogan || '');
  const [category, setCategory] = useState(card.category || 'Mode & Accessoires');
  const [bannerTheme, setBannerTheme] = useState<string>(card.bannerTheme || 'or_obsidienne');
  const [logoUrl, setLogoUrl] = useState(card.logoUrl || '');

  // Substep question states (strictly null by default, showing only the 2 big Yes/No buttons!)
  // 1. WhatsApp
  const [showWhatsAppInput, setShowWhatsAppInput] = useState<boolean>(false);
  const [whatsappNumber, setWhatsappNumber] = useState<string>(card.whatsappNumber || '');

  // 2. TikTok
  const [showTikTokInput, setShowTikTokInput] = useState<boolean>(false);
  const [tikTokUrl, setTikTokUrl] = useState<string>(
    card.socialLinks.find((l) => l.platform === 'tiktok')?.url || ''
  );

  // 3. Instagram
  const [showInstagramInput, setShowInstagramInput] = useState<boolean>(false);
  const [instagramUrl, setInstagramUrl] = useState<string>(
    card.socialLinks.find((l) => l.platform === 'instagram')?.url || ''
  );

  // 4. Facebook
  const [showFacebookInput, setShowFacebookInput] = useState<boolean>(false);
  const [facebookUrl, setFacebookUrl] = useState<string>(
    card.socialLinks.find((l) => l.platform === 'facebook')?.url || ''
  );

  // 5. Autre site / lien
  const [showOtherLinkInput, setShowOtherLinkInput] = useState<boolean>(false);
  const [otherLinkLabel, setOtherLinkLabel] = useState('');
  const [otherLinkUrl, setOtherLinkUrl] = useState('');
  const [customLinks, setCustomLinks] = useState<SocialLink[]>(
    card.socialLinks.filter((l) => l.platform === 'autre' || l.platform === 'youtube')
  );

  // Products for Pro & Elite users
  const [products, setProducts] = useState<Product[]>(card.products || []);
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdShortDesc, setNewProdShortDesc] = useState('');
  const [newProdFullDesc, setNewProdFullDesc] = useState('');
  const [newProdPrice, setNewProdPrice] = useState<number>(15000);
  const [newProdImageUrl, setNewProdImageUrl] = useState('');
  const [newProdImages, setNewProdImages] = useState<string[]>([]);
  const [catalogLimitError, setCatalogLimitError] = useState<string>('');
  const [showAddProductForm, setShowAddProductForm] = useState(false);

  if (!isOpen) return null;

  const isFreeTier = card.subscriptionTier === 'gratuit';
  const isElite = card.subscriptionTier === 'elite';
  const maxCatalogProducts = isElite ? Infinity : 5;
  const maxImagesPerProduct = isElite ? 5 : 3;

  // Handle local image file upload (instant base64 + zero billing)
  const handleLogoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file, 600, 0.85);
        setLogoUrl(base64);
      } catch (err) {
        console.error('Erreur conversion image logo en Base64:', err);
      }
    }
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (newProdImages.length >= maxImagesPerProduct) {
        if (!isElite) {
          setCatalogLimitError("Limite atteinte : Passez à l'offre Élite pour ajouter jusqu'à 5 images.");
        } else {
          setCatalogLimitError("Limite atteinte : Maximum de 5 images atteint pour ce produit.");
        }
        return;
      }
      try {
        const base64 = await fileToBase64(file, 800, 0.8);
        setNewProdImages((prev) => [...prev, base64]);
        if (!newProdImageUrl) setNewProdImageUrl(base64);
        setCatalogLimitError('');
      } catch (err) {
        console.error('Erreur conversion image produit en Base64:', err);
      }
    }
  };

  const handleAddImageUrl = (url: string) => {
    if (!url.trim()) return;
    if (newProdImages.length >= maxImagesPerProduct) {
      if (!isElite) {
        setCatalogLimitError("Limite atteinte : Passez à l'offre Élite pour ajouter jusqu'à 5 images.");
      } else {
        setCatalogLimitError("Limite atteinte : Maximum de 5 images atteint pour ce produit.");
      }
      return;
    }
    const converted = convertGoogleDriveImageUrl(url.trim());
    setNewProdImages((prev) => [...prev, converted]);
    if (!newProdImageUrl) setNewProdImageUrl(converted);
    setCatalogLimitError('');
  };

  const handleRemoveProdImage = (indexToRemove: number) => {
    setNewProdImages((prev) => {
      const updated = prev.filter((_, idx) => idx !== indexToRemove);
      if (updated.length > 0) {
        setNewProdImageUrl(updated[0]);
      } else {
        setNewProdImageUrl('');
      }
      return updated;
    });
  };

  // Compile final card updates
  const saveAllCardChanges = (customOwnerEmail?: string) => {
    const compiledSocialLinks: SocialLink[] = [];

    // WhatsApp link if present
    if (whatsappNumber.trim()) {
      const clean = whatsappNumber.replace(/\D/g, '');
      compiledSocialLinks.push({
        id: 'whatsapp-link',
        platform: 'whatsapp',
        label: 'WhatsApp Direct',
        url: `https://wa.me/${clean}`,
      });
    }

    // TikTok
    if (tikTokUrl.trim()) {
      compiledSocialLinks.push({
        id: 'tiktok-link',
        platform: 'tiktok',
        label: 'TikTok Officiel',
        url: tikTokUrl.trim().startsWith('http') ? tikTokUrl.trim() : `https://${tikTokUrl.trim()}`,
      });
    }

    // Instagram
    if (instagramUrl.trim()) {
      compiledSocialLinks.push({
        id: 'insta-link',
        platform: 'instagram',
        label: 'Instagram Officiel',
        url: instagramUrl.trim().startsWith('http') ? instagramUrl.trim() : `https://${instagramUrl.trim()}`,
      });
    }

    // Facebook
    if (facebookUrl.trim()) {
      compiledSocialLinks.push({
        id: 'fb-link',
        platform: 'facebook',
        label: 'Page Facebook',
        url: facebookUrl.trim().startsWith('http') ? facebookUrl.trim() : `https://${facebookUrl.trim()}`,
      });
    }

    // Custom links
    customLinks.forEach((cl) => compiledSocialLinks.push(cl));

    const finalOwner = customOwnerEmail || currentUser || card.ownerEmail;

    const updated: DigitalCard = {
      ...card,
      ownerEmail: finalOwner,
      cardType,
      displayName: displayName.trim() || card.displayName,
      titleSlogan: titleSlogan.trim(),
      whatsappNumber: whatsappNumber.trim(),
      logoUrl: logoUrl.trim(),
      bannerTheme,
      category,
      socialLinks: compiledSocialLinks,
      products: products,
      // Verified blue tick only for Pro & Elite tiers
      hasVerifiedBlueTick: card.subscriptionTier !== 'gratuit',
    };

    StorageService.saveOrUpdateCard(updated);
    onCardUpdated(updated);
    return updated;
  };

  const handleVisitorAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = visitorAuthEmail.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setVisitorAuthError('Veuillez saisir une adresse email valide.');
      return;
    }
    if (!visitorAuthPassword || visitorAuthPassword.length < 4) {
      setVisitorAuthError('Veuillez saisir un mot de passe (au moins 4 caractères).');
      return;
    }

    if (visitorAuthMode === 'login') {
      const validation = await StorageService.validateUserLoginWithFirestore(cleanEmail, visitorAuthPassword);
      if (!validation.success) {
        setVisitorAuthError(validation.message || 'Identifiants incorrects.');
        return;
      }
      setVisitorAuthError('');
      setVisitorAuthSuccess('✨ Connexion réussie ! Sauvegarde de votre carte...');
    } else {
      const userName = visitorAuthName.trim() || displayName.trim() || cleanEmail.split('@')[0];
      const reg = await StorageService.registerUserWithFirestore(userName, cleanEmail, visitorAuthPassword);
      if (!reg.success) {
        setVisitorAuthError(reg.message || 'Un compte existe déjà avec cette adresse e-mail. Veuillez vous connecter.');
        return;
      }
      setVisitorAuthError('');
      setVisitorAuthSuccess('🎉 Compte créé avec succès ! Sauvegarde de votre carte...');
    }

    setTimeout(() => {
      saveAllCardChanges(cleanEmail);
      if (onUserLogin) {
        onUserLogin(cleanEmail);
      }
      onClose();
    }, 500);
  };

  const handleAddCustomLink = () => {
    if (otherLinkLabel.trim() && otherLinkUrl.trim()) {
      const urlFormatted = otherLinkUrl.trim().startsWith('http')
        ? otherLinkUrl.trim()
        : `https://${otherLinkUrl.trim()}`;
      setCustomLinks([
        ...customLinks,
        {
          id: `custom-${Date.now()}`,
          platform: 'autre',
          label: otherLinkLabel.trim(),
          url: urlFormatted,
        },
      ]);
      setOtherLinkLabel('');
      setOtherLinkUrl('');
    }
  };

  const handleRemoveCustomLink = (id: string) => {
    setCustomLinks(customLinks.filter((l) => l.id !== id));
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdTitle.trim()) return;

    if (!isElite && products.length >= 5) {
      setCatalogLimitError("Limite de 5 produits atteinte pour l'offre Pro (5 000 FCFA). Passez à l'offre Élite VIP pour un catalogue illimité !");
      return;
    }

    const finalImages = newProdImages.length > 0
      ? newProdImages
      : (newProdImageUrl.trim()
          ? [newProdImageUrl.trim()]
          : ['https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80']);

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      title: newProdTitle.trim(),
      shortDescription: newProdShortDesc.trim() || 'Produit de luxe exclusif',
      fullDescription: newProdFullDesc.trim() || newProdShortDesc.trim(),
      price: Number(newProdPrice) || 10000,
      imageUrl: finalImages[0],
      images: finalImages,
      category: category,
      inStock: true,
    };

    setProducts([...products, newProd]);
    setNewProdTitle('');
    setNewProdShortDesc('');
    setNewProdFullDesc('');
    setNewProdPrice(15000);
    setNewProdImageUrl('');
    setNewProdImages([]);
    setShowAddProductForm(false);
    setCatalogLimitError('');
  };

  const handleDeleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
  };

  const handleFinishWizard = () => {
    saveAllCardChanges();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#121218] border border-[#D4AF37]/45 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-[#FAF8F5] my-6">
        {/* Header Indicator */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-semibold text-[#D4AF37] tracking-wider">
              Assistant Simple comme ABC • Étape {step} / 5
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ========================================================
            POP-UP ÉTAPE 1 : TYPE DE CARTE
           ======================================================== */}
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h3 className="text-xl sm:text-2xl font-bold font-luxury text-gold-gradient mb-2">
                Bonjour ! Cette carte digitale est destinée à quel usage ?
              </h3>
              <p className="text-xs text-gray-400">
                Sélectionnez le format adapté à votre activité
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCardType('personnel');
                  setStep(2);
                }}
                className={`p-6 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-3 group ${
                  cardType === 'personnel'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 shadow-xl scale-[1.02]'
                    : 'border-white/10 bg-[#181822] hover:bg-[#20202e]'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <User className="w-7 h-7 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Pour moi personnellement</h4>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Profil pro, architecte, consultant, dirigeant
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setCardType('entreprise');
                  setStep(2);
                }}
                className={`p-6 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-3 group ${
                  cardType === 'entreprise'
                    ? 'border-[#D4AF37] bg-[#D4AF37]/15 shadow-xl scale-[1.02]'
                    : 'border-white/10 bg-[#181822] hover:bg-[#20202e]'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-[#D4AF37]/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Building2 className="w-7 h-7 text-[#D4AF37]" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">Pour mon Entreprise / Business</h4>
                  <p className="text-[11px] text-gray-400 mt-1">
                    Boutique, marque, joaillerie, restaurant, salon
                  </p>
                </div>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            POP-UP ÉTAPE 2 : IDENTITÉ
           ======================================================== */}
        {step === 2 && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h3 className="text-xl font-bold font-luxury text-gold-gradient mb-1">
                Quel est votre nom (ou le nom de votre entreprise) ?
              </h3>
              <p className="text-xs text-gray-400">
                Ces informations apparaîtront au sommet de votre carte de luxe
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Nom ou Raison Sociale *
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={cardType === 'personnel' ? 'Ex: Alexandre Kouamé' : 'Ex: Maison Élysée Joaillerie'}
                  className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Slogan ou Courte Description
                </label>
                <input
                  type="text"
                  value={titleSlogan}
                  onChange={(e) => setTitleSlogan(e.target.value)}
                  placeholder="Ex: Haute Horlogerie & Joyaux Précieux"
                  className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Catégorie d'Activité
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none"
                >
                  <option value="Mode & Accessoires">Mode & Accessoires</option>
                  <option value="Joaillerie & Horlogerie">Joaillerie & Horlogerie</option>
                  <option value="Beauté & Bien-être">Beauté & Bien-être</option>
                  <option value="Restauration & Gastronomie">Restauration & Gastronomie</option>
                  <option value="Tech & Électronique">Tech & Électronique</option>
                  <option value="Services">Services Professionnels</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Thème de Fond de votre Carte</span>
                  </span>
                  {isElite ? (
                    <span className="text-[10px] text-[#D4AF37] font-bold bg-[#D4AF37]/15 px-2 py-0.5 rounded border border-[#D4AF37]/35">
                      👑 15+ Thèmes Élite VIP
                    </span>
                  ) : (
                    <span className="text-[10px] text-cyan-300 font-bold bg-cyan-500/15 px-2 py-0.5 rounded border border-cyan-500/35">
                      3 Thèmes Pro Inclus
                    </span>
                  )}
                </label>
                <select
                  value={bannerTheme}
                  onChange={(e) => setBannerTheme(e.target.value)}
                  className="w-full bg-[#181822] border border-[#D4AF37]/50 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none cursor-pointer"
                >
                  <optgroup label="Thèmes Pro de base (3 couleurs)">
                    <option value="noir_sombre">🖤 Noir Sombre & Or</option>
                    <option value="bleu_nuit">🔷 Bleu Nuit Classique</option>
                    <option value="gris_classique">⚙️ Gris Classique Titane</option>
                  </optgroup>
                  {isElite ? (
                    <optgroup label="Thèmes Exclusifs Élite VIP (15+ designs de luxe)">
                      <option value="or_obsidienne">✨ Obsidienne & Lignes Or</option>
                      <option value="or_champagne">👑 Or Champagne Métallisé</option>
                      <option value="marbre_blanc">🏛️ Marbre Blanc Impérial (Clair)</option>
                      <option value="marbre_noir">🏛️ Marbre Noir Absolu</option>
                      <option value="carbone_luxe">🏎️ Fibre de Carbone Luxe</option>
                      <option value="acier_brosse">⚙️ Acier Brossé Inoxydable</option>
                      <option value="emeraude_or">🌿 Velours Émeraude & Or</option>
                      <option value="saphir_nuit">💎 Saphir Bleu Nuit</option>
                      <option value="rose_quartz">🌸 Rose Quartz Poudré</option>
                      <option value="cuir_noir">💼 Cuir Noir Texturé</option>
                      <option value="ivoire_prestige">📜 Ivoire Pur & Bordures Or (Clair)</option>
                      <option value="blanc_pur">⚪ Blanc Pur Minimaliste (Clair)</option>
                      <option value="rouge_rubis">🍷 Rouge Rubis Impérial</option>
                      <option value="améthyste">🔮 Améthyste & Or Royal</option>
                      <option value="vert_menthe">🍃 Vert Céladon & Platine</option>
                      <option value="bronze_antique">🏺 Bronze Antique Précieux</option>
                    </optgroup>
                  ) : (
                    <optgroup label="Thèmes Élite VIP (15+ designs - Verrouillés 🔒)">
                      <option disabled value="">👑 15+ Designs de luxe réservés à l'offre Élite VIP (Marbre, Carbone, Blanc Pur...)</option>
                    </optgroup>
                  )}
                </select>
                <p className="text-[11px] text-gray-400 mt-1">
                  Ce fond sera appliqué à votre carte et visible par tous vos clients.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Retour</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!displayName.trim()) {
                    setDisplayName(cardType === 'personnel' ? 'Mon Profil' : 'Mon Entreprise');
                  }
                  setStep(3);
                }}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md flex items-center gap-1.5"
              >
                <span>Suivant</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            POP-UP ÉTAPE 3 : LOGO / PHOTO DE PROFIL
           ======================================================== */}
        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="text-center">
              <h3 className="text-xl font-bold font-luxury text-gold-gradient mb-1">
                Avez-vous un logo d'entreprise ou une photo à afficher ?
              </h3>
              <p className="text-xs text-gray-400">
                Votre logo est toujours visible et mis en valeur en or champagne
              </p>
            </div>

            {/* Logo Preview */}
            <div className="flex flex-col items-center justify-center py-2">
              {logoUrl ? (
                <div className="relative group">
                  <div className="w-28 h-28 rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-xl bg-black">
                    <img src={logoUrl} alt="Logo" className="w-full h-full object-cover" />
                  </div>
                  <button
                    onClick={() => setLogoUrl('')}
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg hover:bg-red-700"
                    title="Supprimer le logo"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-2xl border-2 border-dashed border-[#D4AF37]/50 flex flex-col items-center justify-center bg-black/30">
                  <ImageIcon className="w-8 h-8 text-[#D4AF37]/60" />
                  <span className="text-[10px] text-gray-400 mt-1">Aucun logo</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="block text-center cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFileUpload}
                  className="hidden"
                />
                <span className="w-full py-3 px-4 rounded-xl text-xs font-bold bg-[#1C1C26] hover:bg-[#252533] border border-[#D4AF37]/40 text-[#FAF8F5] transition-all flex items-center justify-center gap-2 shadow-sm">
                  <Upload className="w-4 h-4 text-[#D4AF37]" />
                  <span>📤 Méthode 1 : Importer depuis cet appareil</span>
                </span>
              </label>

              <div className="relative flex py-1 items-center">
                <div className="flex-grow border-t border-white/10"></div>
                <span className="flex-shrink mx-2 text-[10px] uppercase font-bold tracking-wider text-gray-400">
                  ou Méthode 2 : Lien Image Direct ou Google Drive
                </span>
                <div className="flex-grow border-t border-white/10"></div>
              </div>

              <div>
                <input
                  type="text"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(convertGoogleDriveImageUrl(e.target.value))}
                  placeholder="https://... ou lien Google Drive partagé"
                  className="w-full bg-[#181822] border border-white/15 focus:border-[#D4AF37] rounded-xl px-4 py-2.5 text-xs text-white placeholder-gray-500 focus:outline-none"
                />
                {logoUrl && logoUrl.includes('googleusercontent.com') && (
                  <p className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold mt-1.5">
                    <Check className="w-3.5 h-3.5" />
                    <span>Lien Google Drive converti avec succès en image directe haute qualité</span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Retour</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep(4);
                  setSubStepSocial(1);
                  setShowWhatsAppInput(false);
                }}
                className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md flex items-center gap-1.5"
              >
                <span>{logoUrl ? 'Suivant' : 'Passer / Suivant ➔'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================
            POP-UP ÉTAPE 4 : RÉSEAUX SOCIAUX (VRAIS BOUTONS OUI/NON D'ABORD)
           ======================================================== */}
        {step === 4 && (
          <div className="space-y-6 animate-fade-in">
            {/* 4.1 WHATSAPP */}
            {subStepSocial === 1 && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
                    <WhatsAppLogo size={28} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                    Question 1 sur 5
                  </span>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient mt-1">
                    Avez-vous un numéro WhatsApp professionnel ?
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Vos clients pourront vous envoyer leurs commandes et messages en un clic
                  </p>
                </div>

                {!showWhatsAppInput ? (
                  /* DEUX GRANDS BOUTONS UNIQUEMENT */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppInput(true)}
                      className="py-3.5 px-4 rounded-xl border border-emerald-500/60 bg-emerald-500/15 hover:bg-emerald-500/25 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Check className="w-4 h-4 text-emerald-400" />
                      <span>✅ Oui, j'en ai un</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setWhatsappNumber('');
                        setShowWhatsAppInput(false);
                        setSubStepSocial(2);
                        setShowTikTokInput(false);
                      }}
                      className="py-3.5 px-4 rounded-xl border border-white/10 bg-[#181822] hover:bg-[#20202e] text-gray-300 hover:text-white text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>❌ Non, je n'en ai pas (Suivant)</span>
                    </button>
                  </div>
                ) : (
                  /* CHAMP AFFICHÉ UNIQUEMENT SI CLIC SUR OUI */
                  <div className="space-y-3 pt-1">
                    <label className="block text-xs font-semibold text-gray-300">
                      Renseignez votre numéro WhatsApp de contact direct :
                    </label>
                    <input
                      type="text"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+225 05 XX XX XX XX"
                      className="w-full bg-[#181822] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowTikTokInput(false);
                        setSubStepSocial(2);
                      }}
                      className="w-full py-2.5 rounded-xl bg-gold-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Valider et Suivant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 4.2 TIKTOK */}
            {subStepSocial === 2 && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-white/5 flex items-center justify-center mb-2">
                    <TikTokLogo size={28} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                    Question 2 sur 5
                  </span>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient mt-1">
                    Avez-vous un compte TikTok ?
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Partagez vos vidéos et coulisses d'ateliers avec votre audience
                  </p>
                </div>

                {!showTikTokInput ? (
                  /* DEUX GRANDS BOUTONS UNIQUEMENT */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowTikTokInput(true)}
                      className="py-3.5 px-4 rounded-xl border border-cyan-500/60 bg-cyan-500/15 hover:bg-cyan-500/25 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Check className="w-4 h-4 text-cyan-400" />
                      <span>✅ Oui, j'en ai un</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTikTokUrl('');
                        setShowTikTokInput(false);
                        setSubStepSocial(3);
                        setShowInstagramInput(false);
                      }}
                      className="py-3.5 px-4 rounded-xl border border-white/10 bg-[#181822] hover:bg-[#20202e] text-gray-300 hover:text-white text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>❌ Non, je n'en ai pas (Suivant)</span>
                    </button>
                  </div>
                ) : (
                  /* CHAMP AFFICHÉ UNIQUEMENT SI CLIC SUR OUI */
                  <div className="space-y-3 pt-1">
                    <label className="block text-xs font-semibold text-gray-300">
                      Collez votre lien ou nom d'utilisateur TikTok :
                    </label>
                    <input
                      type="text"
                      value={tikTokUrl}
                      onChange={(e) => setTikTokUrl(e.target.value)}
                      placeholder="https://tiktok.com/@votre_compte"
                      className="w-full bg-[#181822] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowInstagramInput(false);
                        setSubStepSocial(3);
                      }}
                      className="w-full py-2.5 rounded-xl bg-gold-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Valider et Suivant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 4.3 INSTAGRAM */}
            {subStepSocial === 3 && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-pink-500/10 flex items-center justify-center mb-2">
                    <InstagramLogo size={28} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                    Question 3 sur 5
                  </span>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient mt-1">
                    Avez-vous un compte Instagram ?
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Pour afficher votre galerie de photos et stories de luxe
                  </p>
                </div>

                {!showInstagramInput ? (
                  /* DEUX GRANDS BOUTONS UNIQUEMENT */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowInstagramInput(true)}
                      className="py-3.5 px-4 rounded-xl border border-pink-500/60 bg-pink-500/15 hover:bg-pink-500/25 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Check className="w-4 h-4 text-pink-400" />
                      <span>✅ Oui, j'en ai un</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setInstagramUrl('');
                        setShowInstagramInput(false);
                        setSubStepSocial(4);
                        setShowFacebookInput(false);
                      }}
                      className="py-3.5 px-4 rounded-xl border border-white/10 bg-[#181822] hover:bg-[#20202e] text-gray-300 hover:text-white text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>❌ Non, je n'en ai pas (Suivant)</span>
                    </button>
                  </div>
                ) : (
                  /* CHAMP AFFICHÉ UNIQUEMENT SI CLIC SUR OUI */
                  <div className="space-y-3 pt-1">
                    <label className="block text-xs font-semibold text-gray-300">
                      Collez votre lien ou nom d'utilisateur Instagram :
                    </label>
                    <input
                      type="text"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      placeholder="https://instagram.com/votre_marque"
                      className="w-full bg-[#181822] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowFacebookInput(false);
                        setSubStepSocial(4);
                      }}
                      className="w-full py-2.5 rounded-xl bg-gold-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Valider et Suivant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 4.4 FACEBOOK */}
            {subStepSocial === 4 && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-blue-500/10 flex items-center justify-center mb-2">
                    <FacebookLogo size={28} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                    Question 4 sur 5
                  </span>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient mt-1">
                    Avez-vous une page Facebook ?
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Pour rediriger vers votre communauté officielle
                  </p>
                </div>

                {!showFacebookInput ? (
                  /* DEUX GRANDS BOUTONS UNIQUEMENT */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowFacebookInput(true)}
                      className="py-3.5 px-4 rounded-xl border border-blue-500/60 bg-blue-500/15 hover:bg-blue-500/25 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Check className="w-4 h-4 text-blue-400" />
                      <span>✅ Oui, j'en ai une</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setFacebookUrl('');
                        setShowFacebookInput(false);
                        setSubStepSocial(5);
                        setShowOtherLinkInput(false);
                      }}
                      className="py-3.5 px-4 rounded-xl border border-white/10 bg-[#181822] hover:bg-[#20202e] text-gray-300 hover:text-white text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>❌ Non, je n'en ai pas (Suivant)</span>
                    </button>
                  </div>
                ) : (
                  /* CHAMP AFFICHÉ UNIQUEMENT SI CLIC SUR OUI */
                  <div className="space-y-3 pt-1">
                    <label className="block text-xs font-semibold text-gray-300">
                      Collez le lien de votre page Facebook :
                    </label>
                    <input
                      type="text"
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      placeholder="https://facebook.com/votre_page"
                      className="w-full bg-[#181822] border border-[#D4AF37]/50 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowOtherLinkInput(false);
                        setSubStepSocial(5);
                      }}
                      className="w-full py-2.5 rounded-xl bg-gold-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Valider et Suivant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 4.5 AUTRE SITE / LIEN */}
            {subStepSocial === 5 && (
              <div className="space-y-5">
                <div className="text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center mb-2">
                    <GoldenWebGlobe size={28} />
                  </div>
                  <span className="text-[11px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                    Question 5 sur 5
                  </span>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient mt-1">
                    Avez-vous un autre site web ou lien ?
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Site e-commerce, portfolio externe, chaîne YouTube, etc.
                  </p>
                </div>

                {!showOtherLinkInput ? (
                  /* DEUX GRANDS BOUTONS UNIQUEMENT */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowOtherLinkInput(true)}
                      className="py-3.5 px-4 rounded-xl border border-[#D4AF37] bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-white font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-md"
                    >
                      <Check className="w-4 h-4 text-[#D4AF37]" />
                      <span>✅ Oui, j'en ai un</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="py-3.5 px-4 rounded-xl border border-white/10 bg-[#181822] hover:bg-[#20202e] text-gray-300 hover:text-white text-xs transition-all flex items-center justify-center gap-1.5"
                    >
                      <span>❌ Non, je n'en ai pas (Suivant)</span>
                    </button>
                  </div>
                ) : (
                  /* FORMULAIRE D'AJOUT AFFICHÉ UNIQUEMENT SI CLIC SUR OUI */
                  <div className="space-y-3 pt-1">
                    <div className="p-3.5 bg-[#181822] rounded-xl border border-white/10 space-y-2">
                      <input
                        type="text"
                        value={otherLinkLabel}
                        onChange={(e) => setOtherLinkLabel(e.target.value)}
                        placeholder="Titre du lien (ex: Mon Site Portfolio Officiel)"
                        className="w-full bg-[#121217] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                        autoFocus
                      />
                      <input
                        type="url"
                        value={otherLinkUrl}
                        onChange={(e) => setOtherLinkUrl(e.target.value)}
                        placeholder="https://mon-domaine.com"
                        className="w-full bg-[#121217] border border-white/10 rounded-lg px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomLink}
                        className="w-full py-2 rounded-lg bg-[#D4AF37]/20 hover:bg-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Ajouter ce lien</span>
                      </button>
                    </div>

                    {customLinks.length > 0 && (
                      <div className="space-y-1.5 max-h-32 overflow-y-auto">
                        {customLinks.map((cl) => (
                          <div
                            key={cl.id}
                            className="flex items-center justify-between p-2 rounded-lg bg-[#181822] text-xs"
                          >
                            <span className="font-medium text-white truncate">{cl.label}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomLink(cl.id)}
                              className="text-red-400 hover:text-red-300 ml-2"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setStep(5)}
                      className="w-full py-2.5 rounded-xl bg-gold-gradient text-black font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <span>Terminer et Suivant</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            POP-UP ÉTAPE 5 : CATALOGUE PRODUITS OU UPSELL INTELLIGENT
           ======================================================== */}
        {step === 5 && (
          <div className="space-y-5 animate-fade-in">
            {/* SI VISITEUR NON CONNECTÉ : ÉCRAN OBLIGATOIRE DE CRÉATION DE COMPTE / CONNEXION POUR CONSERVER SA CARTE */}
            {!currentUser ? (
              <div className="space-y-4">
                <div className="text-center">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gold-gradient p-[1px] shadow-xl mb-3">
                    <div className="w-full h-full bg-[#121218] rounded-[15px] flex items-center justify-center">
                      <Sparkles className="w-7 h-7 text-[#D4AF37]" />
                    </div>
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold font-luxury text-gold-gradient leading-snug">
                    🎉 Votre carte digitale est prête !
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed mt-1.5 px-1 font-medium">
                    Pour sauvegarder, conserver et publier votre carte, veuillez créer votre compte ou vous connecter maintenant.
                  </p>
                </div>

                {/* Sélecteur Mode Inscription / Connexion */}
                <div className="flex items-center bg-[#181824] rounded-xl p-1 border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setVisitorAuthMode('register');
                      setVisitorAuthError('');
                    }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      visitorAuthMode === 'register'
                        ? 'bg-gold-gradient text-black shadow'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Créer mon Compte
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVisitorAuthMode('login');
                      setVisitorAuthError('');
                    }}
                    className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      visitorAuthMode === 'login'
                        ? 'bg-gold-gradient text-black shadow'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    J'ai déjà un compte
                  </button>
                </div>

                {visitorAuthSuccess && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <Check className="w-4 h-4 flex-shrink-0" />
                    <span>{visitorAuthSuccess}</span>
                  </div>
                )}

                {visitorAuthError && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs">
                    {visitorAuthError}
                  </div>
                )}

                <form onSubmit={handleVisitorAuthSubmit} className="space-y-3">
                  {visitorAuthMode === 'register' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1">
                        Nom ou Entreprise
                      </label>
                      <input
                        type="text"
                        value={visitorAuthName || displayName}
                        onChange={(e) => setVisitorAuthName(e.target.value)}
                        placeholder="Votre nom"
                        className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                        required
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Adresse Email
                    </label>
                    <input
                      type="email"
                      value={visitorAuthEmail}
                      onChange={(e) => setVisitorAuthEmail(e.target.value)}
                      placeholder="votre-nom@gmail.com"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1">
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      value={visitorAuthPassword}
                      onChange={(e) => setVisitorAuthPassword(e.target.value)}
                      placeholder="•••••••• (au moins 4 caractères)"
                      className="w-full bg-[#181824] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Check className="w-4 h-4" />
                    <span>Sauvegarder et Conserver ma Carte</span>
                  </button>
                </form>

                <div className="flex justify-between items-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(4);
                      setSubStepSocial(5);
                    }}
                    className="text-xs text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour aux réseaux</span>
                  </button>
                </div>
              </div>
            ) : isFreeTier ? (
              /* CAS UTILISATEUR GRATUIT (0 FCFA) : MESSAGE INTELLIGENT ET NON-BLOQUANT */
              <div className="space-y-5 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gold-gradient p-[1px] shadow-xl">
                  <div className="w-full h-full bg-[#121218] rounded-[15px] flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-[#D4AF37]" />
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold font-luxury text-gold-gradient">
                    {products.length > 0 ? '🔒 Vos produits sont sauvegardés !' : '✨ Votre carte gratuite est prête !'}
                  </h3>
                  <p className="text-xs text-gray-300 leading-relaxed mt-2.5 px-2">
                    {products.length > 0
                      ? `Vos ${products.length} produit(s) et photos Base64 sont conservés en toute sécurité dans la base de données. Mettez à niveau votre forfait (Pro ou Élite VIP) pour réactiver l'affichage de votre catalogue et la commande WhatsApp.`
                      : "Pour ajouter des photos et des prix de produits dans votre Mini-Boutique, débloquer la Coche Bleue Officielle ✔ et apparaître dans la Marketplace VIP avec un QR Code imprimable, passez à l'abonnement Pro (5 000 FCFA/mois) ou Élite VIP (10 000 FCFA/mois)."
                    }
                  </p>
                  {products.length > 0 && (
                    <div className="mt-3 p-3 rounded-xl bg-black/40 border border-amber-500/30 text-left max-h-36 overflow-y-auto space-y-1.5 scrollbar-none">
                      {products.map((p) => (
                        <div key={p.id} className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-0">
                          <span className="text-gray-200 font-medium truncate max-w-[180px]">{p.title}</span>
                          <span className="text-amber-400 font-mono text-[11px] font-bold">{p.price} FCFA</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveAllCardChanges();
                      onOpenPaymentModal('pro');
                      onClose();
                    }}
                    className="w-full py-3.5 px-4 rounded-xl font-semibold text-xs bg-gold-gradient text-black hover:opacity-95 shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Crown className="w-4 h-4" />
                    <span>💎 S'abonner maintenant (Mobile Money / WhatsApp)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFinishWizard}
                    className="w-full py-2.5 px-4 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 border border-white/10 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span>Fermer et voir ma carte gratuite ✕</span>
                  </button>
                </div>
              </div>
            ) : (
              /* CAS UTILISATEUR PRO OU ÉLITE VIP : GESTION DES PRODUITS */
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold font-luxury text-gold-gradient">
                      Mini-Boutique : Catalogue de Produits
                    </h3>
                    <p className="text-xs text-gray-400">
                      {isElite
                        ? 'Offre Élite VIP : Produits illimités • Jusqu\'à 5 images par article (Carrousel)'
                        : `Offre Pro : ${products.length}/5 produits • Jusqu'à 3 images par article`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isElite && products.length >= 5) {
                        setCatalogLimitError("⚠️ Limite de 5 produits atteinte pour l'offre Pro (5 000 FCFA). Passez à l'offre Élite VIP (10 000 FCFA) pour bénéficier d'un catalogue de produits illimités !");
                        return;
                      }
                      setCatalogLimitError('');
                      setShowAddProductForm(!showAddProductForm);
                      setNewProdImages([]);
                      setNewProdImageUrl('');
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/30 transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nouveau Produit</span>
                  </button>
                </div>

                {/* Message d'alerte limite de catalogue */}
                {catalogLimitError && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-center justify-between gap-2 animate-fade-in">
                    <span>{catalogLimitError}</span>
                    {!isElite && (
                      <button
                        type="button"
                        onClick={() => {
                          onOpenPaymentModal('elite');
                          onClose();
                        }}
                        className="px-2.5 py-1 rounded-lg bg-gold-gradient text-black font-bold text-[11px] flex-shrink-0 shadow"
                      >
                        Passer à Élite (10k)
                      </button>
                    )}
                  </div>
                )}

                {/* Formulaire ajout produit */}
                {showAddProductForm && (
                  <form onSubmit={handleAddProduct} className="bg-[#181822] p-4 rounded-2xl border border-[#D4AF37]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase text-[#D4AF37]">Ajouter un Article</h4>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Max {maxImagesPerProduct} photos ({isElite ? 'Élite VIP' : 'Pro'})
                      </span>
                    </div>

                    <div>
                      <input
                        type="text"
                        value={newProdTitle}
                        onChange={(e) => setNewProdTitle(e.target.value)}
                        placeholder="Nom du produit (Ex: Montre Chronographe)"
                        className="w-full bg-[#101015] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={newProdPrice}
                        onChange={(e) => setNewProdPrice(Number(e.target.value))}
                        placeholder="Prix en FCFA"
                        className="w-full bg-[#101015] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                        required
                      />
                    </div>

                    {/* Multi-Images Produit avec restriction stricte : 3 pour Pro, 5 pour Élite */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="block text-[11px] font-semibold text-gray-300">
                          Photos de l'article ({newProdImages.length} / {maxImagesPerProduct} max) :
                        </label>
                        <span className="text-[10px] text-[#D4AF37] font-semibold">
                          Format Carrousel
                        </span>
                      </div>

                      {newProdImages.length < maxImagesPerProduct && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <label className="cursor-pointer">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleProductImageUpload}
                              className="hidden"
                            />
                            <div className="w-full bg-[#101015] hover:bg-[#1f1f2a] border border-white/10 rounded-xl px-3 py-2 text-xs text-gray-300 flex items-center justify-center gap-1.5 text-center">
                              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>+ Importer depuis l'appareil</span>
                            </div>
                          </label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={newProdImageUrl}
                              onChange={(e) => setNewProdImageUrl(e.target.value)}
                              placeholder="Ou coller URL / Drive"
                              className="w-full bg-[#101015] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#D4AF37]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (newProdImageUrl.trim()) {
                                  handleAddImageUrl(newProdImageUrl);
                                  setNewProdImageUrl('');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-[#D4AF37]/20 text-[#D4AF37] text-xs font-bold border border-[#D4AF37]/40 hover:bg-[#D4AF37]/30"
                            >
                              Ajouter
                            </button>
                          </div>
                        </div>
                      )}

                      {newProdImages.length >= maxImagesPerProduct && (
                        <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs flex items-center justify-between gap-2 animate-fade-in">
                          <div className="flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                            <span>
                              {!isElite
                                ? "Limite atteinte : Passez à l'offre Élite pour ajouter jusqu'à 5 images."
                                : "Limite atteinte : Maximum de 5 images par produit atteinte pour l'offre Élite."}
                            </span>
                          </div>
                          {!isElite && (
                            <button
                              type="button"
                              onClick={() => {
                                onOpenPaymentModal('elite');
                                onClose();
                              }}
                              className="px-2.5 py-1 rounded-lg bg-gold-gradient text-black font-bold text-[10px] flex-shrink-0 shadow"
                            >
                              Passer à Élite (10k)
                            </button>
                          )}
                        </div>
                      )}

                      {/* Liste miniature des photos ajoutées */}
                      {newProdImages.length > 0 && (
                        <div className="flex items-center gap-2 flex-wrap p-2 bg-black/40 rounded-xl border border-white/10">
                          {newProdImages.map((img, idx) => (
                            <div key={idx} className="relative group w-12 h-12 rounded-lg overflow-hidden border border-[#D4AF37]/40">
                              <img src={img} alt="" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                onClick={() => handleRemoveProdImage(idx)}
                                className="absolute top-0 right-0 bg-red-600/90 text-white w-4 h-4 rounded-bl flex items-center justify-center text-[10px]"
                                title="Supprimer cette image"
                              >
                                ✕
                              </button>
                              <span className="absolute bottom-0 left-0 bg-black/80 text-[8px] text-[#D4AF37] px-1 font-mono">
                                {idx + 1}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <input
                      type="text"
                      value={newProdShortDesc}
                      onChange={(e) => setNewProdShortDesc(e.target.value)}
                      placeholder="Description courte (1 phrase)"
                      className="w-full bg-[#101015] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <textarea
                      value={newProdFullDesc}
                      onChange={(e) => setNewProdFullDesc(e.target.value)}
                      placeholder="Description détaillée (matériaux, garantie, livraison...)"
                      rows={2}
                      className="w-full bg-[#101015] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                    />
                    <div className="flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddProductForm(false)}
                        className="px-3 py-1.5 text-xs text-gray-400 hover:text-white"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold bg-gold-gradient text-black rounded-lg shadow-sm"
                      >
                        Enregistrer l'article
                      </button>
                    </div>
                  </form>
                )}

                {/* Liste des produits existants */}
                <div className="space-y-2 max-h-56 overflow-y-auto">
                  {products.length === 0 ? (
                    <div className="text-center py-6 border border-dashed border-white/10 rounded-2xl text-xs text-gray-400">
                      Aucun produit dans votre catalogue. Cliquez sur "Nouveau Produit" pour en ajouter.
                    </div>
                  ) : (
                    products.map((p) => (
                      <div
                        key={p.id}
                        className="p-3 bg-[#181822] rounded-xl border border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt=""
                              className="w-10 h-10 rounded-lg object-cover border border-white/10"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-black/40 flex items-center justify-center">
                              <ImageIcon className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <h5 className="text-xs font-semibold text-white line-clamp-1">{p.title}</h5>
                            <p className="text-[11px] font-mono text-[#D4AF37]">
                              {p.price.toLocaleString('fr-FR')} FCFA
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id)}
                          className="text-gray-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(4);
                      setSubStepSocial(5);
                    }}
                    className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Retour</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleFinishWizard}
                    className="px-6 py-2.5 rounded-xl text-xs font-semibold bg-gold-gradient text-black hover:opacity-95 shadow-md flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Enregistrer ma Carte</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
