/**
 * États représentatifs pour les captures de la galerie (voir capture.mjs).
 * Chaque pose reçoit la page Playwright et amène le prototype dans un état qui montre la direction.
 */
const bouton = (page, nom) => page.getByRole("button", { name: nom }).first();
const fois = async (page, nom, n, pause = 160) => {
  for (let i = 0; i < n; i++) {
    await bouton(page, nom).click({ timeout: 2500 });
    await page.waitForTimeout(pause);
  }
};
/** Fait défiler la racine du prototype de `k` hauteurs de scène à partir de la position courante. */
const defiler = async (page, k) => {
  await page.evaluate((k) => {
    const r = document.querySelector(".g-scene, .scene").firstElementChild;
    r.scrollTo({ top: r.scrollTop + k * r.clientHeight, behavior: "instant" });
  }, k);
  await page.waitForTimeout(700);
};

export const POSES = {
  atlas: {
    1: async (p) => { await fois(p, /Passe suivante/, 7, 260); await p.waitForTimeout(1800); },
  },
  cabinet: {
    1: (p) => fois(p, /^Suivant/, 5),
    2: async (p) => { await bouton(p, /^NON/).click(); await p.waitForTimeout(900); },
  },
  laboratoire: {
    1: (p) => fois(p, /Étape suivante/, 3),
  },
  essai: {
    1: (p) => defiler(p, 3.0),
    2: (p) => defiler(p, 3.0),
    3: (p) => defiler(p, 6.0),
  },
  carnet: {
    1: (p) => fois(p, /Noter la suite/, 7, 420),
    3: async (p) => { await bouton(p, /Tout numériser/).click(); await p.mouse.move(5, 5); await p.waitForTimeout(900); },
  },
  sig: {
    1: (p) => fois(p, /pas à pas/, 6),
    2: async (p) => { await bouton(p, /^Assigner NAD27/).click(); await p.waitForTimeout(500); },
  },
  grammaire: {
    1: (p) => fois(p, /^Étape suivante/, 7, 260),
  },
  territoire: {
    1: (p) => fois(p, /^Ajouter/, 7, 220),
  },
};
