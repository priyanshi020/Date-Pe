import { config } from './config/env.js';
import { createApp } from './app.js';

const { provider, model } = config.vision;

createApp().listen(config.port, () => {
  const vision = provider ? `ON (${provider}, ${model})` : 'OFF - set GEMINI_API_KEY';
  console.log(`DatePe API on http://localhost:${config.port}  |  AI vision: ${vision}`);
});
