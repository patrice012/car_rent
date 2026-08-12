import { Router, Response } from 'express';
import { AuthRequest, authenticateToken, requireAdmin } from '../middleware/auth';
import { validateReservation, validateChangementStatut } from '../middleware/validation';
import * as reservationModule from '../modules/reservationModule';

const router = Router();

router.post('/', authenticateToken, validateReservation, async (req: AuthRequest, res: Response) => {
  const reservation = await reservationModule.creer({ ...req.body, clientId: req.userId! });
  res.status(201).json({ success: true, data: reservation });
});

router.get('/mes-reservations', authenticateToken, async (req: AuthRequest, res: Response) => {
  const reservations = await reservationModule.mesReservations(req.userId!);
  res.status(200).json({ success: true, data: reservations });
});

router.get('/', authenticateToken, requireAdmin, async (_req: AuthRequest, res: Response) => {
  const reservations = await reservationModule.toutesLesReservations();
  res.status(200).json({ success: true, data: reservations });
});

router.patch('/:id/statut', authenticateToken, requireAdmin, validateChangementStatut, async (req: AuthRequest, res: Response) => {
  const reservation = await reservationModule.changerStatut(String(req.params.id), req.body.statut);
  res.status(200).json({ success: true, data: reservation });
});

export default router;
