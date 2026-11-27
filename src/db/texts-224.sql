-- MAEL-224 : met à jour les textes sur une base déjà remplie (le seed ne tourne que sur base vide).
-- Prérequis : `npm run db:push` (tables hero_layers et site_texts), puis `npm run seed:texts` pour les textes du site.
UPDATE profile SET
  role = 'Je construis des applications web en entier, de l''écran jusqu''au serveur qui les fait tourner.',
  location = 'À Bordeaux, en 2ᵉ année à Ynov. Je cherche une alternance en développement web à partir de septembre 2027.',
  tagline = 'J''ai commencé par les réseaux et la sécurité en bac pro SN, mention très bien. Depuis, je code pour le web, et je mets en ligne ce que je fais.';
UPDATE sections SET title = 'Qui je suis' WHERE section_id = 'apropos';
UPDATE sections SET title = 'Mon parcours' WHERE section_id = 'parcours';
UPDATE sections SET title = 'Ce que j''ai construit' WHERE section_id = 'projets-perso';
DELETE FROM hero_layers;
INSERT INTO hero_layers (layer, tools, "order") VALUES
  ('L''interface', 'React, TypeScript, GSAP', 1),
  ('L''API', 'Node.js, Express, Zod', 2),
  ('Les données', 'PostgreSQL, Drizzle', 3),
  ('Le serveur', 'Docker, Nginx, Oracle Cloud', 4);
