import { seedSiteTexts } from "./siteTexts.defaults.js";

seedSiteTexts()
  .then(() => {
    console.log("✓ Textes du site ajoutés");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Erreur :", err);
    process.exit(1);
  });
