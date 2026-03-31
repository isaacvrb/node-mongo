import 'dotenv/config';
import cors from 'cors';
import helmet from 'helmet';
import express, { urlencoded } from 'express';
import rateLimit from 'express-rate-limit';
import { router } from './routes';
import { notFound } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

export const app = express();

app.use(helmet());
app.use(cors());
app.use(limiter);
app.disable('x-powered-by');
app.use(urlencoded({ extended: true, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));

app.use(router);

app.use(notFound);
app.use(errorHandler);
