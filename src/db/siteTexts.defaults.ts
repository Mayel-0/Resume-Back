import { db } from "./index.js";
import { siteTexts } from "./schema.js";

type Default = readonly [key: string, label: string, value: string];

// Valeurs de départ des textes du site. Une clé déjà en base n'est jamais
// écrasée : on modifie ensuite les textes depuis l'admin.
const DEFAULTS: readonly Default[] = [
  ["nav.about", "Menu : À propos", "À propos"],
  ["nav.parcours", "Menu : Parcours", "Parcours"],
  ["nav.skills", "Menu : Compétences", "Compétences"],
  ["nav.projects", "Menu : Projets", "Projets"],
  ["nav.contact", "Menu : Contact", "Contact"],
  ["nav.services", "Menu : Micro-entreprise", "Micro-entreprise"],
  ["nav.projectsDetail", "Menu : détail des projets", "Détail des projets"],
  ["nav.menuOpen", "Menu mobile : ouvrir (accessibilité)", "Ouvrir le menu"],
  ["nav.menuClose", "Menu mobile : fermer (accessibilité)", "Fermer le menu"],
  ["cta.downloadCv", "Bouton : télécharger le CV", "Télécharger le CV"],
  ["cta.viewProjects", "Bouton du hero : voir mes projets", "Voir mes projets"],
  ["cta.details", "Bouton : détails d'un projet", "Détails"],
  ["cta.viewProject", "Bouton : lien par défaut d'un projet", "Voir le projet"],
  ["hero.degree", "Hero : diplôme (titre)", "Ynov campus"],
  ["hero.degreeField", "Hero : diplôme (domaine)", "Informatique"],
  ["hero.bacTitle", "Hero : bac (titre)", "Bac Pro SN"],
  ["hero.panelLabel", "Hero : étiquette du panneau", "Accueil"],
  ["hero.bac", "Hero : bac", "option RISC — mention Très Bien (MDP)"],
  ["hero.projectsCount", "Hero : libellé du compteur de projets", "projets réalisés"],
  ["hero.languagesCount", "Hero : libellé du compteur de langages", "langages utilisés"],
  ["about.title", "À propos : titre", "À propos de moi"],
  ["about.panelLabel", "À propos : étiquette du panneau", "À propos"],
  ["about.text", "À propos : paragraphe d'introduction", "Bonjour, je m’appelle Maël LLADO. Je suis actuellement étudiant à l’école privée Ynov Campus Bordeaux, après avoir obtenu mon Baccalauréat Professionnel SN (Systèmes Numériques), option RISC, avec la mention Très Bien, au lycée polyvalent Jean-Monnet de Libourne."],
  ["about.brief", "À propos : titre du bloc « En bref »", "En bref"],
  ["parcours.title", "Parcours : titre", "Parcours et expériences"],
  ["parcours.panelLabel", "Parcours : étiquette du panneau", "Parcours"],
  ["skills.title", "Compétences : titre", "Compétences"],
  ["skills.lead", "Compétences : introduction", "Les technologies que j'utilise au quotidien dans mes projets d'école et personnels."],
  ["projects.title", "Projets : titre", "Projets"],
  ["projects.lead", "Projets : introduction", "Une sélection de projets d'école et personnels, du jeu CLI en Go au cloud auto-hébergé."],
  ["projects.helixTitle", "Projets (monde) : titre", "Ce que j'ai construit"],
  ["projects.panelLabel", "Projets : étiquette du panneau", "Projets"],
  ["projects.allDetails", "Projets : lien vers tous les détails", "Voir tous les détails techniques"],
  ["projects.cardLabel", "Projet : texte d'accessibilité de la fiche (utilise {title})", "Voir le détail du projet {title}"],
  ["projects.imageAlt", "Projet : texte alternatif de l'image (utilise {title})", "Aperçu du projet {title}"],
  ["contact.eyebrow", "Contact : sur-titre", "Contact"],
  ["contact.title", "Contact : titre", "Discutons de votre projet"],
  ["contact.lead", "Contact : introduction", "Disponible pour une alternance, un stage ou une collaboration. Le plus simple reste l'e-mail — je réponds rapidement."],
  ["contact.calls", "Contact : bandeau défilant (phrases séparées par « | »)", "Disponible pour une alternance | Stage | Collaboration | Parlons-en"],
  ["chapter.about.kicker", "Sans animation : sur-titre À propos", "À propos"],
  ["chapter.parcours.kicker", "Sans animation : sur-titre Parcours", "Parcours"],
  ["chapter.skills.kicker", "Sans animation : sur-titre Compétences", "Compétences"],
  ["chapter.skills.title", "Sans animation : titre Compétences", "Ce que j'utilise"],
  ["chapter.projects.kicker", "Sans animation : sur-titre Projets", "Projets"],
  ["chapter.contact.kicker", "Sans animation : sur-titre Contact", "Contact"],
  ["motion.on", "Bouton : remettre les animations (accessibilité)", "Remettre les animations"],
  ["motion.off", "Bouton : couper les animations (accessibilité)", "Couper les animations"],
  ["services.kicker", "Micro-entreprise : sur-titre", "Micro-entreprise"],
  ["services.title", "Micro-entreprise : titre", "Votre site, je peux aussi m'en occuper"],
  ["services.lead", "Micro-entreprise : introduction (**gras**)", "Depuis 2026, je suis aussi micro-entrepreneur à Bordeaux. Je refais votre site, je l'héberge, et **vous le modifiez vous-même** avec l'éditeur que j'ai codé."],
  ["services.panelLabel", "Micro-entreprise : étiquette du panneau", "Micro-entreprise"],
  ["services.cta.text", "Micro-entreprise : phrase du bas", "Un site à refaire, à héberger ou à reprendre en main ?"],
  ["services.cta.button", "Micro-entreprise : bouton", "Me contacter"],
  ["footer.line", "Pied de page : mention (utilise {year})", "© {year} Maël LLADO — Bordeaux, France"],
  ["footer.giant", "Pied de page : grand nom", "Maël Llado"],
  ["projectsPage.eyebrow", "Page détail des projets : sur-titre", "Portfolio"],
  ["projectsPage.title", "Page détail des projets : titre", "Détail des projets"],
  ["projectsPage.lead", "Page détail des projets : introduction", "Chaque projet est présenté avec son contexte, un extrait du README, les langages et les bibliothèques utilisées."],
  ["projectsPage.filterLabel", "Page détail des projets : filtre (accessibilité)", "Filtrer les projets"],
  ["projectsPage.readmeCaption", "Page détail des projets : légende du README", "Voici un extrait du README"],
  ["projectsPage.languages", "Page détail des projets : titre langages", "Langage"],
  ["projectsPage.frameworks", "Page détail des projets : titre bibliothèques", "Frameworks & bibliothèques"],
  ["notFound.eyebrow", "Page 404 : sur-titre", "Erreur 404"],
  ["notFound.title", "Page 404 : titre", "Cette page a pris un autre chemin."],
  ["notFound.message", "Page 404 : message", "L’adresse demandée n’existe pas ou n’est plus disponible. Revenez à l’accueil pour poursuivre votre visite."],
  ["notFound.back", "Page 404 : bouton de retour", "Retour à l’accueil"],
];

/** Ajoute les textes absents de la base, sans toucher à ceux déjà modifiés. */
export async function seedSiteTexts(): Promise<void> {
  await db
    .insert(siteTexts)
    .values(DEFAULTS.map(([key, label, value]) => ({ key, label, value })))
    .onConflictDoNothing({ target: siteTexts.key });
}
