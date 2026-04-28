import { Router, Request, Response } from 'express';
import { gameService } from './game.service';

export const gameRouter = Router();

gameRouter.post('/games', (req: Request, res: Response) => {
  const { playerNames } = req.body as { playerNames: string[] };

  if (!Array.isArray(playerNames) || playerNames.length < 3 || playerNames.length > 6) {
    res.status(400).json({ error: 'playerNames must be an array of 3–6 names' });
    return;
  }

  const game = gameService.createGame(playerNames);
  res.status(201).json(game);
});

gameRouter.get('/games/:gameId', (req: Request, res: Response) => {
  const game = gameService.getGame(req.params.gameId);
  if (!game) {
    res.status(404).json({ error: 'Game not found' });
    return;
  }
  res.json(game);
});

gameRouter.post('/games/:gameId/double', (req: Request, res: Response) => {
  const { playerId } = req.body as { playerId: string };
  try {
    const game = gameService.declareDouble(req.params.gameId, playerId);
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

gameRouter.post('/games/:gameId/play-for-self', (req: Request, res: Response) => {
  const { playerId } = req.body as { playerId: string };
  try {
    const game = gameService.declarePlayForSelf(req.params.gameId, playerId);
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

gameRouter.post('/games/:gameId/start', (req: Request, res: Response) => {
  try {
    const game = gameService.startRound(req.params.gameId);
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

gameRouter.post('/games/:gameId/play', (req: Request, res: Response) => {
  const { playerId, cardIndex } = req.body as { playerId: string; cardIndex: number };
  try {
    const game = gameService.playCard(req.params.gameId, playerId, cardIndex);
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});

gameRouter.post('/games/:gameId/misdeal', (req: Request, res: Response) => {
  const { dealerId } = req.body as { dealerId: string };
  try {
    const game = gameService.penalizeMisdeal(req.params.gameId, dealerId);
    res.json(game);
  } catch (err) {
    res.status(400).json({ error: (err as Error).message });
  }
});
