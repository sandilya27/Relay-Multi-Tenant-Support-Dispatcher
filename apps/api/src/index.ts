import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { HealthCheck } from '@workspace/types';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Relay API is running' });
});

app.get('/health', (req, res) => {
  const health: HealthCheck = {
    status: 'ok',
    timestamp: new Date().toISOString(),
  };
  res.json(health);
});

app.listen(port, () => {
  console.log(`🚀 Server ready at http://localhost:${port}`);
});
