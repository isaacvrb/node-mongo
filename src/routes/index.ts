import { Router } from 'express';
import { userRoutes } from './user.routes';

export const router = Router();

router.get('/ping', (req, res) => {
  res.json({ pong: true });
});

router.use('/users', userRoutes);
