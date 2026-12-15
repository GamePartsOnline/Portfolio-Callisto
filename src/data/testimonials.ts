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
  {
    id: "meline-2026",
    author: "Méline M.",
    contextFr: "Stage Design Graphique (1re année) · GPO SARL (2026)",
    contextEn: "1st-Year Graphic Design Internship · GPO SARL (2026)",
    quoteFr:
      "Durant mon stage de première année en design graphique au sein de l'entreprise GPO SARL, j'ai eu l'occasion de développer toutes sortes de connaissances. On m'a notamment permis d'approfondir mes connaissances pratiques concernant la suite Adobe de manière concrète, en m'essayant à la rénovation de graphisme de jeu d'arcade. Découverte de la tablette graphique, organisation de mon travail (ordre de réalisation, classement des calques...), découverte de nouveaux outils de la suite, initiation à des applications de recherche de typographie et utilisation de l'imprimante grand format Roland VS-640. Je remercie Mme Charton d'avoir accepté de me transmettre ces connaissances avec pédagogie et implication pendant toute la durée de mon stage.",
    quoteEn:
      "During my first-year graphic design internship at GPO SARL, I had the opportunity to develop all kinds of skills. In particular, I deepened my practical knowledge of the Adobe suite in a hands-on way by working on arcade game artwork restoration: discovering the graphics tablet, organizing my workflow (step order, layer management...), exploring new tools, learning typography identification apps, and using the Roland VS-640 wide-format printer. I thank Mrs. Charton for passing on her knowledge with pedagogy and dedication throughout my internship.",
    approved: true,
  },
];
