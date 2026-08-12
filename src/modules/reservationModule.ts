import Reservation, { IReservation, MoyenPaiement } from '../models/Reservation';
import Vehicule from '../models/Vehicule';
import { AppError } from '../utils/AppError';

interface OptionEntree {
  id: string;
  label: string;
  prix: number;
  parJour: boolean;
  montant: number;
}

interface CreationEntree {
  clientId: string;
  vehiculeId: string;
  agence: string;
  depart: string; // ISO yyyy-mm-dd
  retour: string;
  options: OptionEntree[];
  moyenPaiement: MoyenPaiement;
}

const LETTRES = 'ABCDEFGHJKLMNPRSTVWXYZ';

function genererRef(): string {
  const lettre = () => LETTRES[Math.floor(Math.random() * LETTRES.length)];
  return `${Math.floor(Math.random() * 9000) + 1000}-${lettre()}${lettre()}`;
}

function nbJours(depart: Date, retour: Date): number {
  return Math.max(1, Math.round((retour.getTime() - depart.getTime()) / 86_400_000) || 1);
}

const FRAIS_DOSSIER = 5000;

/** Une réservation active occupe le véhicule sur ses dates ; annulée/terminée/no-show ne bloquent rien. */
const STATUTS_ACTIFS = ['en_attente', 'confirmee'];

async function verifierDisponibilite(vehiculeId: string, depart: Date, retour: Date, exclureId?: string) {
  const conflit = await Reservation.findOne({
    vehiculeId,
    statut: { $in: STATUTS_ACTIFS },
    depart: { $lt: retour },
    retour: { $gt: depart },
    ...(exclureId ? { _id: { $ne: exclureId } } : {}),
  });
  if (conflit) {
    throw new AppError('Ce véhicule est déjà réservé sur une partie de ces dates', 409);
  }
}

export async function creer(entree: CreationEntree): Promise<IReservation> {
  const depart = new Date(entree.depart);
  const retour = new Date(entree.retour);
  if (Number.isNaN(depart.getTime()) || Number.isNaN(retour.getTime()) || retour <= depart) {
    throw new AppError('Dates de réservation invalides', 400);
  }

  const vehicule = await Vehicule.findById(entree.vehiculeId);
  if (!vehicule) {
    throw new AppError('Véhicule introuvable', 404);
  }

  await verifierDisponibilite(entree.vehiculeId, depart, retour);

  const jours = nbJours(depart, retour);
  const base = vehicule.prix * jours;
  const sommeOptions = entree.options.reduce((s, o) => s + o.montant, 0);
  const total = base + sommeOptions + FRAIS_DOSSIER;

  // Une collision de référence est improbable mais pas impossible : on retente.
  for (let tentative = 0; tentative < 5; tentative++) {
    try {
      return await Reservation.create({
        ref: genererRef(),
        clientId: entree.clientId,
        vehiculeId: entree.vehiculeId,
        agence: entree.agence,
        depart,
        retour,
        jours,
        options: entree.options,
        total,
        moyenPaiement: entree.moyenPaiement,
        statutPaiement: 'en_attente',
      });
    } catch (error: any) {
      if (error?.code === 11000 && tentative < 4) continue; // référence déjà prise
      throw error;
    }
  }
  throw new AppError('Impossible de générer une référence de réservation', 500);
}

export async function mesReservations(clientId: string) {
  return Reservation.find({ clientId }).populate('vehiculeId').sort({ createdAt: -1 });
}

export async function toutesLesReservations() {
  return Reservation.find().populate('vehiculeId').populate('clientId', 'nom email telephone').sort({ createdAt: -1 });
}

const TRANSITIONS_AUTORISEES: Record<string, string[]> = {
  en_attente: ['confirmee', 'annulee'],
  confirmee: ['annulee', 'terminee', 'no_show'],
};

export async function changerStatut(id: string, nouveauStatut: string) {
  const reservation = await Reservation.findById(id);
  if (!reservation) {
    throw new AppError('Réservation introuvable', 404);
  }

  const autorises = TRANSITIONS_AUTORISEES[reservation.statut] || [];
  if (!autorises.includes(nouveauStatut)) {
    throw new AppError(`Impossible de passer de « ${reservation.statut} » à « ${nouveauStatut} »`, 400);
  }

  reservation.statut = nouveauStatut as IReservation['statut'];
  await reservation.save();
  return reservation;
}
