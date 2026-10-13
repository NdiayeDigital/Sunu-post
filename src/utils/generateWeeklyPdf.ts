import { jsPDF } from 'jspdf';
import { ContentAssignment, BusinessProfile, Plan, ContentIdea, EditorialSchedule, EditorialCalendarSlot } from '../types';

export interface PdfExportOptions {
  includeWolof?: boolean;
  includeClosingTips?: boolean;
  includeChecklist?: boolean;
}

export function generateWeeklyPdf(
  assignments: ContentAssignment[],
  profile: BusinessProfile | null,
  plan: Plan | null,
  options: PdfExportOptions = {}
): jsPDF {
  const {
    includeWolof = true,
    includeClosingTips = true,
    includeChecklist = true
  } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const businessName = profile?.businessName || 'Mon Entreprise';
  const whatsappNumber = profile?.whatsappNumber || '+221 77 000 00 00';
  const neighborhood = profile?.neighborhood || 'Dakar';
  const todayStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Helper: check page bounds and auto-add page
  const checkPageBreak = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 16) {
      doc.addPage();
      y = margin;
      drawPageHeader(false);
    }
  };

  const drawPageHeader = (isFirstPage: boolean) => {
    if (!isFirstPage) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`SUNUPOST • PLANNING ÉDITORIAL — ${businessName.toUpperCase()}`, margin + 3, y + 5.5);
      doc.setFont('helvetica', 'normal');
      doc.text(todayStr, pageWidth - margin - 3, y + 5.5, { align: 'right' });
      y += 12;
    }
  };

  // --- HEADER SECTION ---
  // Top brand badge
  doc.setFillColor(6, 78, 59); // Emerald 900
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SUNUPOST', margin + 6, y + 9);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(209, 250, 229); // Emerald 100
  doc.text('Planning Éditorial & Guide de Vente Hebdomadaire (Méthode Al Amin Ecom)', margin + 6, y + 15);
  doc.text(`Édition générée le ${todayStr}`, margin + 6, y + 20);

  // Right pill: Number of posts
  doc.setFillColor(251, 191, 36); // Amber 400
  doc.roundedRect(pageWidth - margin - 42, y + 5, 36, 14, 2, 2, 'F');
  doc.setTextColor(15, 23, 42); // Slate 900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`${assignments.length} POSTS`, pageWidth - margin - 24, y + 11.5, { align: 'center' });
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('PLANNING SEMAINE', pageWidth - margin - 24, y + 16, { align: 'center' });

  y += 28;

  // --- BUSINESS CARD INFO BOX ---
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text(`Commerce : ${businessName}`, margin + 5, y + 6);
  doc.text(`Localisation : ${neighborhood}`, margin + 5, y + 12);

  doc.text(`Contact WhatsApp : ${whatsappNumber}`, margin + contentWidth / 2 + 5, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Formule : ${plan?.name || 'Pack Pro Mensuel'}`, margin + contentWidth / 2 + 5, y + 12);

  y += 22;

  // --- WEEK SUMMARY TABLE ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('1. VUE SYNTHÉTIQUE DE LA SEMAINE', margin, y + 3);
  y += 6;

  // Table header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 7, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.line(margin, y + 7, margin + contentWidth, y + 7);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(51, 65, 85);
  doc.text('JOUR', margin + 3, y + 5);
  doc.text('HEURE IDÉALE', margin + 28, y + 5);
  doc.text('TITRE & THÉMATIQUE', margin + 62, y + 5);
  doc.text('OBJECTIF COMMERCIAL', margin + 122, y + 5);
  doc.text('SUIVI', margin + contentWidth - 10, y + 5);
  y += 7;

  assignments.forEach((assignment, index) => {
    const idea = assignment.idea;
    if (!idea) return;

    doc.setFillColor(index % 2 === 0 ? 255 : 250, index % 2 === 0 ? 255 : 252, index % 2 === 0 ? 255 : 255);
    doc.rect(margin, y, contentWidth, 7.5, 'F');
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y + 7.5, margin + contentWidth, y + 7.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(6, 78, 59);
    doc.text((idea.suggestedDay || `Post #${index + 1}`).substring(0, 14), margin + 3, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text((idea.suggestedTime || '11h30').substring(0, 18), margin + 28, y + 5);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    const safeTitle = idea.title.length > 34 ? idea.title.substring(0, 32) + '...' : idea.title;
    doc.text(safeTitle, margin + 62, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    const safeObj = idea.objective.length > 36 ? idea.objective.substring(0, 34) + '...' : idea.objective;
    doc.text(safeObj, margin + 122, y + 5);

    // Box to check
    doc.setDrawColor(148, 163, 184);
    doc.rect(margin + contentWidth - 8, y + 2, 3.5, 3.5);

    y += 7.5;
  });

  y += 6;

  // --- SECTION TITLE: DETAILED POST SHEETS ---
  checkPageBreak(20);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('2. FICHES OPÉRATIONNELLES DÉTAILLÉES', margin, y + 3);
  y += 6;

  // Render each idea as a structured printable sheet
  assignments.forEach((assignment, index) => {
    const idea = assignment.idea;
    if (!idea) return;

    // Estimate height
    checkPageBreak(50);

    const postDay = idea.suggestedDay || `Jour ${index + 1}`;
    const postTime = idea.suggestedTime || '12h00';

    // Box header
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(6, 78, 59);
    doc.text(`${postDay.toUpperCase()} • ${postTime}`, margin + 4, y + 5.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    doc.text(`Post #${index + 1} : ${idea.title}`, margin + 55, y + 5.5);

    if (idea.channelRecommendation) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(180, 83, 9);
      doc.text(`CANAL : ${idea.channelRecommendation}`, pageWidth - margin - 4, y + 5.5, { align: 'right' });
    }

    y += 10;

    // Objective
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text('OBJECTIF COMMERCIAL :', margin + 2, y + 2);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(idea.objective, margin + 42, y + 2);
    y += 5;

    // Body Text Box (Copywriting ready to post)
    const formattedBody = idea.body
      .replace(/{businessName}/g, businessName)
      .replace(/\[NOM DE LA BOUTIQUE\]/gi, businessName)
      .replace(/\[NOM DE VOTRE BOUTIQUE\]/gi, businessName)
      .replace(/{whatsappNumber}/g, whatsappNumber)
      .replace(/{phone}/g, whatsappNumber)
      .replace(/{neighborhood}/g, neighborhood);

    const bodyLines = doc.splitTextToSize(formattedBody, contentWidth - 8);
    const bodyBoxHeight = Math.max(14, bodyLines.length * 3.8 + 8);

    checkPageBreak(bodyBoxHeight + 25);

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, bodyBoxHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text('TEXTE PRÊT À PUBLIER (STATUT WHATSAPP / FACEBOOK / TIKTOK) :', margin + 4, y + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(30, 41, 59);
    doc.text(bodyLines, margin + 4, y + 8.5);

    y += bodyBoxHeight + 3;

    // Call To Action
    const formattedCta = idea.callToAction
      .replace(/{whatsappNumber}/g, whatsappNumber)
      .replace(/{businessName}/g, businessName);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // Amber 700
    doc.text('APPEL À L\'ACTION (CTA) :', margin + 2, y + 3);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const ctaLines = doc.splitTextToSize(formattedCta, contentWidth - 45);
    doc.text(ctaLines, margin + 42, y + 3);
    y += Math.max(5, ctaLines.length * 3.8 + 2);

    // Optional Wolof Snippet
    if (includeWolof && idea.wolofSnippet) {
      checkPageBreak(12);
      doc.setFillColor(254, 243, 199); // Amber 100
      doc.setDrawColor(251, 191, 36);
      doc.roundedRect(margin, y, contentWidth, 8, 1, 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(146, 64, 14);
      doc.text('ACCROCHE WOLOF :', margin + 3, y + 4);
      doc.setFont('helvetica', 'normal');
      doc.text(`« ${idea.wolofSnippet} »`, margin + 33, y + 4);

      if (idea.wolofSnippetTranslation) {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(6.5);
        doc.setTextColor(180, 83, 9);
        doc.text(`(Sens : ${idea.wolofSnippetTranslation})`, margin + 33, y + 7);
      }
      y += 10;
    }

    // Visual suggestion
    if (idea.visualSuggestion) {
      checkPageBreak(9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text('RECOMMANDATION VISUELLE :', margin + 2, y + 3);
      doc.setFont('helvetica', 'normal');
      const visLines = doc.splitTextToSize(idea.visualSuggestion, contentWidth - 48);
      doc.text(visLines, margin + 46, y + 3);
      y += Math.max(5, visLines.length * 3.5 + 2);
    }

    // Printable checklist for the merchant
    if (includeChecklist) {
      checkPageBreak(7);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);

      // Checkbox 1
      doc.rect(margin + 4, y, 2.5, 2.5);
      doc.text('Visuel préparé', margin + 8, y + 2.2);

      // Checkbox 2
      doc.rect(margin + 42, y, 2.5, 2.5);
      doc.text('Publié à l\'heure', margin + 46, y + 2.2);

      // Checkbox 3
      doc.rect(margin + 80, y, 2.5, 2.5);
      doc.text('Messages WhatsApp traités', margin + 84, y + 2.2);

      // Checkbox 4
      doc.rect(margin + 130, y, 2.5, 2.5);
      doc.text('Ventes encaissées Wave/Espèces', margin + 134, y + 2.2);

      y += 6;
    }

    // Divider line between cards
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(margin, y, margin + contentWidth, y);
    y += 5;
  });

  // --- CLOSING ADVICE SECTION ---
  if (includeClosingTips) {
    checkPageBreak(35);
    doc.setFillColor(6, 78, 59); // Emerald 900
    doc.roundedRect(margin, y, contentWidth, 7, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('3. RÈGLES DE CLOSING WHATSAPP (MÉTHODE AL AMIN ECOM)', margin + 4, y + 4.8);
    y += 9;

    const closingRules = [
      '1. Vitesse de réponse : Répondez en moins de 5 minutes. Un prospect chaud au Sénégal achète chez le premier qui répond avec politesse.',
      '2. Relance par question ouverte : Ne dites jamais juste « Prix : 15.000F ». Dites : « Le pack est à 15.000F avec livraison offerte. Vous êtes sur Dakar Plateau ou en banlieue pour la livraison ? »',
      '3. Rassurance paiement : Proposez systématiquement Wave direct ou paiement à la livraison sécurisé.',
      '4. Clôture de journée : Chaque soir à 21h, relancez les paniers abandonnés avec la formule d\'urgence : « Il me reste 2 pièces réservées jusqu\'à 22h, je vous la garde ? »'
    ];

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentWidth, 24, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.8);
    doc.setTextColor(30, 41, 59);
    closingRules.forEach((rule, idx) => {
      doc.text(rule, margin + 4, y + 5 + idx * 4.6);
    });

    y += 28;
  }

  // --- FOOTER ON ALL PAGES ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, pageHeight - 11, margin + contentWidth, pageHeight - 11);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `SunuPost • Plateforme d'Accompagnement Éditorial & Ventes WhatsApp • Document confidentiel pour ${businessName}`,
      margin,
      pageHeight - 6.5
    );
    doc.text(`Page ${i} / ${totalPages}`, pageWidth - margin, pageHeight - 6.5, { align: 'right' });
  }

  return doc;
}

