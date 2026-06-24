# Pathfinder — Local Ollama Integration

This project implements a fully local AI Tutor chatbot powered by Ollama. It manages day-by-day learning roadmaps, tracking student progress, and answering questions using local LLMs.

## Prerequisites

1. Install **Ollama** by following instructions at [ollama.com](https://ollama.com).
2. Start the Ollama server locally (runs on `http://localhost:11434` by default).
3. Pull your desired models (DeepSeek-R1, Llama 3, Qwen 2.5, or Mistral). For example:
   ```bash
   ollama pull deepseek-r1
   ollama pull llama3
   ollama pull qwen2.5
   ```

## Setup

1. Copy `.env.example` to `.env`.
2. Configure local ports and default model settings in `.env`:
   ```env
   PORT=3000
   OLLAMA_HOST=http://localhost:11434
   DEFAULT_MODEL=deepseek-r1
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the backend proxy server:
   ```bash
   npm start
   ```

5. Open the app in your browser at:
   ```text
   http://localhost:3000
   ```

## Key Features after Migration

- **100% Offline/Local**: No API keys required, protecting your privacy and saving costs.
- **Model Switching**: Switch models (e.g. `deepseek-r1`, `llama3`, `qwen2.5`, `mistral`, or custom) directly from the header dropdown.
- **Conversation History**: Chat context is fully maintained across prompts to enable rich multi-turn dialogues.
- **Adaptive Study Planner**: Roadmaps are generated dynamically using Ollama and automatically insert prerequisite review steps when you flag a topic as a struggle area.
- **Detailed Server Logs**: The backend prints complete transcripts showing prompts sent, local model selected, raw responses, and final cleaned text returned to the client.
