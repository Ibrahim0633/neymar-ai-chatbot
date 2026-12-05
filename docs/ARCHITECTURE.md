# Architecture

Neymar AI is a local-first, single-process web app. The browser renders the chat UI, the Node.js server validates requests and serves the page, and Ollama runs the language model on the same computer.

## Request flow

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Node.js server
    participant O as Ollama
    B->>S: POST /api/chat (recent messages)
    S->>S: Validate roles, lengths, and request size
    S->>O: POST /api/chat with persona and history
    O-->>S: Generated response
    S-->>B: JSON answer
```

The server keeps the model endpoint and persona instructions out of browser code. The browser retains the active conversation in memory; starting a new chat clears it.

## Runtime boundaries

- `public/index.html` provides the document structure; `public/css/app.css` and `public/js/app.js` hold the presentation and browser-side behavior.
- `src/server.mjs` serves the interface and proxies validated chat requests to Ollama.
- `.env.example` lists local configuration; `.env` is excluded from Git.
- Ollama models are installed separately and are not stored in this repository.

## Current limits

- The app is intended for a single user on their own computer and binds to `127.0.0.1`.
- The server keeps only the latest 16 messages per request and caps individual messages at 8,000 characters.
- The default small model is lightweight, but may give less accurate answers than a larger hosted model.
- There is no account system, persistent chat history, or public hosted demo.
