import { Request, Response, NextFunction } from 'express';

export function requireApiKey(req: Request, res: Response, next: NextFunction) {
  const key = req.headers['x-api-key'];
  const expected = process.env.API_KEY;
  if (expected && key !== expected) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

export function validateWebhookSecret(req: Request, res: Response, next: NextFunction) {
  const secret = req.headers['x-webhook-secret'];
  const expected = process.env.WEBHOOK_SECRET;
  if (expected && secret !== expected) {
    res.status(401).json({ error: 'Invalid webhook secret' });
    return;
  }
  next();
}
