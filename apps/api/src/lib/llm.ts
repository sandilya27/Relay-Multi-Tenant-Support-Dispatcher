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
] as const;

export type AgentToolName = 'get_customer_info' | 'search_kb';
