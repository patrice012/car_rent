"use client";

// Extrait verbatim de `velum-togo-location-vehicules_1.jsx` (SOURCE:567-618).
// "use client" : compose `NumeroCopiable`, qui a besoin de `navigator.clipboard`
// et d'un état local.
import { Clock, MapPin, MessageSquare, Phone, Sparkles } from "lucide-react";

import { AGENCES, CONTACT } from "@/lib/constantes";

import Verre from "./Verre";
import Joindre from "./Joindre";
import NumeroCopiable from "./NumeroCopiable";
import styles from "./contact.module.css";

export type ProprietesContact = {
  message: string;
};

export default function Contact({ message }: ProprietesContact) {
  return (
    <section className={`${styles.vue} ${styles["vue--etroite"]}`}>
      <h1 className={`${styles.titre} ${styles["titre--petit"]}`}>Parlons-en de vive voix</h1>
      <p className={styles.soustitre}>
        Une question sur un véhicule, une date qui ne colle pas, un retrait
        à votre hôtel ? Écrivez-nous ou appelez-nous : quelqu&apos;un répond.
      </p>

      <Verre className={styles.bloc}>
        <Joindre message={message} large />
        <p className={`${styles.joindre__heures} ${styles["joindre__heures--seul"]}`}>
          <Clock size={12} /> {CONTACT.horaires}
        </p>
        <div className={styles.numeros}>
          <NumeroCopiable label="WhatsApp" numero={CONTACT.whatsapp} ico={MessageSquare} />
          <NumeroCopiable label="Téléphone" numero={CONTACT.appel} ico={Phone} />
        </div>
      </Verre>

      <Verre className={styles.bloc}>
        <h3 className={styles.bloc__sous}>Nos points de retrait</h3>
        <ul className={styles.agences}>
          {AGENCES.map((a) => (
            <li key={a} className={styles.agences__ligne}>
              <MapPin size={13} /> {a}
            </li>
          ))}
        </ul>
        <p className={styles.agences__note}>
          Tous dans le Grand Lomé. Le véhicule se prend et se rend ici — rien
          ne vous empêche ensuite de rouler jusqu&apos;à Kpalimé, Kara ou Dapaong.
        </p>
      </Verre>

      <Verre className={`${styles.bloc} ${styles["bloc--conseil"]}`}>
        <Sparkles size={15} />
        <p>
          Pour aller vite, dites-nous d&apos;emblée le véhicule qui vous intéresse,
          vos dates et l&apos;agence de retrait. Si vous partez d&apos;une fiche véhicule,
          le message WhatsApp est déjà rempli avec tout cela.
        </p>
      </Verre>
    </section>
  );
}
