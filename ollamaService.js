const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://localhost:11434';

/**
 * Helper to perform a fetch request to Ollama with a timeout.
 */
async function fetchWithTimeout(url, options, timeoutMs = 30000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out after ${timeoutMs / 1000} seconds.`);
    }
    throw error;
  }
}

/**
 * Check if Ollama server is running and fetch available models.
 */
async function getModels() {
  const url = `${OLLAMA_HOST}/api/tags`;
  try {
    const response = await fetchWithTimeout(url, { method: 'GET' }, 5000);
    if (!response.ok) {
      throw new Error(`Ollama server returned status ${response.status}`);
    }
    const data = await response.json();
    return {
      running: true,
      models: data.models || []
    };
  } catch (error) {
    console.error('[Ollama Service] Error checking status/models:', error.message);
    if (error.code === 'ECONNREFUSED' || error.message.includes('fetch failed') || error.message.includes('REFUSED')) {
      return {
        running: false,
        error: `Ollama server is not running at ${OLLAMA_HOST}. Please start Ollama locally.`
      };
    }
    return {
      running: false,
      error: error.message
    };
  }
}

/**
 * Generate completion for a single prompt (used for roadmaps and replanning).
 */
async function generate(prompt, model = 'deepseek-r1', systemInstruction = '') {
  const url = `${OLLAMA_HOST}/api/generate`;
  const body = {
    model: model,
    prompt: prompt,
    stream: false,
    keep_alive: '10m' // Keep model loaded in memory between requests
  };

  if (systemInstruction) {
    body.system = systemInstruction;
  }

  console.log(`[Ollama Service] Sending generate request to model: ${model}`);
  
  try {
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }, 180000); // 180s (3 min) timeout — deepseek-r1 is a large reasoning model

    if (response.status === 404) {
      // Model not found on Ollama server
      throw new Error(`Model '${model}' is not installed in local Ollama. Please run 'ollama run ${model}' in your terminal.`);
    }

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama API Error (${response.status}): ${errText || response.statusText}`);
    }

    const data = await response.json();
    const rawResponseText = data.response || '';
    
    if (!rawResponseText.trim()) {
      throw new Error('Ollama returned an empty response.');
    }

    return rawResponseText;
  } catch (error) {
    console.error('[Ollama Service] Generate request failed:', error.message);
    throw error;
  }
}

/**
 * Chat completion with history support (used for AI Tutor).
 */
async function chat(messages, model = 'deepseek-r1') {
  const url = `${OLLAMA_HOST}/api/chat`;
  const body = {
    model: model,
    messages: messages,
    stream: false,
    keep_alive: '10m' // Keep model loaded in memory between requests
  };

  console.log(`[Ollama Service] Sending chat request to model: ${model}. Messages count: ${messages.length}`);

  try {
    const response = await fetchWithTimeout(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }, 120000); // 120s (2 min) timeout for chat replies

    if (response.status === 404) {
      throw new Error(`Model '${model}' is not installed in local Ollama. Please run 'ollama run ${model}' in your terminal.`);
    }

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Ollama API Error (${response.status}): ${errText || response.statusText}`);
    }

    const data = await response.json();
    const rawMessageContent = data.message?.content || '';

    if (!rawMessageContent.trim()) {
      throw new Error('Ollama returned an empty chat response.');
    }

    return rawMessageContent;
  } catch (error) {
    console.error('[Ollama Service] Chat request failed:', error.message);
    throw error;
  }
}

module.exports = {
  getModels,
  generate,
  chat
};
