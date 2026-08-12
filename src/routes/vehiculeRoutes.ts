import { Router, Request, Response } from 'express';
import { authenticateToken, requireAdmin } from '../middleware/auth';
import { validateVehicule } from '../middleware/validation';
import * as vehiculeModule from '../modules/vehiculeModule';

const router = Router();

router.get('/', async (_req: Request, res: Response) => {
  const vehicules = await vehiculeModule.lister();
  res.status(200).json({ success: true, data: vehicules });
});

router.get('/:id', async (req: Request, res: Response) => {
  const vehicule = await vehiculeModule.obtenirParId(String(req.params.id));
  res.status(200).json({ success: true, data: vehicule });
});

router.post('/', authenticateToken, requireAdmin, validateVehicule, async (req: Request, res: Response) => {
  const vehicule = await vehiculeModule.creer(req.body);
  res.status(201).json({ success: true, data: vehicule });
});

router.put('/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  const vehicule = await vehiculeModule.modifier(String(req.params.id), req.body);
  res.status(200).json({ success: true, data: vehicule });
});

router.delete('/:id', authenticateToken, requireAdmin, async (req: Request, res: Response) => {
  await vehiculeModule.supprimer(String(req.params.id));
  res.status(204).send();
});

export default router;
