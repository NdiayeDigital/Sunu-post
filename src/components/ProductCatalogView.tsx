import React, { useState, useRef, useEffect } from 'react';
import {
  Package,
  Plus,
  Camera,
  Sparkles,
  Smartphone,
  Share2,
  Copy,
  Check,
  Trash2,
  Tag,
  DollarSign,
  Search,
  Filter,
  Flame,
  ArrowRight,
  Store,
  Layers,
  RefreshCw,
  Zap,
  MessageCircle,
  ExternalLink,
  X
} from 'lucide-react';
import { ProductItem, GeneratedProductCopy, BusinessProfile } from '../types';
import { offlineStorage } from '../utils/offlineStorage';
import { StatusStoryGeneratorModal } from './StatusStoryGeneratorModal';
import { safeFetchJson } from '../utils/safeFetch';

export interface GeneratedAiKit {
  hook3s: string;
  wolofSnippet: string;
  wolofTranslation: string;
  statusWhatsApp: string;
  tiktokScript: string;
  salesArguments: string[];
  refinedDescription: string;
  callToAction: string;
}

interface ProductCatalogViewProps {
  profile: BusinessProfile | null;
  onNavigateToTab?: (tab: string) => void;
}

export const ProductCatalogView: React.FC<ProductCatalogViewProps> = ({
  profile,
  onNavigateToTab
}) => {
  const [products, setProducts] = useState<ProductItem[]>(() => {
    return offlineStorage.getProducts();
  });

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeStoryProduct, setActiveStoryProduct] = useState<ProductItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form State
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('Mode & Vêtements');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdPromo, setNewProdPromo] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdBadge, setNewProdBadge] = useState('🔥 NOUVEAUTÉ');
  const [newProdPhoto, setNewProdPhoto] = useState<string | null>(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [generatedAiKit, setGeneratedAiKit] = useState<GeneratedAiKit | null>(null);

  // Standalone AI Kit inspector for existing products
  const [inspectingAiProduct, setInspectingAiProduct] = useState<ProductItem | null>(null);
  const [inspectingAiKit, setInspectingAiKit] = useState<GeneratedAiKit | null>(null);
  const [isGeneratingModalAi, setIsGeneratingModalAi] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync to offline cache
  useEffect(() => {
    offlineStorage.saveProducts(products);
  }, [products]);

  const categories = [
    'all',
    'Mode & Vêtements',
    'Restauration & Plats',
    'Cosmétiques & Soins',
    'Chaussures & Accessoires',
    'Services & Prestations'
  ];

  const filteredProducts = products.filter(p => {
    const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  // Photo upload handling
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setNewProdPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // 1-Click AI Generation of descriptions and ready-to-post messages with Gemini Backend
  const handleGenerateProductCopy = async () => {
    const nameToUse = newProdName.trim() || 'Modèle Tendance Dakar';
    if (!newProdName.trim()) {
      setNewProdName(nameToUse);
    }

    setIsGeneratingAI(true);
    const priceNum = parseInt(newProdPrice) || 18000;
    const promoNum = newProdPromo ? parseInt(newProdPromo) : undefined;
    const formattedPrice = (promoNum || priceNum).toLocaleString('fr-FR') + ' FCFA';

    try {
      const json = await safeFetchJson('/api/ai/generate-product-copies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: nameToUse,
          category: newProdCat,
          price: priceNum,
          promoPrice: promoNum,
          description: newProdDesc,
          businessName: profile?.businessName || 'Notre Boutique',
          location: profile?.neighborhood || 'Dakar'
        })
      });

      if (json.success && json.data) {
        setGeneratedAiKit(json.data);
        if (json.data.refinedDescription) {
          setNewProdDesc(json.data.refinedDescription);
        }
        setIsGeneratingAI(false);
        return;
      }
    } catch (err) {
      console.warn('Backend AI generation fallback:', err);
    }

    // High quality cultural fallback
    const fallbackKit: GeneratedAiKit = {
      hook3s: `🚨 Ne passez pas à côté : ${nameToUse} est enfin disponible chez ${profile?.businessName || 'notre boutique'} !`,
      wolofSnippet: `Li mome xaliss bi jar nako, qualité bu wóor tey yor boppam la !`,
      wolofTranslation: `Celui-ci vaut vraiment chaque franc dépensé, c'est de la vraie qualité durable !`,
      statusWhatsApp: `✨ *NOUVEL ARRIVAGE — ${nameToUse.toUpperCase()}*\n\nPour ceux qui recherchent le prestige et la durabilité à Dakar.\n\n🏷️ *Prix : ${formattedPrice}*\n🛵 Livraison rapide partout à Dakar et régions\n✅ Vérifiez le produit devant le livreur avant de payer (Wave / Espèces)\n\n📲 Répondez directement à ce statut pour commander !`,
      tiktokScript: `0:00-0:03 : Plan serré direct sur le produit. « Arrêtez d'acheter n'importe quoi sans tester ! »\n0:04-0:15 : Montrez les finitions réelles en gros plan.\n0:16-0:25 : « Prix net : ${formattedPrice}. Écris "COMMANDE" pour être livré aujourd'hui ! »`,
      salesArguments: [
        `Matière première et finitions haut de gamme sélectionnées`,
        `Droit d'ouvrir et vérifier le colis avant de finaliser le paiement Wave`,
        `Livraison express le jour même partout à Dakar`
      ],
      refinedDescription: `${nameToUse} allie confort, esthétique et durabilité. Idéal pour vos sorties et votre quotidien, sélectionné avec soin pour les clients exigeants.`,
      callToAction: `Répondez directement à ce message avec votre adresse pour réserver votre commande !`
    };

    setGeneratedAiKit(fallbackKit);
    setNewProdDesc(fallbackKit.refinedDescription);
    setIsGeneratingAI(false);
  };

  // Open standalone AI Kit for an existing product
  const handleOpenAiKitForProduct = async (product: ProductItem) => {
    setInspectingAiProduct(product);
    setIsGeneratingModalAi(true);

    const priceNum = product.promoPriceXof || product.priceXof;
    const formattedPrice = priceNum.toLocaleString('fr-FR') + ' FCFA';

    try {
      const json = await safeFetchJson('/api/ai/generate-product-copies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: product.name,
          category: product.category,
          price: product.priceXof,
          promoPrice: product.promoPriceXof,
          description: product.description,
          businessName: profile?.businessName || 'Notre Boutique',
          location: profile?.neighborhood || 'Dakar'
        })
      });

      if (json.success && json.data) {
        setInspectingAiKit(json.data);
        setIsGeneratingModalAi(false);
        return;
      }
    } catch (err) {
      console.warn('Error generating AI kit for product:', err);
    }

    // High quality cultural fallback
    setInspectingAiKit({
      hook3s: `🚨 Ne passez pas à côté : ${product.name} est enfin disponible chez ${profile?.businessName || 'notre boutique'} !`,
      wolofSnippet: `Li mome xaliss bi jar nako, qualité bu wóor tey yor boppam la !`,
      wolofTranslation: `Celui-ci vaut vraiment chaque franc dépensé, c'est de la vraie qualité !`,
      statusWhatsApp: `✨ *NOUVEL ARRIVAGE — ${product.name.toUpperCase()}*\n\n${product.description}\n\n🏷️ *Prix : ${formattedPrice}*\n🛵 Livraison rapide partout à Dakar et régions\n✅ Vérifiez le produit devant le livreur avant de payer (Wave / Espèces)\n\n📲 Répondez directement à ce statut pour commander !`,
      tiktokScript: `0:00-0:03 : Plan serré direct sur ${product.name}. « Arrêtez d'acheter n'importe quoi sans tester ! »\n0:04-0:15 : Montrez les finitions réelles en gros plan.\n0:16-0:25 : « Prix net : ${formattedPrice}. Écris "COMMANDE" pour être livré aujourd'hui ! »`,
      salesArguments: [
        `Matière première et finitions haut de gamme sélectionnées`,
        `Droit d'ouvrir et vérifier le colis avant de finaliser le paiement Wave`,
        `Livraison express le jour même partout à Dakar`
      ],
      refinedDescription: product.description,
      callToAction: `Répondez directement à ce message avec votre adresse pour réserver votre commande !`
    });
    setIsGeneratingModalAi(false);
  };

  // Save new product
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName.trim()) return;

    const priceNum = parseInt(newProdPrice) || 0;
    const promoNum = newProdPromo ? parseInt(newProdPromo) : undefined;
    const priceDisplay = promoNum
      ? `${promoNum.toLocaleString('fr-FR')} FCFA`
      : `${priceNum.toLocaleString('fr-FR')} FCFA`;

    const generatedCopies: GeneratedProductCopy[] = [
      {
        id: `copy_${Date.now()}`,
        type: 'WHATSAPP_PROMO',
        title: `Offre ${newProdName}`,
        hook: `✨ Disponible dès aujourd'hui chez ${profile?.businessName || 'notre boutique'} !`,
        body: `🇸🇳 *${newProdName.toUpperCase()}*\n\n${newProdDesc || 'Qualité garantie et disponible immédiatement.'}\n\n🏷️ *Prix : ${priceDisplay}*\n🛵 Livraison rapide à Dakar et régions\n💳 Paiement Wave direct accepté`,
        callToAction: 'Écrivez-nous sur WhatsApp pour réserver votre commande',
        priceFormatted: priceDisplay,
        hashtags: ['#Sénégal', '#DakarVente', `#${newProdCat.split(' ')[0]}`],
        createdAt: new Date().toISOString()
      }
    ];

    const newProduct: ProductItem = {
      id: `prod_${Date.now()}`,
      userId: profile?.userId || 'usr_fatou_01',
      name: newProdName.trim(),
      category: newProdCat,
      priceXof: priceNum,
      promoPriceXof: promoNum,
      description: newProdDesc.trim() || 'Article disponible en boutique.',
      photoUrl: newProdPhoto || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      stockStatus: 'IN_STOCK',
      badgeTag: newProdBadge,
      copies: generatedCopies,
      createdAt: new Date().toISOString()
    };

    setProducts(prev => [newProduct, ...prev]);
    setShowAddModal(false);

    // Reset Form
    setNewProdName('');
    setNewProdPrice('');
    setNewProdPromo('');
    setNewProdDesc('');
    setNewProdPhoto(null);
  };

  // Copy Post
  const handleCopyPost = (product: ProductItem) => {
    const copy = product.copies?.[0];
    const text = copy
      ? `${copy.body}\n\n👉 ${copy.callToAction}\n📱 WhatsApp : ${profile?.whatsappNumber || '+221 77 000 00 00'}`
      : `🇸🇳 *${product.name.toUpperCase()}*\n\n${product.description}\n\n🏷️ *Prix : ${product.priceXof.toLocaleString('fr-FR')} FCFA*\n📱 Commander sur WhatsApp : ${profile?.whatsappNumber || '+221 77 000 00 00'}`;

    navigator.clipboard.writeText(text);
    setCopiedId(product.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Share direct WhatsApp
  const handleShareProductWhatsApp = (product: ProductItem) => {
    const text = `🇸🇳 *${product.name.toUpperCase()}*\n\n${product.description}\n\n🏷️ *Prix : ${product.priceXof.toLocaleString('fr-FR')} FCFA*\n\n👉 *Commander sur WhatsApp :*\n📱 ${profile?.whatsappNumber || '+221 77 000 00 00'}\n📍 ${profile?.neighborhood || 'Dakar, Sénégal'}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  // Delete product
  const handleDeleteProduct = (id: string) => {
    if (confirm('Supprimer ce produit de votre catalogue ?')) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner Header */}
      <div className="bg-linear-to-r from-slate-900 via-emerald-950 to-slate-900 rounded-3xl p-6 text-white border border-emerald-500/30 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Package className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Catalogue Produits & Photos
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Importez vos vrais articles et générez automatiquement des publications vendeuses et des visuels Statuts 9:16 en 1 clic.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm shadow-lg shadow-emerald-950/40 transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Ajouter un Produit</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition border cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat === 'all' ? 'Tous les produits' : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Rechercher un produit..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-hidden"
          />
        </div>
      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-3">
          <Package className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">Aucun produit dans cette catégorie</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Cliquez sur « Ajouter un Produit » pour importer votre première photo et générer vos posts.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter maintenant</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map(prod => (
            <div
              key={prod.id}
              className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              {/* Product Photo with Badge */}
              <div className="relative aspect-4/3 w-full bg-slate-100 overflow-hidden group">
                <img
                  src={prod.photoUrl}
                  alt={`Photo officielle du produit : ${prod.name} (${prod.category})`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold">
                  {prod.category}
                </div>

                {prod.badgeTag && (
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black shadow-xs">
                    {prod.badgeTag}
                  </div>
                )}

                {/* Price Sticker bottom */}
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-lg">
                  {prod.promoPriceXof ? (
                    <div className="text-right">
                      <span className="line-through text-[10px] text-emerald-200 mr-1.5">
                        {prod.priceXof.toLocaleString('fr-FR')} F
                      </span>
                      <span>{prod.promoPriceXof.toLocaleString('fr-FR')} FCFA</span>
                    </div>
                  ) : (
                    <span>{prod.priceXof.toLocaleString('fr-FR')} FCFA</span>
                  )}
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-tight">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {prod.description}
                  </p>
                </div>

                {/* Actions Grid */}
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  {/* AI Copy & Marketing Kit Button */}
                  <button
                    onClick={() => handleOpenAiKitForProduct(prod)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>⚡ Accroches & Textes IA</span>
                  </button>

                  {/* Primary 1-Click Story Studio Generator */}
                  <button
                    onClick={() => setActiveStoryProduct(prod)}
                    className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-linear-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Créer Visuel Statut 9:16</span>
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Copy text */}
                    <button
                      onClick={() => handleCopyPost(prod)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition cursor-pointer"
                    >
                      {copiedId === prod.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-bold">Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                          <span>Copier le texte</span>
                        </>
                      )}
                    </button>

                    {/* Direct WhatsApp Share */}
                    <button
                      onClick={() => handleShareProductWhatsApp(prod)}
                      className="p-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"
                      title="Partager sur WhatsApp"
                    >
                      <Share2 className="w-4 h-4" />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDeleteProduct(prod.id)}
                      className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl my-auto text-slate-900 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Ajouter un Produit au Catalogue</h3>
                  <p className="text-xs text-slate-500">Importez une photo et générez votre texte de vente</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3.5 text-xs">
              {/* Photo selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Photo de l’article / prestation <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handlePhotoSelect}
                  accept="image/*"
                  className="hidden"
                />

                {newProdPhoto ? (
                  <div className="relative aspect-16/9 rounded-2xl overflow-hidden border border-slate-200">
                    <img
                      src={newProdPhoto}
                      alt={`Aperçu photographique du produit ${newProdName ? newProdName : 'en cours d\'ajout'}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => setNewProdPhoto(null)}
                      className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-black/70 text-white text-[10px] font-bold hover:bg-black cursor-pointer"
                    >
                      Changer photo
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-4 rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50 flex flex-col items-center justify-center gap-1.5 text-slate-600 hover:text-emerald-700 transition cursor-pointer"
                  >
                    <Camera className="w-6 h-6 text-emerald-600" />
                    <span className="font-bold text-xs">Sélectionner ou prendre une photo</span>
                    <span className="text-[10px] text-slate-400">JPG, PNG ou capture smartphone</span>
                  </button>
                )}
              </div>

              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom du produit / modèle <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={e => setNewProdName(e.target.value)}
                  placeholder="Ex: Robe Bazin Getzner Brodé"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs"
                />
              </div>

              {/* Category & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Catégorie</label>
                  <select
                    value={newProdCat}
                    onChange={e => setNewProdCat(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs"
                  >
                    <option value="Mode & Vêtements">Mode & Vêtements</option>
                    <option value="Restauration & Plats">Restauration & Plats</option>
                    <option value="Cosmétiques & Soins">Cosmétiques & Soins</option>
                    <option value="Chaussures & Accessoires">Chaussures & Accessoires</option>
                    <option value="Services & Prestations">Services & Prestations</option>
                    <option value="Autre">Autre Commerce</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Badge d'accroche</label>
                  <select
                    value={newProdBadge}
                    onChange={e => setNewProdBadge(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs"
                  >
                    <option value="🔥 NOUVEAUTÉ">🔥 NOUVEAUTÉ</option>
                    <option value="⚡ VENTE FLASH">⚡ VENTE FLASH</option>
                    <option value="✨ BEST-SELLER">✨ BEST-SELLER</option>
                    <option value="🇸🇳 100% SÉNÉGALAIS">🇸🇳 100% SÉNÉGALAIS</option>
                    <option value="📦 STOCK LIMITÉ">📦 STOCK LIMITÉ</option>
                  </select>
                </div>
              </div>

              {/* Prices */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix Normal (FCFA) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(e.target.value)}
                    placeholder="Ex: 25000"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix Promo (Optionnel)
                  </label>
                  <input
                    type="number"
                    value={newProdPromo}
                    onChange={e => setNewProdPromo(e.target.value)}
                    placeholder="Ex: 19900"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs text-emerald-700 font-semibold"
                  />
                </div>
              </div>

              {/* Description & 1-Click AI Generator */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">Description commerciale</label>
                  <button
                    type="button"
                    onClick={handleGenerateProductCopy}
                    disabled={isGeneratingAI}
                    className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    {isGeneratingAI ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                        <span>Génération Gemini IA...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>✨ Générer avec l’IA</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={newProdDesc}
                  onChange={e => setNewProdDesc(e.target.value)}
                  placeholder="Décrivez brièvement le produit ou cliquez sur 'Générer avec l'IA'..."
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-hidden text-xs"
                />
              </div>

              {/* Rich AI Generated Kit Preview */}
              {generatedAiKit && (
                <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black uppercase text-amber-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      Kit de Vente IA (Marché Sénégal)
                    </span>
                    <span className="text-[10px] bg-amber-200/80 text-amber-900 font-bold px-2 py-0.5 rounded-full">
                      Gemini IA
                    </span>
                  </div>

                  {/* Hook */}
                  <div className="bg-white p-2.5 rounded-xl border border-amber-200/60">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-0.5">
                      <span>Accroche 3 secondes :</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedAiKit.hook3s);
                          setCopiedId('kit_hook');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-amber-800 hover:text-amber-950 font-bold cursor-pointer"
                      >
                        {copiedId === 'kit_hook' ? 'Copié !' : 'Copier'}
                      </button>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 italic">« {generatedAiKit.hook3s} »</p>
                  </div>

                  {/* Wolof Touch */}
                  <div className="bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                    <div className="flex items-center justify-between text-[10px] font-bold text-emerald-800 mb-0.5">
                      <span>Touche Wolof Sniper :</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedAiKit.wolofSnippet);
                          setCopiedId('kit_wolof');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-emerald-800 hover:text-emerald-950 font-bold cursor-pointer"
                      >
                        {copiedId === 'kit_wolof' ? 'Copié !' : 'Copier'}
                      </button>
                    </div>
                    <p className="text-xs font-bold text-emerald-950">« {generatedAiKit.wolofSnippet} »</p>
                    <p className="text-[10px] text-emerald-700 italic mt-0.5">({generatedAiKit.wolofTranslation})</p>
                  </div>

                  {/* WhatsApp Status Post */}
                  <div className="bg-white p-2.5 rounded-xl border border-amber-200/60">
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-500 mb-1">
                      <span>Format Statut WhatsApp :</span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(generatedAiKit.statusWhatsApp);
                          setCopiedId('kit_wa');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-amber-800 hover:text-amber-950 font-bold cursor-pointer"
                      >
                        {copiedId === 'kit_wa' ? 'Copié !' : 'Copier texte'}
                      </button>
                    </div>
                    <p className="text-[11px] font-mono whitespace-pre-line text-slate-800 bg-slate-50 p-2 rounded-lg leading-relaxed">
                      {generatedAiKit.statusWhatsApp}
                    </p>
                  </div>
                </div>
              )}

              {/* Submit / Cancel Buttons */}
              <div className="flex gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-700/20 cursor-pointer"
                >
                  Enregistrer le Produit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Standalone Marketing Kit Modal for Existing Products */}
      {inspectingAiProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full p-5 sm:p-6 space-y-4 shadow-2xl my-auto text-slate-900 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-base text-slate-900">
                    Kit de Vente IA & Accroches Sénégalaises
                  </h3>
                  <p className="text-xs text-slate-500">
                    {inspectingAiProduct.name} • {(inspectingAiProduct.promoPriceXof || inspectingAiProduct.priceXof).toLocaleString('fr-FR')} FCFA
                  </p>
                </div>
              </div>
              <button
                onClick={() => setInspectingAiProduct(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isGeneratingModalAi ? (
              <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                <RefreshCw className="w-8 h-8 text-amber-600 animate-spin" />
                <div>
                  <p className="font-bold text-sm text-slate-800">Génération par Gemini IA en direct...</p>
                  <p className="text-xs text-slate-500">Formulation des accroches en Wolof, prix en FCFA et script WhatsApp</p>
                </div>
              </div>
            ) : inspectingAiKit ? (
              <div className="space-y-4 text-xs">
                {/* Hook */}
                <div className="p-3.5 rounded-2xl bg-amber-50/90 border border-amber-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[11px] text-amber-900 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      Accroche 3 Secondes (Attention Maximale)
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inspectingAiKit.hook3s);
                        setCopiedId('insp_hook');
                        setTimeout(() => setCopiedId(null), 2000);
                      }}
                      className="text-amber-800 hover:text-amber-950 font-bold cursor-pointer"
                    >
                      {copiedId === 'insp_hook' ? 'Copié !' : 'Copier'}
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 italic">« {inspectingAiKit.hook3s} »</p>
                </div>

                {/* Wolof Touch */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[11px] text-emerald-950 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                      Touche Wolof Sniper (Proximité & Confiance)
                    </span>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(inspectingAiKit.wolofSnippet);
                        setCopiedId('insp_wolof');
                        setTimeout(() => setCopiedId(null), 2000);
                      }}
                      className="text-emerald-800 hover:text-emerald-950 font-bold cursor-pointer"
                    >
                      {copiedId === 'insp_wolof' ? 'Copié !' : 'Copier'}
                    </button>
                  </div>
                  <p className="text-sm font-black text-emerald-950">« {inspectingAiKit.wolofSnippet} »</p>
                  <p className="text-xs text-emerald-700 italic">Traduction : {inspectingAiKit.wolofTranslation}</p>
                </div>

                {/* WhatsApp Status Ready */}
                <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase tracking-wider text-[11px] text-slate-700 flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                      Statut WhatsApp Complet (Format 9:16)
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(inspectingAiKit.statusWhatsApp);
                          setCopiedId('insp_wa');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
                      >
                        {copiedId === 'insp_wa' ? 'Copié !' : 'Copier le texte'}
                      </button>
                    </div>
                  </div>
                  <pre className="text-xs font-sans whitespace-pre-wrap text-slate-800 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
                    {inspectingAiKit.statusWhatsApp}
                  </pre>
                  <div className="pt-1 flex gap-2">
                    <button
                      onClick={() => {
                        const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(inspectingAiKit.statusWhatsApp)}`;
                        window.open(url, '_blank');
                      }}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Ouvrir sur WhatsApp</span>
                    </button>
                  </div>
                </div>

                {/* TikTok / Reel Script */}
                {inspectingAiKit.tiktokScript && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold uppercase tracking-wider text-[11px] text-slate-700 flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-slate-600" />
                        Script TikTok / Reel 9:16 (18-25s)
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(inspectingAiKit.tiktokScript);
                          setCopiedId('insp_tt');
                          setTimeout(() => setCopiedId(null), 2000);
                        }}
                        className="text-slate-600 hover:text-slate-900 font-bold cursor-pointer"
                      >
                        {copiedId === 'insp_tt' ? 'Copié !' : 'Copier'}
                      </button>
                    </div>
                    <pre className="text-xs font-sans whitespace-pre-wrap text-slate-800 leading-relaxed">
                      {inspectingAiKit.tiktokScript}
                    </pre>
                  </div>
                )}

                {/* Sales Arguments */}
                {inspectingAiKit.salesArguments?.length > 0 && (
                  <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1.5">
                    <span className="font-bold uppercase tracking-wider text-[11px] text-blue-900 block">
                      Arguments Clés de Closing & Vente
                    </span>
                    <ul className="space-y-1 text-slate-800">
                      {inspectingAiKit.salesArguments.map((arg, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span>{arg}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setInspectingAiProduct(null)}
                    className="py-2.5 px-5 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-900 cursor-pointer"
                  >
                    Fermer
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Story 9:16 Studio Modal */}
      {activeStoryProduct && (
        <StatusStoryGeneratorModal
          product={activeStoryProduct}
          profile={profile}
          onClose={() => setActiveStoryProduct(null)}
        />
      )}
    </div>
  );
};
