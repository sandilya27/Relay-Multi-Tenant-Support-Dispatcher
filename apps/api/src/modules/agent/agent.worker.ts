import { Worker, Job } from 'bullmq';
import { redis } from '../../lib/redis.js';
import { AgentService } from './agent.service.js';
import { AGENT_QUEUE_NAME } from './agent.queue.js';
import { logger } from '../../middleware/logger.js';

export const agentWorker = new Worker(
  AGENT_QUEUE_NAME,
  async (job: Job) => {
    const { ticketId, tenantId } = job.data;
    
    logger.info({ jobId: job.id, ticketId }, 'Worker processing job');
    
    const agent = new AgentService(ticketId, tenantId);
    await agent.process();
    
    logger.info({ jobId: job.id, ticketId }, 'Worker finished job');
  },
  {
    connection: redis,
    concurrency: 5,
  }
);

agentWorker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, error: err }, 'Worker job failed');
});
