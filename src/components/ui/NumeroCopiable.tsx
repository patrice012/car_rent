import { useState } from "react";
import { Check, Copy, type LucideIcon } from "lucide-react";

/* Un numéro qu'on peut copier : sur un ordinateur, « Appeler » n'ouvre
   souvent rien du tout, il faut pouvoir emporter le numéro ailleurs. */
export function NumeroCopiable({ label, numero, ico: Ico }: { label: string; numero: string; ico: LucideIcon }) {
  const [copie, setCopie] = useState(false);

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(numero.replace(/\s/g, ""));
      setCopie(true);
      setTimeout(() => setCopie(false), 1800);
    } catch {
      /* Navigateur qui refuse le presse-papiers : le numéro reste
         affiché en clair juste à côté, rien n'est perdu. */
    }
  };

  return (
    <div className="numero">
      <span className="numero__ico"><Ico size={15} /></span>
      <div className="numero__texte">
        <span className="numero__label">{label}</span>
        <strong className="numero__valeur">{numero}</strong>
      </div>
      <button className="numero__copier" onClick={copier} aria-label={`Copier le numéro ${label}`}>
        {copie ? <Check size={14} strokeWidth={3} /> : <Copy size={14} />}
      </button>
    </div>
  );
}
