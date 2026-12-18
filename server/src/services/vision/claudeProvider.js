import { config } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';
import { OBSERVATION_SCHEMA, TOOL_DESCRIPTION, TOOL_NAME } from './schema.js';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompts.js';

const { model, keys, timeoutMs } = config.vision;
const ENDPOINT = 'https://api.anthropic.com/v1/messages';

/** Ask Claude to fill in the observation form for one image (forced tool call = structured output). */
export async function observeWithClaude({ mimeType, data }) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': keys.claude,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 800,
      temperature: 0,
      system: SYSTEM_PROMPT,
      tools: [{ name: TOOL_NAME, description: TOOL_DESCRIPTION, input_schema: OBSERVATION_SCHEMA }],
      tool_choice: { type: 'tool', name: TOOL_NAME },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mimeType, data } },
            { type: 'text', text: USER_PROMPT },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) throw new HttpError(response.status, `Claude API ${response.status}`);

  const body = await response.json();
  return body.content?.find((block) => block.type === 'tool_use')?.input;
}
