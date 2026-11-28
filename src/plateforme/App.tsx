/** Application d’un module : routes des deux modes et des ressources. */
import { useEffect } from "react";
import type { ModuleDef } from "./types";
import { ContexteModule, ContexteMode } from "./contexte";
import { useRoute } from "./routeur";
import { Presentation, VueNotes } from "./Presentation";
import { Diaporama } from "./Diaporama";
import { Accueil, PageChapitre, Glossaire, References, Resume, PageRessource } from "./Exploration";
import "@fontsource-variable/archivo/wdth.css";
import "./style/plateforme.css";
import "./style/vues.css";
import "./style/echelle.css";
import "./style/diaporama.css";

export function AppModule({ module }: { module: ModuleDef }) {
  const route = useRoute();
  useEffect(() => {
    document.documentElement.lang = "fr-CA";
    document.documentElement.dataset.vue = route.vue;
  }, [route.vue]);
  let vue;
  switch (route.vue) {
    case "presenter": vue = module.diaporama ? <Diaporama etape={route.etape} rev={route.rev} /> : <Presentation etape={route.etape} rev={route.rev} />; break;
    case "notes": vue = <VueNotes />; break;
    case "chapitre": vue = <PageChapitre n={route.n} />; break;
    case "glossaire": vue = <Glossaire terme={route.terme} />; break;
    case "references": vue = <References refId={route.ref} />; break;
    case "resume": vue = <Resume />; break;
    case "page": vue = <PageRessource id={route.id} />; break;
    default: vue = <Accueil />;
  }
  return (
    <ContexteModule.Provider value={module}>
      <ContexteMode.Provider value="exploration">{vue}</ContexteMode.Provider>
    </ContexteModule.Provider>
  );
}
