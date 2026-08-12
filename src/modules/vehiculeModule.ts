import Vehicule, { IVehicule } from '../models/Vehicule';
import { AppError } from '../utils/AppError';

export async function lister() {
  return Vehicule.find().sort({ createdAt: 1 });
}

export async function obtenirParId(id: string) {
  const vehicule = await Vehicule.findById(id);
  if (!vehicule) {
    throw new AppError('Véhicule introuvable', 404);
  }
  return vehicule;
}

export async function creer(donnees: Partial<IVehicule>) {
  if (!donnees.marque?.trim() || !donnees.modele?.trim()) {
    throw new AppError('Marque et modèle sont requis', 400);
  }
  return Vehicule.create(donnees);
}

export async function modifier(id: string, donnees: Partial<IVehicule>) {
  const vehicule = await Vehicule.findByIdAndUpdate(id, donnees, { new: true, runValidators: true });
  if (!vehicule) {
    throw new AppError('Véhicule introuvable', 404);
  }
  return vehicule;
}

export async function supprimer(id: string) {
  const vehicule = await Vehicule.findByIdAndDelete(id);
  if (!vehicule) {
    throw new AppError('Véhicule introuvable', 404);
  }
}
