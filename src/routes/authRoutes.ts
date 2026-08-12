import { Router, Response } from 'express';
import { AuthRequest, authenticateToken } from '../middleware/auth';
import { validateInscription, validateConnexion } from '../middleware/validation';
import * as userModule from '../modules/userModule';

const router = Router();

router.post('/inscription', validateInscription, async (req: AuthRequest, res: Response) => {
  const resultat = await userModule.inscrire(req.body);
  res.status(201).json({ success: true, data: resultat });
});

router.post('/connexion', validateConnexion, async (req: AuthRequest, res: Response) => {
  const resultat = await userModule.connecter(req.body);
  res.status(200).json({ success: true, data: resultat });
});

router.get('/moi', authenticateToken, async (req: AuthRequest, res: Response) => {
  const utilisateur = await userModule.obtenirParId(req.userId!);
  res.status(200).json({ success: true, data: utilisateur });
});

export default router;
