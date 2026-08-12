import { Clock, MapPin, MessageSquare, Phone, Sparkles } from "lucide-react";
import { Verre } from "../components/ui/Verre";
import { Joindre } from "../components/ui/Joindre";
import { NumeroCopiable } from "../components/ui/NumeroCopiable";
import { AGENCES, CONTACT } from "../lib/mockData";
import { MOT_GENERAL } from "../lib/utils";
import { useApp } from "../app/useApp";

export default function ContactPage() {
  const { choisi, motVehicule } = useApp();
  const message = choisi ? motVehicule : MOT_GENERAL;

  return (
    <section className="vue vue--etroite">
      <h1 className="titre titre--petit">Parlons-en de vive voix</h1>
      <p className="soustitre">
        Une question sur un véhicule, une date qui ne colle pas, un retrait
        à votre hôtel ? Écrivez-nous ou appelez-nous : quelqu'un répond.
      </p>

      <Verre className="bloc">
        <Joindre message={message} large />
        <p className="joindre__heures joindre__heures--seul">
          <Clock size={12} /> {CONTACT.horaires}
        </p>
        <div className="numeros">
          <NumeroCopiable label="WhatsApp" numero={CONTACT.whatsapp} ico={MessageSquare} />
          <NumeroCopiable label="Téléphone" numero={CONTACT.appel} ico={Phone} />
        </div>
      </Verre>

      <Verre className="bloc">
        <h3 className="bloc__sous">Nos points de retrait</h3>
        <ul className="agences">
          {AGENCES.map((a) => (
            <li key={a} className="agences__ligne"><MapPin size={13} /> {a}</li>
          ))}
        </ul>
        <p className="agences__note">
          Tous dans le Grand Lomé. Le véhicule se prend et se rend ici — rien
          ne vous empêche ensuite de rouler jusqu'à Kpalimé, Kara ou Dapaong.
        </p>
      </Verre>

      <Verre className="bloc bloc--conseil">
        <Sparkles size={15} />
        <p>
          Pour aller vite, dites-nous d'emblée le véhicule qui vous intéresse,
          vos dates et l'agence de retrait. Si vous partez d'une fiche véhicule,
          le message WhatsApp est déjà rempli avec tout cela.
        </p>
      </Verre>
    </section>
  );
}
