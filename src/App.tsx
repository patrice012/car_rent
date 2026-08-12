import { useRef } from "react";
import { Route, Routes, Outlet, useNavigate } from "react-router-dom";
import { Car, HelpCircle } from "lucide-react";
import { Verre } from "./components/ui/Verre";
import { LogoWhatsApp } from "./components/ui/LogoWhatsApp";
import { Dock } from "./components/Dock";
import { Guide } from "./components/Guide";
import { useApp } from "./app/useApp";
import { lienWhatsApp, MOT_GENERAL } from "./lib/utils";

import Explorer from "./pages/Explorer";
import VehiculePage from "./pages/VehiculePage";
import PaiementPage from "./pages/PaiementPage";
import ConfirmationPage from "./pages/ConfirmationPage";
import ReservationsPage from "./pages/ReservationsPage";
import ContactPage from "./pages/ContactPage";
import ConnexionPage from "./pages/ConnexionPage";
import AdminPage from "./pages/AdminPage";

function RootLayout() {
  const { accesGestion, guide, etapeGuide, setEtapeGuide, setGuide } = useApp();
  const navigate = useNavigate();
  const clics = useRef({ n: 0, t: 0 });

  /* Trois appuis rapides sur le logo ouvrent l'espace gestion. */
  const toucherLogo = () => {
    const t = Date.now();
    clics.current.n = t - clics.current.t < 1200 ? clics.current.n + 1 : 1;
    clics.current.t = t;
    if (clics.current.n >= 3) {
      clics.current.n = 0;
      navigate(accesGestion ? "/admin" : "/connexion");
    }
  };

  return (
    <div className="app">
      <div className="nuit" aria-hidden="true">
        <div className="halo halo--indigo" />
        <div className="halo halo--laterite" />
        <div className="halo halo--sodium" />
        <div className="horizon" />
        <div className="asphalte" />
      </div>

      <main className="cadre">
        <header className="tete">
          <div className="marque">
            <button className="marque__signe" onClick={toucherLogo} aria-label="Velum">
              <Car size={18} strokeWidth={2.2} />
            </button>
            <span className="marque__nom">Velum</span>
            <span className="marque__pays">Togo</span>
          </div>
          <div className="tete__actions">
            <Verre as="a" className="pastille pastille--whatsapp" href={lienWhatsApp(MOT_GENERAL)}
              target="_blank" rel="noopener noreferrer" aria-label="Nous écrire sur WhatsApp">
              <LogoWhatsApp taille={17} />
            </Verre>
            <Verre as="button" className="pastille" onClick={() => { setGuide(true); setEtapeGuide(0); }} aria-label="Ouvrir le guide">
              <HelpCircle size={17} />
            </Verre>
          </div>
        </header>

        <Outlet />
      </main>

      <Dock />

      {guide && <Guide etape={etapeGuide} setEtape={setEtapeGuide} fermer={() => setGuide(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route path="/" element={<Explorer />} />
        <Route path="/vehicules/:id" element={<VehiculePage />} />
        <Route path="/vehicules/:id/paiement" element={<PaiementPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/reservations" element={<ReservationsPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/connexion" element={<ConnexionPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Route>
    </Routes>
  );
}
