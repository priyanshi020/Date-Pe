import { config } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';
import { OBSERVATION_SCHEMA } from './schema.js';
import { SYSTEM_PROMPT, USER_PROMPT } from './prompts.js';

const { model, keys, timeoutMs } = config.vision;
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

/** Ask Gemini to fill in the observation form for one image. */
export async function observeWithGemini({ mimeType, data }) {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': keys.gemini },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents: [
        {
          role: 'user',
          parts: [{ inlineData: { mimeType, data } }, { text: USER_PROMPT }],
        },
      ],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
        responseSchema: OBSERVATION_SCHEMA,
      },
    }),
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!response.ok) throw new HttpError(response.status, `Gemini API ${response.status}`);

  const body = await response.json();
  const text = body.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  return JSON.parse(text);
}
