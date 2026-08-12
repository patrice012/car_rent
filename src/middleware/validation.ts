import { Request, Response, NextFunction } from 'express';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateInscription = (req: Request, res: Response, next: NextFunction): void => {
  const { email, telephone, motDePasse, nom } = req.body;

  if (!email && !telephone) {
    res.status(400).json({ success: false, error: 'Un email ou un numéro de téléphone est requis' });
    return;
  }
  if (email && (typeof email !== 'string' || !EMAIL_REGEX.test(email))) {
    res.status(400).json({ success: false, error: 'Email invalide' });
    return;
  }
  if (!motDePasse || typeof motDePasse !== 'string' || motDePasse.length < 6) {
    res.status(400).json({ success: false, error: 'Le mot de passe doit faire au moins 6 caractères' });
    return;
  }
  if (!nom || typeof nom !== 'string' || !nom.trim()) {
    res.status(400).json({ success: false, error: 'Le nom est requis' });
    return;
  }
  next();
};

export const validateConnexion = (req: Request, res: Response, next: NextFunction): void => {
  const { identifiant, motDePasse } = req.body;
  if (!identifiant || typeof identifiant !== 'string') {
    res.status(400).json({ success: false, error: 'Email ou téléphone requis' });
    return;
  }
  if (!motDePasse || typeof motDePasse !== 'string') {
    res.status(400).json({ success: false, error: 'Mot de passe requis' });
    return;
  }
  next();
};

export const validateVehicule = (req: Request, res: Response, next: NextFunction): void => {
  const { marque, modele } = req.body;
  if (!marque || typeof marque !== 'string' || !marque.trim()) {
    res.status(400).json({ success: false, error: 'La marque est requise' });
    return;
  }
  if (!modele || typeof modele !== 'string' || !modele.trim()) {
    res.status(400).json({ success: false, error: 'Le modèle est requis' });
    return;
  }
  next();
};

export const validateReservation = (req: Request, res: Response, next: NextFunction): void => {
  const { vehiculeId, agence, depart, retour, moyenPaiement } = req.body;
  if (!vehiculeId || typeof vehiculeId !== 'string') {
    res.status(400).json({ success: false, error: 'Véhicule requis' });
    return;
  }
  if (!agence || typeof agence !== 'string') {
    res.status(400).json({ success: false, error: 'Agence requise' });
    return;
  }
  if (!depart || !retour) {
    res.status(400).json({ success: false, error: 'Dates de départ et de retour requises' });
    return;
  }
  if (!['tmoney', 'flooz', 'carte', 'especes'].includes(moyenPaiement)) {
    res.status(400).json({ success: false, error: 'Moyen de paiement invalide' });
    return;
  }
  next();
};

export const validateChangementStatut = (req: Request, res: Response, next: NextFunction): void => {
  const { statut } = req.body;
  if (!['confirmee', 'annulee', 'terminee', 'no_show'].includes(statut)) {
    res.status(400).json({ success: false, error: 'Statut invalide' });
    return;
  }
  next();
};
