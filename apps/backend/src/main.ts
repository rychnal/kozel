import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { gameRouter } from './game/game.routes';
import { registerGameGateway } from './game/game.gateway';

const host = process.env.HOST ?? 'localhost';
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: process.env.FRONTEND_URL ?? 'http://localhost:4200', methods: ['GET', 'POST'] },
});

app.use(cors({ origin: process.env.FRONTEND_URL ?? 'http://localhost:4200' }));
app.use(express.json());

app.use('/api', gameRouter);

registerGameGateway(io);

httpServer.listen(port, host, () => {
  console.log(`[ ready ] http://${host}:${port}`);
});
