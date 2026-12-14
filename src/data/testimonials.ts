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
 *   id: "prenom-annee",
 *   author: "Prenom N.",
 *   contextFr: "Stage PAO & Graphisme · GPO SARL (2026)",
 *   contextEn: "DTP & Graphic Design Internship · GPO SARL (2026)",
 *   quoteFr: "...",
 *   quoteEn: "...",
 *   approved: true,
 * }
 */
export const testimonials: Testimonial[] = [
  {
    id: "elia-2026",
    author: "Elia B.",
    contextFr: "Stage PAO & Graphisme · GPO SARL (2026)",
    contextEn: "DTP & Graphic Design Internship · GPO SARL (2026)",
    quoteFr:
      "Ce stage chez GPO SARL m'a beaucoup servi et m'a permis de développer mes compétences. Grâce à ce stage, j'ai appris certains métiers qui m'ont permis de comprendre ce que je voulais faire plus tard, et surtout j'ai appris à me servir des licences Adobe. J'ai appris à utiliser les règles, les courbes de Bézier, à vectoriser des illustrations sur Illustrator, et enfin la mise en page des textes et images sur InDesign.",
    quoteEn:
      "This internship at GPO SARL was very useful to me and helped me develop my skills. Thanks to it, I discovered several trades that helped me understand what I want to do later, and above all I learned how to use the Adobe software. I learned to use rulers, Bézier curves, to vectorize illustrations in Illustrator, and finally to lay out text and images in InDesign.",
    /* Accord d'Elia confirme le 2026-12-14. */
    approved: true,
  },
];
