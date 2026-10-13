import React from 'react';
import {
  X,
  CheckCircle,
  Star,
  MessageSquare,
  Phone,
  MapPin,
  ShoppingCart,
  Calendar,
  HelpCircle,
  Send,
  Sparkles
} from 'lucide-react';
import { FeedbackResult } from '../types';

export interface FeedbackData {
  result: FeedbackResult;
  rating: number;
  comment?: string;
}

interface FeedbackModalProps {
  contentIdeaId?: string;
  contentTitle: string;
  onClose: () => void;
  onSubmit: (data: FeedbackData | any, rating?: number, comment?: string) => void | Promise<void>;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  contentTitle,
  onClose,
  onSubmit
}) => {
  const [selectedResult, setSelectedResult] = React.useState<FeedbackResult>('ORDER');
  const [rating, setRating] = React.useState<number>(5);
  const [comment, setComment] = React.useState<string>('');
  const [isSubmitting, setIsSubmitting] = React.useState<boolean>(false);
  const [showSuccess, setShowSuccess] = React.useState<boolean>(false);

  const resultOptions: { id: FeedbackResult; label: string; icon: React.ReactNode; desc: string }[] = [
    {
      id: 'ORDER',
      label: 'Commandes & Ventes fermes',
      icon: <ShoppingCart className="w-4 h-4 text-emerald-600" />,
      desc: 'Clients ayant payé par Wave/OM ou confirmé une commande'
    },
    {
      id: 'MESSAGE',
      label: 'Messages WhatsApp reçus',
      icon: <MessageSquare className="w-4 h-4 text-teal-600" />,
      desc: 'Demandes de prix, catalogue ou disponibilités'
    },
    {
      id: 'VISIT',
      label: 'Visites en boutique / salon',
      icon: <MapPin className="w-4 h-4 text-blue-600" />,
      desc: 'Clients venus sur place grâce à la publication'
    },
    {
      id: 'CALL',
      label: 'Appels téléphoniques reçus',
      icon: <Phone className="w-4 h-4 text-amber-600" />,
      desc: 'Appels directs de prospects intéressés'
    },
    {
      id: 'RESERVATION',
      label: 'Réservations prises',
      icon: <Calendar className="w-4 h-4 text-purple-600" />,
      desc: 'Créneaux bloqués (coiffure, couture, table)'
    },
    {
      id: 'NO_RESULT',
      label: 'Visibilité & En attente',
      icon: <HelpCircle className="w-4 h-4 text-slate-500" />,
      desc: 'Post publié pour maintenir la présence commerciale'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Support both calling conventions: onSubmit({result, rating, comment}) and onSubmit(result, rating, comment)
      const dataObj: FeedbackData = {
        result: selectedResult,
        rating,
        comment: comment.trim() || undefined
      };

      await onSubmit(dataObj, rating, comment.trim() || undefined);
      setShowSuccess(true);
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err) {
      console.error('Error submitting feedback:', err);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      id="feedback-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl animate-in zoom-in-95 duration-150">
        {/* Sticky Header */}
        <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black shadow-2xs">
              <Sparkles className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base">Déclarer un retour concret</h3>
              <p className="text-xs text-slate-500 truncate max-w-[260px] sm:max-w-xs font-medium">
                {contentTitle}
              </p>
            </div>
          </div>
          <button
            id="btn-close-feedback-modal"
            type="button"
            onClick={onClose}
            aria-label="Fermer cette page"
            className="w-9 h-9 rounded-xl bg-slate-200/70 hover:bg-slate-300 text-slate-600 hover:text-slate-900 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        {showSuccess ? (
          <div className="p-8 text-center space-y-3 my-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-3xl animate-bounce">
              ✓
            </div>
            <h4 className="text-lg font-black text-slate-900">Retour enregistré avec succès !</h4>
            <p className="text-xs text-slate-500">Merci d'aider l'assistant à perfectionner vos prochaines idées de vente.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs">
              {/* Question 1 : Type de retour */}
              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                  Quel retour concret avez-vous eu ? <span className="text-emerald-600">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {resultOptions.map(opt => {
                    const isSelected = selectedResult === opt.id;
                    return (
                      <button
                        type="button"
                        key={opt.id}
                        onClick={() => setSelectedResult(opt.id)}
                        className={`flex items-start gap-2.5 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-50 border-emerald-500 text-slate-900 ring-2 ring-emerald-500/20 shadow-xs'
                            : 'bg-slate-50/70 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <div className="p-2 rounded-xl bg-white border border-slate-200 shadow-2xs shrink-0 mt-0.5">
                          {opt.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-bold text-slate-900 flex items-center justify-between">
                            <span>{opt.label}</span>
                            {isSelected && <span className="text-emerald-700 font-bold text-sm">✓</span>}
                          </div>
                          <div className="text-[11px] text-slate-500 leading-tight mt-0.5">
                            {opt.desc}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Question 2 : Note d'efficacité */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider">
                  Note d’efficacité de cette publication
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1 text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                      aria-label={`Attribuer ${star} étoiles`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-200 ml-2">
                    {rating === 5 ? '5/5 • Excellent résultat !' : rating === 4 ? '4/5 • Très satisfaisant' : rating === 3 ? '3/5 • Moyen' : '2/5 • À améliorer'}
                  </span>
                </div>
              </div>

              {/* Question 3 : Commentaire optionnel */}
              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-1.5">
                  Détails ou retours des clients (optionnel)
                </label>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  placeholder="Ex : 4 clientes m'ont envoyé un message WhatsApp pour demander les prix du Bazin..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Sticky Action Footer with High-Visibility Buttons */}
            <div className="p-4 sm:p-5 border-t border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
              <button
                id="btn-cancel-feedback"
                type="button"
                onClick={onClose}
                className="px-4 py-3 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span>Fermer cette page</span>
              </button>

              <button
                id="btn-submit-feedback"
                type="submit"
                disabled={isSubmitting}
                className="flex-1 sm:flex-initial px-6 py-3 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white shadow-md flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Envoi en cours...' : 'Envoyer mon retour'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
