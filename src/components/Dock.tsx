import { Search, Ticket, Phone, KeyRound, Sparkles } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { Verre } from "./ui/Verre";
import { useApp } from "../app/useApp";

export function Dock() {
  const { accesGestion, reservations, setGuide, setEtapeGuide } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const onglets = [
    { id: "explorer", chemin: "/", label: "Explorer", ico: Search },
    { id: "reservations", chemin: "/reservations", label: "Réservations", ico: Ticket },
    { id: "contact", chemin: "/contact", label: "Contact", ico: Phone },
    ...(accesGestion ? [{ id: "admin", chemin: "/admin", label: "Admin", ico: KeyRound }] : []),
  ];

  return (
    <Verre className="dock">
      {onglets.map((t) => {
        const Ico = t.ico;
        const actif = t.id === "explorer"
          ? location.pathname === "/" || location.pathname.startsWith("/vehicules")
          : location.pathname.startsWith(t.chemin);
        return (
          <button key={t.id} className={`dock__onglet ${actif ? "dock__onglet--actif" : ""}`}
            onClick={() => navigate(t.chemin)}>
            <Ico size={16} />
            <span>{t.label}</span>
            {t.id === "reservations" && reservations.length > 0 && <em className="dock__pastille">{reservations.length}</em>}
          </button>
        );
      })}
      <button className="dock__onglet" onClick={() => { setGuide(true); setEtapeGuide(0); }}>
        <Sparkles size={16} /><span>Guide</span>
      </button>
    </Verre>
  );
}
