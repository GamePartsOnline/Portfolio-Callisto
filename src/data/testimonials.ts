export interface Testimonial {
  id: string;
  author: string;
  contextFr: string;
  contextEn: string;
  quoteFr: string;
  quoteEn: string;
  /** Mettre a true uniquement apres accord explicite du stagiaire (RGPD). */
  approved: boolean;
}

/**
 * Retours de stagiaires et apprenants.
 * La section reste masquee sur le site tant qu'aucune entree n'a `approved: true`.
 * Exemple d'entree :
 * {
 *   id: "elia-2025",
 *   author: "Elia B.",
 *   contextFr: "Stage PAO & Graphisme · GPO SARL (2025)",
 *   contextEn: "DTP & Graphic Design Internship · GPO SARL (2025)",
 *   quoteFr: "...",
 *   quoteEn: "...",
 *   approved: true,
 * }
 */
export const testimonials: Testimonial[] = [];
