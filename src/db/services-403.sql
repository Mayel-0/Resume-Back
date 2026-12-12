-- MAEL-403 : offres de la micro-entreprise sur une base déjà remplie (le seed ne tourne que sur base vide).
-- Prérequis : `npm run db:push` (table services), puis `npm run seed:texts` pour les nouveaux textes du site.
INSERT INTO services (tag, title, text, details, "order") VALUES
  ('Go Panel', 'Modifiez votre site sans m''appeler', 'Vous cliquez sur un texte, une image ou un prix, et vous le changez directement sur la page, un peu comme sur Shopify. Chaque modification est enregistrée comme une version : on peut toujours revenir en arrière.', NULL, 1),
  ('Refonte', 'Un site refait à neuf', 'Je reprends vos textes et vos photos et je refais le site en React. Il est d''abord pensé pour le téléphone, il charge vite et il est facile à trouver sur Google.', 'React, Mobile d''abord, Référencement', 2),
  ('Hébergement', 'En ligne, et entretenu', 'Je mets le site sur mon serveur et je m''en occupe ensuite. Vous n''avez rien à gérer de technique.', 'Nom de domaine, HTTPS, Mises à jour, Sauvegardes', 3);
