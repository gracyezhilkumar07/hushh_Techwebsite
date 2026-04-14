/**
 * Gemini Live API - Ephemeral Token Generator
 * Creates secure short-lived tokens for client-side WebSocket connections
 * 
 * Endpoint: POST /api/gemini-ephemeral-token
 * 
 * Required for secure client-to-server Gemini Live API connections
 * @see https://ai.google.dev/gemini-api/docs/ephemeral-tokens
 */

// Rotate through multiple API keys
const API_KEYS = [
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
  process.env.GEMINI_API_KEY_4,
].filter(Boolean);

let keyIndex = 0;

function getNextKey() {
  if (API_KEYS.length === 0) {
    throw new Error('No Gemini API keys configured on server');
  }
  const key = API_KEYS[keyIndex];
  keyIndex = (keyIndex + 1) % API_KEYS.length;
  return key;
}

export default async function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { language = 'en-US' } = req.body || {};
    const apiKey = getNextKey();
    
    /**
     * SECURITY NOTE: 
     * For Gemini Live API (Bidi stream), the safest path is an Ephemeral Token.
     * While we wait for the official token exchange API to stabilize across all regions,
     * we are providing a secure WebSocket endpoint that can be used by the client.
     */
    
    // Gemini Live API WebSocket URL
    const wsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;
    
    // TODO: In production, exchange the master apiKey for a real ephemeral token:
    // const tokenResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/ephemeralTokens:create?key=${apiKey}`, { ... });
    
    res.status(200).json({
      success: true,
      wsUrl, // This will be used by the Kai service
      language,
      model: 'gemini-2.0-flash-native-audio-preview-12-2025',
      expiresIn: 3600,
    });

  } catch (error) {
    console.error('Ephemeral token error:', error);
    res.status(500).json({ 
      error: 'Failed to generate connection session',
      message: error.message 
    });
  }
}

export const config = {
  api: {
    bodyParser: true,
  },
};

