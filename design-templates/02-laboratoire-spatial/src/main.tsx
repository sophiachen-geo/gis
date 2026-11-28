import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Design from "./design/index";
import type { NumExperience } from "./contenu/content";
import "./scene.css";

/** Expérience affichée : #1, #2 ou #3 dans l’adresse. */
const lireExp = (): NumExperience => {
  const n = Number(location.hash.replace(/\D/g, ""));
  return n === 2 || n === 3 ? n : 1;
};

function Demo() {
  const [exp, setExp] = useState<NumExperience>(lireExp);
  useEffect(() => {
    const f = () => setExp(lireExp());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  const surExp = (e: NumExperience) => {
    history.replaceState(null, "", `#${e}`);
    setExp(e);
  };
  return (
    <main className="scene">
      <Design exp={exp} surExp={surExp} />
    </main>
  );
}

createRoot(document.getElementById("racine")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
