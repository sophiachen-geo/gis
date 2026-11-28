import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppModule } from "./plateforme/App";
import { MODULE_DRS } from "./modules/drs/module";

createRoot(document.getElementById("racine")!).render(
  <StrictMode>
    <AppModule module={MODULE_DRS} />
  </StrictMode>,
);
