import express, { type Request, type Response } from 'express';


export const availabilityRouter = express.Router({ caseSensitive: true, strict: true });

availabilityRouter.get('/', (req: Request, res: Response) => {
  res.send('availability');
});

availabilityRouter.get('/events', (req: Request, res: Response) => {
  res.send('This is the events route');
});

