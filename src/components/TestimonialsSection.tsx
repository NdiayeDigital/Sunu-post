import React from 'react';
import {
  Star,
  Quote,
  CheckCircle2,
  TrendingUp,
  MapPin,
  Sparkles,
  MessageSquare,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Banknote,
  LayoutGrid,
  Maximize2,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Testimonial } from '../types';
import { TESTIMONIALS } from '../data/seedData';

interface TestimonialsSectionProps {
  onNavigateToTab?: (tab: string) => void;
  onOpenRegister?: () => void;
}

// The 4 curated commercial pillars in Senegal
const CURATED_FOUR_TESTIMONIALS: Testimonial[] = TESTIMONIALS.slice(0, 4);

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onNavigateToTab,
  onOpenRegister
}) => {
  const [testimonialsList, setTestimonialsList] = React.useState<Testimonial[]>(CURATED_FOUR_TESTIMONIALS);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = React.useState(true);
  const [direction, setDirection] = React.useState<number>(1);
  const [displayMode, setDisplayMode] = React.useState<'spotlight' | 'grid'>('spotlight');
  const [showSubmitModal, setShowSubmitModal] = React.useState(false);
  const [submittingSuccess, setSubmittingSuccess] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  // New testimonial form state
  const [newName, setNewName] = React.useState('');
  const [newBusiness, setNewBusiness] = React.useState('');
  const [newSector, setNewSector] = React.useState('Mode & Couture');
  const [newLocation, setNewLocation] = React.useState('Dakar');
  const [newRating, setNewRating] = React.useState(5);
  const [newQuote, setNewQuote] = React.useState('');
  const [newResult, setNewResult] = React.useState('');
  const [newWolof, setNewWolof] = React.useState('');

  const count = testimonialsList.length;

  // Auto-advance progress bar and timer (5 seconds)
  React.useEffect(() => {
    if (!isAutoPlaying || count <= 1 || displayMode === 'grid') return;

    setProgress(0);
    const intervalMs = 50;
    const totalDurationMs = 5000;
    const stepIncrement = (intervalMs / totalDurationMs) * 100;

    const timer = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          setDirection(1);
          setActiveIndex(current => (current + 1) % count);
          return 0;
        }
        return prev + stepIncrement;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isAutoPlaying, count, activeIndex, displayMode]);

  const handlePrev = () => {
    setProgress(0);
    setDirection(-1);
    setActiveIndex(prev => (prev - 1 + count) % count);
  };

  const handleNext = () => {
    setProgress(0);
    setDirection(1);
    setActiveIndex(prev => (prev + 1) % count);
  };

  const handleSelect = (index: number) => {
    setProgress(0);
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handleAddTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newQuote.trim()) return;

    const newEntry: Testimonial = {
      id: `testi_custom_${Date.now()}`,
      name: newName.trim(),
      roleOrBusiness: newBusiness.trim() || 'Commerçant Indépendant',
      sector: newSector,
      sectorId: 'sec_mode',
      location: newLocation.trim() || 'Dakar, Sénégal',
      avatarEmoji: newSector.includes('Mode') ? '👗' : newSector.includes('Resto') ? '🥘' : newSector.includes('Beauté') ? '✨' : '🏪',
      avatarBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80',
      revenueGain: '+30% de ventes estimées',
      rating: newRating,
      quote: newQuote.trim(),
      wolofSnippet: newWolof.trim() || undefined,
      concreteResult: newResult.trim() || 'Augmentation des commandes WhatsApp',
      planBadge: 'Abonné Vérifié',
      verified: true,
      date: "À l'instant"
    };

    setTestimonialsList([newEntry, ...testimonialsList]);
    setActiveIndex(0);
    setProgress(0);
    setSubmittingSuccess(true);
    setTimeout(() => {
      setSubmittingSuccess(false);
      setShowSubmitModal(false);
      setNewName('');
      setNewBusiness('');
      setNewQuote('');
      setNewResult('');
      setNewWolof('');
    }, 1500);
  };

  const activeTestimonial = testimonialsList[activeIndex] || testimonialsList[0];

  const slideVariants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
      scale: 0.98
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -40 : 40,
      opacity: 0,
      scale: 0.98
    })
  };

  return (
    <section className="space-y-8 select-none" id="social-proof-section">
      {/* 1. Header with Motion Badge & Trust Seals */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-xs font-black uppercase tracking-wider shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Preuves Sociales & Retours Terrain</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight leading-tight">
              Des résultats réels constatés par les commerçants du Sénégal
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Restaurants, ateliers de couture, boutiques de prêt-à-porter, salons de beauté et maroquiniers de Dakar, Thiès et Saint-Louis : voici comment ils transforment leurs statuts WhatsApp en commandes payées par Wave.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto shrink-0">
            {/* View Mode Toggle */}
            <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold">
              <button
                type="button"
                onClick={() => setDisplayMode('spotlight')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  displayMode === 'spotlight'
                    ? 'bg-white text-emerald-800 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Spotlight</span>
              </button>
              <button
                type="button"
                onClick={() => setDisplayMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer ${
                  displayMode === 'grid'
                    ? 'bg-white text-emerald-800 shadow-xs font-black'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Les 4 Témoignages</span>
              </button>
            </div>

            <button
              id="btn-open-submit-testimonial"
              onClick={() => setShowSubmitModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition shadow-sm cursor-pointer hover:shadow"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Partager mon retour</span>
            </button>
          </div>
        </div>

        {/* 4 Professional Impact Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 pt-4 border-t border-slate-100">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-50/20 border border-emerald-200/60 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              98%
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">Réponses WhatsApp</div>
              <div className="text-[11px] text-slate-500 truncate">Dès les 3 premiers posts</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-50 to-amber-50/20 border border-amber-200/60 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              4.9★
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">Satisfaction Élite</div>
              <div className="text-[11px] text-slate-500 truncate">+80 commerçants vérifiés</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-50 to-teal-50/20 border border-teal-200/60 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              +38%
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">Acomptes Confirmés</div>
              <div className="text-[11px] text-slate-500 truncate">Par Wave & Orange Money</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-50/20 border border-blue-200/60 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-black text-lg shadow-sm shrink-0">
              0 F
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">Zéro Commission</div>
              <div className="text-[11px] text-slate-500 truncate">100% du chiffre pour vous</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 2. MODE SPOTLIGHT MOTION DESIGN CAROUSEL */}
      {displayMode === 'spotlight' && (
        <div
          className="relative bg-white border border-slate-200 rounded-3xl p-6 sm:p-10 shadow-lg overflow-hidden transition-all duration-300"
          onMouseEnter={() => setIsAutoPlaying(false)}
          onMouseLeave={() => setIsAutoPlaying(true)}
        >
          {/* Subtle Background Glow Elements */}
          <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

          {/* Top Control Bar with 5-Second Animated Progress Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Témoignage {activeIndex + 1} / {count}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse" />
                <span>Preuve Authentifiée</span>
              </span>
            </div>

            <div className="flex items-center gap-3">
              {/* Play / Pause Toggle Button */}
              <button
                type="button"
                onClick={() => setIsAutoPlaying(!isAutoPlaying)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition cursor-pointer"
                title={isAutoPlaying ? 'Mettre en pause' : 'Reprendre le défilement automatique'}
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Défilement 5s</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-amber-700" />
                    <span>En pause</span>
                  </>
                )}
              </button>

              {/* Prev / Next Chevrons */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  id="btn-carousel-prev"
                  onClick={handlePrev}
                  aria-label="Témoignage précédent"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  id="btn-carousel-next"
                  onClick={handleNext}
                  aria-label="Témoignage suivant"
                  className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition cursor-pointer shadow-2xs"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Smooth Progress Bar */}
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-8">
            <motion.div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'linear' }}
            />
          </div>

          {/* Main Animated Testimonial Showcase */}
          <div className="relative min-h-[300px] flex items-center">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={activeTestimonial.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="w-full space-y-6"
              >
                {/* Author Card & Credential Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    {/* High-Resolution Professional Portrait */}
                    <div className="relative shrink-0">
                      <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-md">
                        {activeTestimonial.photoUrl ? (
                          <img
                            src={activeTestimonial.photoUrl}
                            alt={activeTestimonial.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-900 flex items-center justify-center text-3xl text-white">
                            {activeTestimonial.avatarEmoji}
                          </div>
                        )}
                      </div>
                      <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-xs text-xs">
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-black text-slate-900 text-lg sm:text-xl">
                          {activeTestimonial.name}
                        </h3>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider border border-emerald-200">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>{activeTestimonial.planBadge || 'Abonné Vérifié'}</span>
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-emerald-800">
                        {activeTestimonial.roleOrBusiness}
                      </p>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          {activeTestimonial.location}
                        </span>
                        <span>•</span>
                        <span className="font-semibold text-slate-600">{activeTestimonial.sector}</span>
                      </div>
                    </div>
                  </div>

                  {/* Rating & Revenue Pill */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 self-start md:self-auto">
                    {activeTestimonial.revenueGain && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-800 text-xs font-black">
                        <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{activeTestimonial.revenueGain}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-amber-500 bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200 shadow-2xs">
                      {Array.from({ length: activeTestimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="text-xs font-black text-amber-900 ml-1">5.0 / 5</span>
                    </div>
                  </div>
                </div>

                {/* Main Stylized Merchant Quote */}
                <div className="relative p-6 sm:p-7 rounded-3xl bg-slate-50/80 border border-slate-200/90 text-slate-800 text-sm sm:text-base md:text-lg leading-relaxed font-serif italic shadow-inner">
                  <Quote className="w-10 h-10 text-emerald-200 absolute -top-3 -left-3 rotate-180 pointer-events-none" />
                  <span className="relative z-10 text-slate-800 font-sans not-italic font-medium">
                    « {activeTestimonial.quote} »
                  </span>
                </div>

                {/* Wolof Culture Touch if available */}
                {activeTestimonial.wolofSnippet && (
                  <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
                    <span className="text-base shrink-0">🇸🇳</span>
                    <div className="space-y-0.5 text-xs">
                      <span className="font-black text-amber-950 uppercase tracking-wider block">
                        Accroche Wolof qui a closé la vente :
                      </span>
                      <p className="text-amber-900 font-semibold italic">
                        « {activeTestimonial.wolofSnippet} »
                      </p>
                    </div>
                  </div>
                )}

                {/* Bottom Proof Metric Pill */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-slate-100">
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-100/90 border border-emerald-300 text-emerald-950 font-black shadow-2xs">
                    <TrendingUp className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Impact vérifié : {activeTestimonial.concreteResult}</span>
                  </div>

                  <div className="flex items-center gap-2 text-slate-400 text-[11px] font-medium">
                    <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Témoignage recueilli sur WhatsApp • {activeTestimonial.date}</span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Quick Pillar Jump Navigation Bar */}
          <div className="pt-8 flex items-center justify-center gap-2.5">
            {testimonialsList.map((t, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={t.id}
                  id={`dot-testimonial-${idx}`}
                  onClick={() => handleSelect(idx)}
                  className={`group relative p-1.5 rounded-xl transition cursor-pointer flex items-center gap-2 ${
                    isActive ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  aria-label={`Voir le témoignage de ${t.name}`}
                >
                  <span className="w-5 h-5 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-slate-800 text-[10px]">
                    {t.photoUrl ? (
                      <img src={t.photoUrl} alt={t.name} className="w-full h-full object-cover" />
                    ) : (
                      t.avatarEmoji
                    )}
                  </span>
                  <span className="text-xs font-bold pr-1 hidden sm:inline">
                    {t.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. MODE GRILLE : LES 4 PILIERS DU COMMERCE SÉNÉGALAIS */}
      {displayMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonialsList.slice(0, 4).map((t, idx) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                {/* Header Card */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-13 h-13 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-2xs shrink-0">
                      {t.photoUrl ? (
                        <img src={t.photoUrl} alt={t.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-slate-900 flex items-center justify-center text-2xl text-white">
                          {t.avatarEmoji}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-black text-slate-900 text-base">{t.name}</h4>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                      <p className="text-xs font-bold text-emerald-800">{t.roleOrBusiness}</p>
                      <p className="text-[11px] text-slate-500 font-medium">
                        {t.location} • {t.sector}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center text-amber-500 bg-amber-50 px-2 py-1 rounded-xl border border-amber-200 shrink-0">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="text-xs font-black text-amber-900 ml-1">5.0</span>
                  </div>
                </div>

                {/* Quote */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  « {t.quote} »
                </div>

                {/* Wolof touch */}
                {t.wolofSnippet && (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200/80 text-[11px] text-amber-950 flex items-start gap-2">
                    <span className="font-bold text-amber-900 shrink-0">🇸🇳 Wolof :</span>
                    <span className="italic font-semibold">« {t.wolofSnippet} »</span>
                  </div>
                )}
              </div>

              {/* Bottom Result Pill */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 text-emerald-950 text-xs font-black">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-700" />
                  <span>{t.concreteResult}</span>
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">
                  {t.planBadge}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 4. MODAL SUBMIT TESTIMONIAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 sm:p-7 space-y-4 shadow-2xl my-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-emerald-100 text-emerald-800">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Partagez votre retour terrain</h3>
                  <p className="text-xs text-slate-500">Inspirez vos collègues commerçants au Sénégal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittingSuccess ? (
              <div className="py-8 text-center space-y-2 text-emerald-700 animate-in fade-in">
                <CheckCircle2 className="w-12 h-12 mx-auto text-emerald-600" />
                <h4 className="font-black text-base text-slate-900">Merci pour votre confiance !</h4>
                <p className="text-xs text-slate-600">Votre témoignage a été ajouté avec succès au carrousel officiel.</p>
              </div>
            ) : (
              <form onSubmit={handleAddTestimonial} className="space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Votre Prénom & Nom *</label>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={e => setNewName(e.target.value)}
                      placeholder="Ex: Awa Ndiaye"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Nom de votre commerce</label>
                    <input
                      type="text"
                      required
                      value={newBusiness}
                      onChange={e => setNewBusiness(e.target.value)}
                      placeholder="Ex: Awa Délices Dakar"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Secteur d'activité</label>
                    <select
                      value={newSector}
                      onChange={e => setNewSector(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    >
                      <option value="Mode & Couture">👗 Mode & Couture</option>
                      <option value="Restauration & Traiteur">🥘 Restauration & Traiteur</option>
                      <option value="Coiffure & Beauté">✨ Coiffure & Beauté</option>
                      <option value="E-commerce & Vente">📦 E-commerce & Vente</option>
                      <option value="Maroquinerie & Artisanat">👜 Maroquinerie & Artisanat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Quartier / Ville</label>
                    <input
                      type="text"
                      required
                      value={newLocation}
                      onChange={e => setNewLocation(e.target.value)}
                      placeholder="Ex: Parcelles Assainies, Dakar"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Votre note</label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map(star => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setNewRating(star)}
                        className="p-1 hover:scale-110 transition cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= newRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Votre retour d'expérience *</label>
                  <textarea
                    required
                    rows={3}
                    value={newQuote}
                    onChange={e => setNewQuote(e.target.value)}
                    placeholder="Comment SunuPost vous a aidé à obtenir plus de commandes et d'acomptes via WhatsApp ?"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Résultat chiffré</label>
                    <input
                      type="text"
                      value={newResult}
                      onChange={e => setNewResult(e.target.value)}
                      placeholder="Ex: +15 commandes le 1er jour"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Phrase ou mot en Wolof (facultatif)</label>
                    <input
                      type="text"
                      value={newWolof}
                      onChange={e => setNewWolof(e.target.value)}
                      placeholder="Ex: Dafa leer té neex !"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black transition cursor-pointer shadow-sm"
                  >
                    Publier mon retour
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
