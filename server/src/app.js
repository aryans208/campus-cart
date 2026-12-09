import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import routes from './routes/index.js';
import notFound from './middleware/notFound.js';
import errorHandler from './middleware/errorHandler.js';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import AppError from './utils/AppError.js';
import { apiLimiter } from './middleware/rateLimiters.js';

const app = express();

// Render sits behind a proxy; needed so rate limiting sees the real client IP
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (curl, health checks) that send no Origin header
      if (!origin || env.clientOrigins.includes(origin)) return callback(null, true);
      return callback(new AppError('Origin not allowed by CORS', 403));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

if (env.nodeEnv !== 'test') app.use(morgan(env.isProd ? 'combined' : 'dev'));

// Small body limit: images go through Multer, never through JSON
app.use(express.json({ limit: '10kb' }));

// Strip $ and . keys from input so {"email": {"$gt": ""}} style NoSQL injection cannot work
app.use(mongoSanitize());
app.use(hpp());

app.use('/api', apiLimiter, routes);

app.use(notFound);
app.use(errorHandler);

export default app;
