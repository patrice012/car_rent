/**
 * Crée l'unique compte administrateur, hors de toute route d'inscription publique.
 * Usage : renseigner ADMIN_EMAIL/ADMIN_TELEPHONE, ADMIN_MOT_DE_PASSE, ADMIN_NOM dans .env,
 * puis `npm run seed:admin`.
 */
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../config/database';
import User from '../models/User';

dotenv.config();

async function main() {
  const email = process.env.ADMIN_EMAIL || undefined;
  const telephone = process.env.ADMIN_TELEPHONE || undefined;
  const motDePasse = process.env.ADMIN_MOT_DE_PASSE;
  const nom = process.env.ADMIN_NOM || 'Admin';

  if (!email && !telephone) {
    throw new Error('Renseignez ADMIN_EMAIL ou ADMIN_TELEPHONE dans .env');
  }
  if (!motDePasse) {
    throw new Error('Renseignez ADMIN_MOT_DE_PASSE dans .env');
  }

  await connectDatabase();

  const existant = await User.findOne(email ? { email: email.toLowerCase() } : { telephone });
  if (existant) {
    console.log('ℹ️ Un compte existe déjà avec cet identifiant — mise à jour du rôle en admin.');
    existant.role = 'admin';
    await existant.save();
  } else {
    const motDePasseHash = await bcrypt.hash(motDePasse, 10);
    await User.create({
      email: email?.toLowerCase(),
      telephone,
      motDePasseHash,
      nom,
      role: 'admin',
    });
    console.log('✅ Compte administrateur créé.');
  }

  await disconnectDatabase();
}

main().catch((error) => {
  console.error('❌', error.message || error);
  process.exit(1);
});
