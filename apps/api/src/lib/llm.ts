import { OpenAI } from 'openai';
import { env } from '../config/env.js';

let llmClient: OpenAI;

if (env.LLM_PROVIDER === 'groq') {
  llmClient = new OpenAI({
    apiKey: env.GROQ_API_KEY,
    baseURL: 'https://api.groq.com/openai/v1',
  });
} else if (env.LLM_PROVIDER === 'openai') {
  llmClient = new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });
} else {
  // Ollama
  llmClient = new OpenAI({
    apiKey: 'ollama',
    baseURL: env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
  });
}

export { llmClient };

export const AGENT_TOOLS = [
  {
    type: 'function',
    function: {
      name: 'get_customer_info',
      description: "Look up a customer's details by their email address to determine their tier and metadata.",
      parameters: {
        type: 'object',
        properties: {
          customer_email: {
            type: 'string',
            description: 'The exact email address of the customer to look up.',
          },
        },
        required: ['customer_email'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_kb',
      description: "Search the tenant's knowledge base for articles to help resolve the customer's issue.",
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'The search query, summarizing the issue or symptoms to find relevant documentation.',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'escalate_to_human',
      description: 'Call this tool if you cannot find a solution in the KB or if the issue requires manual human intervention.',
      parameters: {
        type: 'object',
        properties: {
          reason: {
            type: 'string',
            description: 'The reason why this ticket needs to be handled by a human.',
          },
        },
        required: ['reason'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_priority',
      description: "Update the ticket's priority based on customer tier and urgency.",
      parameters: {
        type: 'object',
        properties: {
          priority: {
            type: 'string',
            enum: ['LOW', 'HIGH'],
            description: 'The priority level. GOLD tier customers must be HIGH.',
          },
          reasoning: {
            type: 'string',
            description: 'Reasoning for this priority level.',
          },
        },
        required: ['priority', 'reasoning'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'propose_resolution',
      description: 'Propose a solution to the customer based on the knowledge base.',
      parameters: {
        type: 'object',
        properties: {
          public_response: {
            type: 'string',
            description: 'The response the customer will see.',
          },
          internal_note: {
            type: 'string',
            description: 'Detailed internal notes for support staff.',
          },
        },
        required: ['public_response', 'internal_note'],
      },
    },
  },
] as const;

export type AgentToolName = 'get_customer_info' | 'search_kb' | 'escalate_to_human' | 'set_priority' | 'propose_resolution';
