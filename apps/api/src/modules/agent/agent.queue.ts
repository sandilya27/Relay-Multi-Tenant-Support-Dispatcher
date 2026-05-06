import { Queue } from 'bullmq';
import { redis } from '../../lib/redis.js';

export const AGENT_QUEUE_NAME = 'agent-dispatch';

export const agentQueue = new Queue(AGENT_QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
  },
});

export async function addAgentJob(ticketId: string, tenantId: string) {
  await agentQueue.add('process-ticket', { ticketId, tenantId });
}
