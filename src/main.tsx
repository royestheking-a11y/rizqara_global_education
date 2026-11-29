import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./app/App";
import "./styles/index.css";
import { initTranslation, patchDomForTranslation } from "./app/services/translate";
import { initClickTracking } from "./app/services/analytics";

patchDomForTranslation();
initTranslation();
initClickTracking();

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>
);
  