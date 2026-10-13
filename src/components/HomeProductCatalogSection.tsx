import React, { useState, useRef, useEffect } from 'react';
import {
  Package,
  Plus,
  Sparkles,
  Smartphone,
  Share2,
  Copy,
  CheckCircle2,
  Camera,
  ArrowRight,
  Flame,
  X,
  RefreshCw,
  Eye,
  ShoppingBag
} from 'lucide-react';
import { ProductItem, BusinessProfile, ContentIdea } from '../types';
import { offlineStorage } from '../utils/offlineStorage';
import { StatusStoryGeneratorModal } from './StatusStoryGeneratorModal';
import { safeFetchJson } from '../utils/safeFetch';

interface HomeProductCatalogSectionProps {
  profile: BusinessProfile | null;
  onNavigateToCatalog: () => void;
  onAction?: (ideaId: string, actionType: string, details?: string) => Promise<void>;
}

export const HomeProductCatalogSection: React.FC<HomeProductCatalogSectionProps> = ({
  profile,
  onNavigateToCatalog,
  onAction
}) => {
  const [products, setProducts] = useState<ProductItem[]>(() => {
    return offlineStorage.getProducts();
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [activeStoryProduct, setActiveStoryProduct] = useState<ProductItem | null>(null);
  const [activePostProduct, setActivePostProduct] = useState<{ product: ProductItem; postText: string } | null>(null);
  const [copiedPost, setCopiedPost] = useState(false);

  // Form state for adding a product
  const [prodName, setProdName] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodPromo, setProdPromo] = useState('');
  const [prodCat, setProdCat] = useState('Mode & Vêtements');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPhoto, setProdPhoto] = useState<string | null>(null);
  const [isGeneratingDesc, setIsGeneratingDesc] = useState(false);
  const [generatedPostPreview, setGeneratedPostPreview] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep offline cache synced
  useEffect(() => {
    offlineStorage.saveProducts(products);
  }, [products]);

  const businessName = profile?.businessName || 'Notre Boutique';
  const whatsapp = profile?.whatsappNumber || '+221 77 000 00 00';
  const neighborhood = profile?.neighborhood || 'Dakar, Sénégal';

  // Handle photo file selection
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setProdPhoto(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Generate AI Description
  const handleGenerateAiDescription = async () => {
    const name = prodName.trim() || 'Mon Produit';
    const priceNum = parseInt(prodPrice) || 15000;
    const promoNum = prodPromo ? parseInt(prodPromo) : undefined;
    setIsGeneratingDesc(true);

    try {
      const json = await safeFetchJson('/api/ai/generate-product-copies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: name,
          category: prodCat,
          price: priceNum,
          promoPrice: promoNum,
          description: prodDesc,
          businessName,
          location: neighborhood
        })
      });

      if (json.success && json.data) {
        if (json.data.refinedDescription) {
          setProdDesc(json.data.refinedDescription);
        }
        if (json.data.statusWhatsApp) {
          setGeneratedPostPreview(json.data.statusWhatsApp);
        }
        setIsGeneratingDesc(false);
        return;
      }
    } catch (e) {
      console.warn('AI description fallback triggered:', e);
    }

    // High quality intelligent fallback
    const priceFormatted = (promoNum || priceNum).toLocaleString('fr-FR') + ' FCFA';
    const smartDesc = `${name} sélectionné avec soin par ${businessName}. Finition irréprochable, style tendance et durabilité garantie pour votre quotidien à Dakar.`;
    const smartPost = `✨ *DISPONIBLE CHEZ ${businessName.toUpperCase()} !*\n\n🔥 *${name}*\n${smartDesc}\n\n🏷️ *Prix : ${priceFormatted}* ${promoNum ? '(Offre spéciale temporaire !)' : ''}\n📍 Lieu : ${neighborhood}\n🛵 Livraison rapide partout à Dakar et régions\n✅ Possibilité d'ouvrir et vérifier le colis devant le livreur\n\n👉 *Commandez maintenant par WhatsApp au ${whatsapp}*`;

    setProdDesc(smartDesc);
    setGeneratedPostPreview(smartPost);
    setIsGeneratingDesc(false);
  };

  // Generate Post for a specific product
  const handleGeneratePostForProduct = (product: ProductItem) => {
    const priceNum = product.promoPriceXof || product.priceXof;
    const formattedPrice = priceNum.toLocaleString('fr-FR') + ' FCFA';
    const postText = `🛍️ *NOUVEL ARRIVAGE CHEZ ${businessName.toUpperCase()}*\n\n✨ *${product.name}*\n${product.description}\n\n🏷️ *Prix : ${formattedPrice}*${product.promoPriceXof ? ' (Prix promo du moment !)' : ''}\n\n🛵 *Livraison express le jour même partout à Dakar*\n✅ *Paiement sécurisé par Wave ou espèces à la livraison*\n\n📲 *Pour commander, écrivez-nous directement sur WhatsApp :*\n👉 https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Bonjour ${businessName}, je souhaite commander : ${product.name} (${formattedPrice})`)}\n\n📍 *Boutique : ${businessName} (${neighborhood})*`;

    setActivePostProduct({ product, postText });
  };

  // Save New Product
  const handleSaveProduct = () => {
    if (!prodName.trim()) {
      alert('Veuillez entrer le nom du produit.');
      return;
    }
    const priceNum = parseInt(prodPrice) || 10000;
    const promoNum = prodPromo ? parseInt(prodPromo) : undefined;

    const newProduct: ProductItem = {
      id: `prod_${Date.now()}`,
      userId: profile?.userId || 'usr_merchant_current',
      name: prodName.trim(),
      category: prodCat,
      priceXof: priceNum,
      promoPriceXof: promoNum,
      description: prodDesc.trim() || `${prodName.trim()} disponible chez ${businessName}. Qualité garantie et livraison rapide.`,
      photoUrl: prodPhoto || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
      stockStatus: 'IN_STOCK',
      badge: promoNum ? '⚡ PROMO' : '🔥 NOUVEAU',
      createdAt: new Date().toISOString()
    };

    const updated = [newProduct, ...products];
    setProducts(updated);
    offlineStorage.saveProducts(updated);

    // Reset Form
    setProdName('');
    setProdPrice('');
    setProdPromo('');
    setProdDesc('');
    setProdPhoto(null);
    setGeneratedPostPreview(null);
    setShowAddModal(false);
  };

  // Copy Post
  const handleCopyPostText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2500);
      if (onAction && activePostProduct) {
        onAction(activePostProduct.product.id, 'COPY_PRODUCT_POST', `Post généré pour ${activePostProduct.product.name}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Share to WhatsApp
  const handleShareToWhatsApp = (text: string) => {
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-6">
      {/* 1. Header with Title & Action Buttons */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-100 text-amber-800">
              <Package className="w-5 h-5" />
            </span>
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                Gestion de vos Ventes & Vitrine
              </div>
              <h2 className="font-bold text-slate-900 text-base sm:text-lg">
                Mon Catalogue & Assistant Vente IA
              </h2>
            </div>
          </div>
          <p className="text-xs text-slate-500 font-normal max-w-2xl">
            Mettez vos produits en vente : ajoutez vos photos et prix. Notre IA vous propose une description vendeuse pour le marché sénégalais et génère immédiatement votre post de vente WhatsApp prêt à publier !
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 rounded-xl bg-[#c85b28] hover:bg-[#b24f21] text-white font-bold text-xs flex items-center gap-2 shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un Produit</span>
          </button>

          <button
            type="button"
            onClick={onNavigateToCatalog}
            className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <span>Voir tout ({products.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 2. Product Showcase Grid */}
      {products.length === 0 ? (
        <div className="p-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-sm font-bold text-slate-900">Votre catalogue est encore vide</h3>
            <p className="text-xs text-slate-500">
              Ajoutez votre premier article (nom, prix et photo). SunuPost générera automatiquement vos descriptions vendeuses et vos formats prêts pour WhatsApp !
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter mon premier produit</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.slice(0, 3).map((product) => {
            const finalPrice = product.promoPriceXof || product.priceXof;
            return (
              <div
                key={product.id}
                className="bg-slate-50/60 border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col group"
              >
                {/* Image & Price Overlay */}
                <div className="relative h-44 w-full bg-slate-200 overflow-hidden">
                  <img
                    src={product.photoUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {product.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold">
                        {product.badge}
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-xs text-slate-800 text-[10px] font-bold border border-slate-200">
                      {product.category}
                    </span>
                  </div>

                  <div className="absolute bottom-2 right-2 px-3 py-1 rounded-xl bg-[#c85b28] text-white text-xs font-black shadow-md">
                    {finalPrice.toLocaleString('fr-FR')} FCFA
                    {product.promoPriceXof && (
                      <span className="ml-1.5 text-[10px] text-white/70 line-through">
                        {product.priceXof.toLocaleString('fr-FR')} F
                      </span>
                    )}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <h3 className="font-bold text-slate-900 text-sm line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* 2 Fast Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => handleGeneratePostForProduct(product)}
                      className="w-full py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-2xs transition active:scale-95 cursor-pointer"
                      title="Générer un post WhatsApp prêt à copier pour ce produit"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Post WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveStoryProduct(product)}
                      className="w-full py-2 px-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-800 text-[11px] font-bold border border-slate-300 flex items-center justify-center gap-1.5 transition active:scale-95 cursor-pointer"
                      title="Créer une Story 9:16 avec visuel pour ce produit"
                    >
                      <Smartphone className="w-3.5 h-3.5 text-amber-600" />
                      <span>Story 9:16</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. Add Product Modal with AI description generator */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl text-slate-900 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    Ajouter un Produit & Générer avec l'IA
                  </h3>
                  <p className="text-xs text-slate-500">
                    Indiquez le nom et le prix, l'IA s'occupe de la description
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Photo Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Photo du produit :
                </label>
                <div className="flex items-center gap-3">
                  {prodPhoto ? (
                    <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                      <img
                        src={prodPhoto}
                        alt={`Aperçu photographique du produit ${prodName ? prodName : 'à enregistrer'}`}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => setProdPhoto(null)}
                        className="absolute top-1 right-1 p-1 rounded-full bg-slate-900/80 text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 hover:border-amber-500 flex flex-col items-center justify-center gap-1 text-slate-500 hover:text-amber-600 bg-slate-50 transition cursor-pointer shrink-0"
                    >
                      <Camera className="w-5 h-5" />
                      <span className="text-[10px] font-bold">Photo</span>
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                  <p className="text-[11px] text-slate-500">
                    Importez une photo prise avec votre smartphone pour la mettre en valeur sur WhatsApp et dans vos stories.
                  </p>
                </div>
              </div>

              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nom du produit <span className="text-red-500">*</span> :
                </label>
                <input
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Ex: Robe Bazin Getzner Riche, Montre Quartz Dorée..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-amber-500 focus:outline-none text-xs text-slate-900"
                />
              </div>

              {/* Category & Prices */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Catégorie :
                  </label>
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800"
                  >
                    <option value="Mode & Vêtements">Mode & Vêtements</option>
                    <option value="Restauration & Plats">Restauration & Plats</option>
                    <option value="Cosmétiques & Soins">Cosmétiques & Soins</option>
                    <option value="Chaussures & Accessoires">Chaussures & Accessoires</option>
                    <option value="Services & Prestations">Services & Prestations</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix (FCFA) <span className="text-red-500">*</span> :
                  </label>
                  <input
                    type="number"
                    value={prodPrice}
                    onChange={(e) => setProdPrice(e.target.value)}
                    placeholder="Ex: 25000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Prix Promo (Optionnel) :
                  </label>
                  <input
                    type="number"
                    value={prodPromo}
                    onChange={(e) => setProdPromo(e.target.value)}
                    placeholder="Ex: 19500"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs text-slate-900"
                  />
                </div>
              </div>

              {/* AI Description Assistant (USER REQUEST) */}
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                    <Sparkles className="w-4 h-4 text-[#c85b28]" />
                    Description du Produit (Proposée par l'IA ou personnalisée)
                  </span>
                  <button
                    type="button"
                    disabled={isGeneratingDesc || !prodName.trim()}
                    onClick={handleGenerateAiDescription}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#c85b28] to-[#b24f21] hover:brightness-105 disabled:opacity-50 text-white font-bold text-[11px] flex items-center gap-1.5 transition cursor-pointer"
                  >
                    {isGeneratingDesc ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        <span>Rédaction en cours...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3 h-3" />
                        <span>Demander à l'IA ✨</span>
                      </>
                    )}
                  </button>
                </div>

                <textarea
                  rows={3}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  placeholder="Tapez votre description ou cliquez sur 'Demander à l'IA' pour générer une description vendeuse..."
                  className="w-full p-3 rounded-xl border border-slate-300 bg-white focus:border-amber-500 focus:outline-none text-xs text-slate-800"
                />

                {generatedPostPreview && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-950 space-y-1">
                    <div className="font-bold flex items-center gap-1 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Post WhatsApp déjà prêt pour ce produit !</span>
                    </div>
                    <p className="line-clamp-2 font-mono text-[10px] text-slate-700">
                      {generatedPostPreview}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleSaveProduct}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer"
              >
                Enregistrer au Catalogue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Instant WhatsApp Post Preview & Share Modal */}
      {activePostProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-800">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">
                    Post Vendeur WhatsApp • {activePostProduct.product.name}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Prêt à copier et publier sur votre statut ou vos groupes
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePostProduct(null)}
                className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Post text container formatted */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-normal text-slate-800 whitespace-pre-line leading-relaxed max-h-72 overflow-y-auto font-mono">
              {activePostProduct.postText}
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleCopyPostText(activePostProduct.postText)}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer ${
                  copiedPost
                    ? 'bg-emerald-700 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 text-white'
                }`}
              >
                {copiedPost ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedPost ? 'Texte Copié !' : 'Copier le Texte'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleShareToWhatsApp(activePostProduct.postText)}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer shadow-xs"
              >
                <Share2 className="w-4 h-4" />
                <span>Partager WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Status Story 9:16 Generator for a Product */}
      {activeStoryProduct && (
        <StatusStoryGeneratorModal
          initialTitle={activeStoryProduct.name}
          initialObjective="Promotion & Vente Produit"
          initialBody={`🔥 ${activeStoryProduct.name}\n${activeStoryProduct.description}\n\n🏷️ Prix : ${(activeStoryProduct.promoPriceXof || activeStoryProduct.priceXof).toLocaleString('fr-FR')} FCFA`}
          profile={profile}
          onClose={() => setActiveStoryProduct(null)}
          onTrackAction={(action) => {
            if (onAction) {
              onAction(activeStoryProduct.id, action, `Story créée pour ${activeStoryProduct.name}`);
            }
          }}
        />
      )}
    </section>
  );
};
