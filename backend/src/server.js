import http from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './config/socket.js';

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(env.port, env.host, () => {
    console.log(`HireSphere AI server running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

startServer().catch(() => process.exit(1));
