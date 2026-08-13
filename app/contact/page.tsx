// Remplace l'écran interne `ecran === "contact"` (`SOURCE:1195`) par une
// route dédiée. Le message pré-rempli était `choisi ? motVehicule :
// MOT_GENERAL` dans la source (dépendant du véhicule en cours de
// consultation) ; ici, sans cet état partagé entre écrans, la route générique
// se limite à `MOT_GENERAL`, seule interface listée par le brief de la
// tâche 13.
import Contact from "@/components/ui/Contact";
import { MOT_GENERAL } from "@/lib/constantes";

export const metadata = {
  title: "Nous joindre — Velum Togo",
  description: "Téléphone, WhatsApp et horaires de Velum Togo, à Lomé.",
};

export default function PageContact() {
  return <Contact message={MOT_GENERAL} />;
}
