# Neymar AI

**A local-first conversational demo with a football-inspired personality.** Neymar AI runs on Ollama, so prompts stay on the computer running the app and no hosted AI key is required.

This is an independent fan project, not an official product and not affiliated with Neymar Jr.

## Overview

- Chat about football and general topics through a locally running language model.
- Responsive, minimal interface with suggested prompts and conversation context.
- Small Node.js server built only with Node.js built-ins; no npm runtime dependencies.
- Input validation, request size limits, bounded conversation history, and clear local setup.
- An in-character persona with a concise, understated voice.

## Requirements

- Node.js 20.6 or newer
- [Ollama](https://ollama.com/download)
- About 2.7 GB of disk space for the default `qwen3.5:2b` model

## Quick start

1. Install Node.js and Ollama, then open Ollama.
2. Download the model once:

   ```sh
   ollama pull qwen3.5:2b
   ```

3. Clone the repository and enter the project folder:

   ```sh
   git clone https://github.com/<your-account>/neymar-ai-chatbot.git
   cd neymar-ai-chatbot
   ```

4. Create the local environment file and start the app:

   **Windows PowerShell**

   ```powershell
   Copy-Item .env.example .env
   npm start
   ```

   **macOS / Linux**

   ```sh
   cp .env.example .env
   npm start
   ```

5. Open [http://localhost:3000](http://localhost:3000).

Ollama and the model only need to be installed once per computer. The model download is not included in this repository.

## Configuration

The committed `.env.example` documents the supported settings. Copy it to `.env` for local changes; `.env` is ignored by Git.

| Variable | Default | Purpose |
| --- | --- | --- |
| `OLLAMA_MODEL` | `qwen3.5:2b` | Any model installed in Ollama |
| `OLLAMA_URL` | `http://127.0.0.1:11434` | Local Ollama API address |
| `PORT` | `3000` | Local web server port |

## Project structure

```text
.
├── docs/
│   └── ARCHITECTURE.md
├── public/
│   ├── css/
│   │   └── app.css
│   ├── js/
│   │   └── app.js
│   └── index.html
├── src/
│   └── server.mjs
├── .editorconfig
├── .env.example
├── .gitattributes
├── .gitignore
├── package.json
└── README.md
```

See [the architecture notes](docs/ARCHITECTURE.md) for the request flow and design decisions.

## Privacy and limitations

The app sends chat messages to Ollama on the same computer. It does not send prompts to a hosted AI service. Internet is needed to install Ollama and download the model; after setup, chatting does not require an API key. Local models can be slower or less accurate than hosted models, and may not know current events. The interface identifies this as an AI fan project; it does not represent the real Neymar.

## Technology

Vanilla HTML, CSS, and JavaScript · Node.js built-in HTTP server · Ollama chat API · Qwen 3.5 2B

