// api/gemini-proxy.js
// Server-side proxy for all Gemini API calls
// Keys are read from server environment only — never exposed to browser

const GEMINI_KEYS = [
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4,
].filter(Boolean); // remove undefined entries

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com';

async function tryWithKeyRotation(requestFn) {
  let lastError = null;

  for (let i = 0; i < GEMINI_KEYS.length; i++) {
    try {
      const result = await requestFn(GEMINI_KEYS[i]);
      return result;
    } catch (error) {
      lastError = error;
      // Only rotate on rate limit or auth errors
      if (error.status === 429 || error.status === 403) {
        console.warn(
          `Gemini key ${i + 1} failed with ${error.status}, rotating...`
        );
        continue;
      }
      // For other errors, throw immediately
      throw error;
    }
  }

  throw lastError;
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check that at least one key is configured
  if (GEMINI_KEYS.length === 0) {
    console.error('No Gemini API keys configured in server environment');
    return res.status(500).json({
      error: 'Gemini API not configured',
    });
  }

  const { model, endpoint, payload } = req.body;

  // Validate required fields
  if (!model || !payload) {
    return res.status(400).json({
      error: 'Missing required fields: model and payload',
    });
  }

  // Whitelist allowed models for security
  const allowedModels = [
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-pro',
    'gemini-2.0-flash-native-audio-preview-12-2025' // Added for Kai support
  ];

  if (!allowedModels.includes(model)) {
    return res.status(400).json({
      error: `Model not allowed: ${model}`,
    });
  }

  // Default endpoint
  const geminiEndpoint = endpoint || 'generateContent';

  try {
    const result = await tryWithKeyRotation(async (apiKey) => {
      const url = `${GEMINI_BASE_URL}/v1beta/models/${model}:${geminiEndpoint}?key=${apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = new Error(`Gemini API error: ${response.statusText}`);
        // @ts-ignore - mapping status for rotation logic
        error.status = response.status;
        throw error;
      }

      return response.json();
    });

    return res.status(200).json(result);
  } catch (error) {
    console.error('Gemini proxy error:', error.message);
    return res.status(error.status || 500).json({
      error: 'Failed to process Gemini request',
      message: error.message,
    });
  }
}

export const runtime = 'edge';
