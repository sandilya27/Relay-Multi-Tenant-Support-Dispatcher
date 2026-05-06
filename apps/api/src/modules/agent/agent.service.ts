import { db } from '../../lib/db.js';
import { llmClient, AGENT_TOOLS } from '../../lib/llm.js';
import { generateEmbedding } from '../../lib/embeddings.js';
import { env } from '../../config/env.js';
import { logger } from '../../middleware/logger.js';

export class AgentService {
  private maxKbScore = 0;
  private proposedPublicResponse: string | null = null;
  private proposedInternalNote: string | null = null;
  private isEscalated = false;

  constructor(private ticketId: string, private tenantId: string) {}

  async process() {
    logger.info({ ticketId: this.ticketId, tenantId: this.tenantId }, 'Agent starting to process ticket');

    await db.ticket.update({
      where: { id: this.ticketId },
      data: { agentStatus: 'PROCESSING' },
    });

    try {
      const ticket = await db.ticket.findUnique({
        where: { id: this.ticketId },
        include: { tenant: true },
      });

      if (!ticket) return;

      const systemPrompt = `You are a helpful support agent for ${ticket.tenant.name}.
Your goal is to solve the customer's ticket or prepare it for a human agent.

MANDATORY PROTOCOL:
1. You MUST ALWAYS start by calling 'get_customer_info' with the customer's email (${ticket.customerEmail}).
2. You MUST ALWAYS call 'search_kb' to find relevant documentation.
3. Use 'set_priority' to update the ticket based on tier (GOLD = HIGH).
4. Use 'propose_resolution' if you find a potential answer.
5. If the KB doesn't help, call 'escalate_to_human'.
6. Only after completing the protocol should you formulate your final response.

NEVER hallucinate. If unsure, escalate.
FORMATTING HINT: One space between function name and args. Example: set_priority {"priority": "HIGH", "reasoning": "..."}`;

      const messages: any[] = [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Subject: ${ticket.subject}\n\nContent: ${ticket.content}` },
      ];

      for (let i = 0; i < 5; i++) {
        const response = await llmClient.chat.completions.create({
          model: env.LLM_PROVIDER === 'groq' ? env.GROQ_MODEL : env.OPENAI_MODEL,
          messages,
          tools: AGENT_TOOLS as any,
          tool_choice: 'auto',
        });

        const message = response.choices[0]!.message;
        messages.push(message);

        if (!message.tool_calls || message.tool_calls.length === 0) {
          break;
        }

        for (const toolCall of (message.tool_calls as any[])) {
          const functionName = toolCall.function.name;
          let args: any;
          try {
            args = JSON.parse(toolCall.function.arguments);
          } catch (e) {
            args = { error: 'Failed to parse tool arguments' };
          }
          
          let result: any;
          try {
            if (functionName === 'get_customer_info') {
              result = await this.getCustomerInfo(args.customer_email);
            } else if (functionName === 'search_kb') {
              result = await this.searchKb(args.query);
            } else if (functionName === 'escalate_to_human') {
              result = await this.escalateToHuman(args.reason);
            } else if (functionName === 'set_priority') {
              result = await this.setPriority(args.priority, args.reasoning);
            } else if (functionName === 'propose_resolution') {
              result = await this.proposeResolution(args.public_response, args.internal_note);
            }
          } catch (toolError: any) {
            logger.error({ toolError, functionName }, 'Tool execution failed');
            result = { error: toolError.message || 'Tool execution failed' };
          }

          messages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });

          await db.agentTrace.create({
            data: {
              ticketId: this.ticketId,
              action: `Tool Call: ${functionName}`,
              thought: message.content || `Executing ${functionName} based on protocol.`,
              observation: typeof result === 'string' ? result : JSON.stringify(result),
            },
          });
        }
      }

      // DETERMINISTIC DECISION ENGINE
      const confidence = Math.round(this.maxKbScore * 100);
      
      const shouldAutoResolve = confidence >= 50 && !this.isEscalated && !!this.proposedPublicResponse;

      await db.ticket.update({
        where: { id: this.ticketId },
        data: {
          status: shouldAutoResolve ? 'RESOLVED' : 'PENDING',
          assignedTo: shouldAutoResolve ? null : 'HUMAN_QUEUE',
          resolvedBy: shouldAutoResolve ? 'AI' : null,
          confidenceScore: confidence,
          kbSimilarityScore: this.maxKbScore,
          publicResponse: this.proposedPublicResponse,
          suggestedResolution: this.proposedInternalNote,
          agentStatus: 'DONE',
        },
      });

      // Final Trace for transparency
      await db.agentTrace.create({
        data: {
          ticketId: this.ticketId,
          action: 'Final Decision',
          thought: `Engine Decision: confidence=${confidence}% (Score: ${this.maxKbScore.toFixed(4)}). Auto-Resolve: ${shouldAutoResolve}`,
          observation: shouldAutoResolve ? 'Ticket Resolved by AI' : 'Ticket Routed to Human',
        },
      });

    } catch (error: any) {
      logger.error({ error, ticketId: this.ticketId }, 'Agent processing failed');
      
      // Attempt to log the error to traces so the user can see it in the UI
      try {
        await db.agentTrace.create({
          data: {
            ticketId: this.ticketId,
            action: 'System Error',
            thought: 'The agent encountered an internal error during processing.',
            observation: error.message || 'Unknown internal error',
          },
        });
      } catch (traceError) {
        // Ignore errors during error logging
      }

      await db.ticket.update({
        where: { id: this.ticketId },
        data: { agentStatus: 'FAILED' },
      });
    }
  }

  private async getCustomerInfo(email: string) {
    const customer = await db.customer.findUnique({
      where: {
        tenantId_email: {
          tenantId: this.tenantId,
          email,
        },
      },
    });
    return customer || { error: 'Customer not found' };
  }

  private async searchKb(query: string) {
    const embedding = await generateEmbedding(query);
    const embeddingStr = `[${embedding.join(',')}]`;

    const results: any[] = await db.$queryRawUnsafe(`
      SELECT id, title, content, 
             (1 - (embedding <=> '${embeddingStr}'::vector)) as score
      FROM kb_articles
      WHERE tenant_id = '${this.tenantId}'
      ORDER BY score DESC
      LIMIT 3
    `);

    if (results.length > 0) {
      const topScore = Number(results[0].score) || 0;
      if (topScore > this.maxKbScore) this.maxKbScore = topScore;
    }

    return results;
  }

  private async escalateToHuman(reason: string) {
    this.isEscalated = true;
    return { status: 'success', message: 'Noted. Ticket will be routed to a human.' };
  }

  private async setPriority(priority: 'LOW' | 'HIGH', reasoning: string) {
    await db.ticket.update({
      where: { id: this.ticketId },
      data: { priority },
    });
    return { status: 'success', message: `Priority set to ${priority}.` };
  }

  private async proposeResolution(publicResponse: string, internalNote: string) {
    this.proposedPublicResponse = publicResponse;
    this.proposedInternalNote = internalNote;
    return { status: 'success', message: 'Resolution proposed and stored for evaluation.' };
  }
}
