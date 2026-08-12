import { Clock, Phone } from "lucide-react";
import { Verre } from "./Verre";
import { LogoWhatsApp } from "./LogoWhatsApp";
import { lienAppel, lienWhatsApp } from "../../lib/utils";
import { CONTACT } from "../../lib/mockData";

/* Le message est pré-écrit pour que le client n'ait qu'à appuyer sur
   « envoyer » : il arrive avec le véhicule et les dates déjà dedans,
   au lieu d'un « bonjour » auquel il faut répondre par trois questions. */
export function Joindre({ message, large = false }: { message: string; large?: boolean }) {
  return (
    <div className={`joindre ${large ? "joindre--large" : ""}`}>
      <a className="bouton bouton--whatsapp" href={lienWhatsApp(message)}
        target="_blank" rel="noopener noreferrer">
        <LogoWhatsApp taille={16} /> Écrire sur WhatsApp
      </a>
      <a className="bouton bouton--appel" href={lienAppel()}>
        <Phone size={15} /> Appeler
      </a>
    </div>
  );
}

/* Bandeau court, posé au bas d'une fiche ou d'une confirmation. */
export function BlocJoindre({ titre, texte, message }: { titre: string; texte: string; message: string }) {
  return (
    <Verre className="bloc bloc--joindre">
      <div className="joindre__mot">
        <h3 className="bloc__sous">{titre}</h3>
        <p className="joindre__texte">{texte}</p>
      </div>
      <Joindre message={message} />
      <p className="joindre__heures"><Clock size={12} /> {CONTACT.horaires}</p>
    </Verre>
  );
}
