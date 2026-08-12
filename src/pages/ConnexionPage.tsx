import { useNavigate } from "react-router-dom";
import { Connexion } from "../features/admin/Connexion";
import { ModeDemo } from "../features/admin/ModeDemo";
import { EN_LIGNE } from "../lib/supabase";
import { useApp } from "../app/useApp";

export default function ConnexionPage() {
  const { setVisiteDemo } = useApp();
  const navigate = useNavigate();

  return EN_LIGNE
    ? <Connexion abandonner={() => navigate("/")} />
    : <ModeDemo
        retour={() => navigate("/")}
        visiter={() => { setVisiteDemo(true); navigate("/admin"); }} />;
}
