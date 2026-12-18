import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const dirname = path.dirname(fileURLToPath(import.meta.url));

// server/.env. Real environment variables always win over the file.
dotenv.config({ path: path.resolve(dirname, '../../.env') });

const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const claudeKey = process.env.ANTHROPIC_API_KEY;

/** Gemini (free tier) is the default. Claude is used only if there is no Gemini key. */
const provider = geminiKey ? 'gemini' : claudeKey ? 'claude' : null;

const models = {
  gemini: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  claude: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
};

export const config = {
  port: Number(process.env.PORT) || 3000,
  /** Where the built React app lives (used in production). */
  clientDist: path.resolve(dirname, '../../../client/dist'),
  /** Largest JSON body accepted by the API. */
  bodyLimit: '8mb',
  vision: {
    provider,
    model: provider ? models[provider] : null,
    keys: { gemini: geminiKey, claude: claudeKey },
    timeoutMs: 45_000,
    maxAttempts: 3,
    retryDelayMs: 2_500,
  },
};