export function downloadWeeklyPdf(
  assignments: ContentAssignment[],
  profile: BusinessProfile | null,
  plan: Plan | null,
  options: PdfExportOptions = {}
): void {
  const doc = generateWeeklyPdf(assignments, profile, plan, options);
  const cleanName = (profile?.businessName || 'Commerce')
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, '-');
  const filename = `planning-semaine-${cleanName}.pdf`;
  doc.save(filename);
}

export function openPrintWeeklyWindow(
  assignments: ContentAssignment[],
  profile: BusinessProfile | null,
  plan: Plan | null,
  options: PdfExportOptions = {}
): void {
  const doc = generateWeeklyPdf(assignments, profile, plan, options);
  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  const printWindow = window.open(url, '_blank');
  if (printWindow) {
    printWindow.focus();
  }
}

/**
 * Génère le Calendrier Éditorial Commercial complet sous format PDF haute définition pour consultation hors-ligne
 */
export function generateEditorialCalendarPdf(
  schedule: EditorialSchedule,
  profile: BusinessProfile | null
): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const businessName = profile?.businessName || 'Mon Entreprise';
  const whatsappNumber = profile?.whatsappNumber || '+221 77 000 00 00';
  const neighborhood = profile?.neighborhood || 'Dakar';
  const todayStr = new Date().toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  // Top brand header
  doc.setFillColor(6, 78, 59); // Emerald 900
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('SUNUPOST', margin + 6, y + 9);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(209, 250, 229);
  doc.text('Calendrier Éditorial Commercial & Planning de Diffusion (Sénégal)', margin + 6, y + 15);
  doc.text(`Document officiel de planification • Exporté le ${todayStr}`, margin + 6, y + 20);

  // Right pill: rhythm
  const activeCount = schedule.slots ? schedule.slots.filter(s => s.enabled).length : schedule.activeDaysCount || 0;
  doc.setFillColor(251, 191, 36); // Amber 400
  doc.roundedRect(pageWidth - margin - 44, y + 5, 38, 14, 2, 2, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`${activeCount} JOURS / SEM`, pageWidth - margin - 25, y + 11.5, { align: 'center' });
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('RYTHME COMMERCIAL', pageWidth - margin - 25, y + 16, { align: 'center' });

  y += 28;

  // Merchant info box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, contentWidth, 18, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(businessName.toUpperCase(), margin + 5, y + 7.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Localisation : ${neighborhood} • WhatsApp : ${whatsappNumber}`, margin + 5, y + 13.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(5, 150, 105);
  doc.text(`Formule : ${schedule.frequencyLabel || `${activeCount} jours actifs`}`, pageWidth - margin - 5, y + 7.5, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(schedule.culturalEventsEnabled ? 'Fêtes sénégalaises intégrées' : 'Rythme standard', pageWidth - margin - 5, y + 13.5, { align: 'right' });

  y += 24;

  // Section title: Calendrier Hebdomadaire
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('1. Grille Hebdomadaire des Créneaux de Publication', margin, y);
  y += 6;

  // Sort slots 1..7 (Lundi à Dimanche)
  const sortedSlots = [...(schedule.slots || [])].sort((a, b) => a.dayNumber - b.dayNumber);

  sortedSlots.forEach(slot => {
    // Check page break if needed
    if (y + 24 > pageHeight - 18) {
      doc.addPage();
      y = margin;
    }

    const isEnabled = slot.enabled;
    const cardHeight = isEnabled ? 22 : 14;

    if (isEnabled) {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(16, 185, 129); // Emerald 500 border
      doc.setLineWidth(0.4);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

      // Left Day Badge
      doc.setFillColor(6, 78, 59);
      doc.roundedRect(margin + 2.5, y + 3, 26, 7, 1.5, 1.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text(slot.dayNameFr.toUpperCase(), margin + 15.5, y + 7.8, { align: 'center' });

      // Time & Peak Hour
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(`Créneau : ${slot.timeSlot}`, margin + 32, y + 7.8);

      if (slot.peakHourLabel) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 116, 139);
        doc.text(`(${slot.peakHourLabel})`, margin + 60, y + 7.8);
      }

      // Objective badge on the right
      const objLabel =
        slot.objective === 'vente_directe' ? 'Vente Directe' :
        slot.objective === 'urgence_promo' ? 'Promo Flash' :
        slot.objective === 'notoriete' ? 'Notoriété' :
        slot.objective === 'fidelisation' ? 'Fidélisation' : 'Engagement';

      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      doc.roundedRect(pageWidth - margin - 35, y + 3, 32, 6.5, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(5, 150, 105);
      doc.text(objLabel, pageWidth - margin - 19, y + 7.5, { align: 'center' });

      // Theme
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(30, 41, 59);
      doc.text(`Thème : ${slot.theme || 'Publication commerciale standard'}`, margin + 4, y + 14.5);

      // Channels
      const channelsText = (slot.channels || ['whatsapp']).map(c => {
        if (c === 'whatsapp') return 'Statut WhatsApp';
        if (c === 'instagram') return 'Instagram';
        if (c === 'facebook') return 'Facebook';
        if (c === 'tiktok') return 'TikTok';
        return c;
      }).join(' • ');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Canaux recommandés : ${channelsText}`, margin + 4, y + 19);

    } else {
      // Inactive day
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.2);
      doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(slot.dayNameFr.toUpperCase(), margin + 6, y + 8.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text('Jour de repos / Pas de publication programmée', margin + 35, y + 8.5);

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('Repos', pageWidth - margin - 8, y + 8.5, { align: 'right' });
    }

    y += cardHeight + 3.5;
  });

  // Section 2: Cultural Events & Commercial Tips
  if (y + 50 > pageHeight - 16) {
    doc.addPage();
    y = margin;
  } else {
    y += 4;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text('2. Temps Forts Culturels & Méthode de Vente Al Amin Ecom', margin, y);
  y += 5.5;

  doc.setFillColor(254, 243, 199); // Amber 100
  doc.setDrawColor(251, 191, 36); // Amber 400
  doc.roundedRect(margin, y, contentWidth, 34, 2, 2, 'FD');

  doc.setTextColor(120, 53, 15); // Amber 900
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('LES 4 RÈGLES D’OR POUR CONVERTIR VOS STATUTS EN COMMANDES AU SÉNÉGAL :', margin + 4, y + 6.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(146, 64, 14);
  doc.text('1. RÈGLE DES 3 SECONDES : La première ligne doit capter l’attention immédiate avec une accroche ou question directe.', margin + 4, y + 12.5);
  doc.text('2. RÉPONSE ULTRA-RAPIDE : Répondez aux messages WhatsApp en moins de 5 min pour doubler le taux de transformation.', margin + 4, y + 17.5);
  doc.text('3. RASSURANCE & PAIEMENT WAVE : Indiquez toujours le prix clair et les options de livraison ou d’acompte sécurisé.', margin + 4, y + 22.5);
  doc.text('4. VENDREDI AL JUMAA : Publiez impérativement avant 11h30 le vendredi avec un ton bienveillant et solennel.', margin + 4, y + 27.5);

  y += 40;

  // Footer on page
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `SunuPost • Plateforme d'Accompagnement Éditorial & Ventes WhatsApp • Guide de diffusion pour ${businessName}`,
    margin,
    pageHeight - 6.5
  );
  doc.text('Page 1 / 1', pageWidth - margin, pageHeight - 6.5, { align: 'right' });

  return doc;
}

export function downloadEditorialCalendarPdf(
  schedule: EditorialSchedule,
  profile: BusinessProfile | null
): void {
  const doc = generateEditorialCalendarPdf(schedule, profile);
  const cleanName = (profile?.businessName || 'commerce')
    .toLowerCase()
    .replace(/[^a-z0-9]/gi, '-');
  const filename = `calendrier-editorial-${cleanName}.pdf`;
  doc.save(filename);
}

