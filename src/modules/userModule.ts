import bcrypt from 'bcrypt';
import User, { IUser } from '../models/User';
import { generateToken } from '../middleware/auth';
import { AppError } from '../utils/AppError';

const ROUNDS_SEL = 10;

interface InscriptionInput {
  email?: string;
  telephone?: string;
  motDePasse: string;
  nom: string;
}

interface ConnexionInput {
  identifiant: string; // email ou téléphone
  motDePasse: string;
}

function versReponse(user: IUser) {
  return {
    id: String(user._id),
    email: user.email,
    telephone: user.telephone,
    nom: user.nom,
    role: user.role,
  };
}

export async function inscrire(input: InscriptionInput) {
  const { email, telephone, motDePasse, nom } = input;

  if (!email && !telephone) {
    throw new AppError('Un email ou un numéro de téléphone est requis', 400);
  }

  const existant = await User.findOne(
    email ? { email: email.toLowerCase() } : { telephone },
  );
  if (existant) {
    throw new AppError('Un compte existe déjà avec cet identifiant', 409);
  }

  const motDePasseHash = await bcrypt.hash(motDePasse, ROUNDS_SEL);
  const user = await User.create({
    email: email?.toLowerCase(),
    telephone,
    motDePasseHash,
    nom,
    role: 'client',
  });

  const token = generateToken(String(user._id), user.role);
  return { token, user: versReponse(user) };
}

export async function connecter(input: ConnexionInput) {
  const identifiant = input.identifiant.trim().toLowerCase();
  const user = await User.findOne({
    $or: [{ email: identifiant }, { telephone: input.identifiant.trim() }],
  });

  if (!user) {
    throw new AppError('Identifiant ou mot de passe incorrect', 401);
  }

  const valide = await bcrypt.compare(input.motDePasse, user.motDePasseHash);
  if (!valide) {
    throw new AppError('Identifiant ou mot de passe incorrect', 401);
  }

  const token = generateToken(String(user._id), user.role);
  return { token, user: versReponse(user) };
}

export async function obtenirParId(userId: string) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('Compte introuvable', 404);
  }
  return versReponse(user);
}
