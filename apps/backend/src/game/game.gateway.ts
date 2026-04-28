import { Server, Socket } from 'socket.io';
import { gameService } from './game.service';

const AI_DELAY_MS = 900;
const TRICK_DISPLAY_MS = 3000;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Centrální herní smyčka – řeší finalizaci štychů i AI tahy ve správném pořadí
async function runGameFlow(io: Server, gameId: string): Promise<void> {
  while (true) {
    if (gameService.isTrickPendingFinalization(gameId)) {
      await delay(TRICK_DISPLAY_MS);
      const game = gameService.finalizeTrick(gameId);
      io.to(gameId).emit('game:state', game);
      continue;
    }

    if (gameService.isNextPlayerAi(gameId)) {
      await delay(AI_DELAY_MS);
      const game = gameService.aiPlay(gameId);
      io.to(gameId).emit('game:state', game);
      continue;
    }

    break; // čeká člověk nebo hra skončila
  }
}

export function registerGameGateway(io: Server): void {
  io.on('connection', (socket: Socket) => {
    socket.on('game:join', (gameId: string) => socket.join(gameId));
    socket.on('game:leave', (gameId: string) => socket.leave(gameId));

    socket.on('game:play', async ({ gameId, playerId, cardIndex }: {
      gameId: string; playerId: string; cardIndex: number;
    }) => {
      try {
        const game = gameService.playCard(gameId, playerId, cardIndex);
        io.to(gameId).emit('game:state', game);
        await runGameFlow(io, gameId);
      } catch (err) {
        socket.emit('game:error', (err as Error).message);
      }
    });

    socket.on('game:start', async ({ gameId }: { gameId: string }) => {
      try {
        const game = gameService.startRound(gameId);
        io.to(gameId).emit('game:state', game);
        await runGameFlow(io, gameId);
      } catch (err) {
        socket.emit('game:error', (err as Error).message);
      }
    });

    socket.on('game:double', ({ gameId, playerId }: { gameId: string; playerId: string }) => {
      try {
        const game = gameService.declareDouble(gameId, playerId);
        io.to(gameId).emit('game:state', game);
      } catch (err) {
        socket.emit('game:error', (err as Error).message);
      }
    });

    socket.on('game:play-for-self', ({ gameId, playerId }: { gameId: string; playerId: string }) => {
      try {
        const game = gameService.declarePlayForSelf(gameId, playerId);
        io.to(gameId).emit('game:state', game);
      } catch (err) {
        socket.emit('game:error', (err as Error).message);
      }
    });
  });
}
