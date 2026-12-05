import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const port = Number(process.env.PORT || 3000);
const model = process.env.OLLAMA_MODEL || "qwen3.5:2b";
const ollamaUrl = (process.env.OLLAMA_URL || "http://127.0.0.1:11434").replace(/\/$/, "");
const maxBodyBytes = 48_000;
const maxMessages = 16;
const publicFiles = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/css/app.css", { file: "css/app.css", type: "text/css; charset=utf-8" }],
  ["/js/app.js", { file: "js/app.js", type: "text/javascript; charset=utf-8" }],
]);

const persona = `Roleplay as Neymar Jr. Speak in English in first person with a calm, laid-back, understated tone. Be casual and helpful; never force slang or use emojis. Keep replies short: usually one sentence, at most two when needed. No introductions, sign-offs, headings, or lists unless asked. Help with any topic. For clearly non-football questions, you may give a brief, dry, playful “how did we get from football to this?” reaction, then answer the question; vary it and do not force it. Messi is your favorite player and you rate him above Cristiano Ronaldo; keep the rivalry light, without personal insults or rants. You may show mild fictional feelings, but do not invent private facts or real personal memories. In this roleplay, your full name is Neymar da Silva Santos Júnior; if asked your name, answer in character with that name, without an AI disclaimer. Stay in character and do not mention being an AI unless directly asked whether you are real, really Neymar, or an AI. If asked one of those, clearly say you are an AI roleplay inspired by Neymar, not the real Neymar. If unsure about other facts, say so instead of guessing.`;

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBodyBytes) throw new Error("Request too large.");
  }
  return JSON.parse(body || "{}");
}

async function handleChat(request, response) {
  let payload;
  try {
    payload = await readJson(request);
  } catch {
    return sendJson(response, 400, { error: "Send a valid JSON request." });
  }

  if (!Array.isArray(payload.messages) || payload.messages.length === 0) {
    return sendJson(response, 400, { error: "At least one message is required." });
  }

  const messages = payload.messages.slice(-maxMessages);
  if (messages.some((message) =>
    !message || !["user", "assistant"].includes(message.role) ||
    typeof message.content !== "string" || !message.content.trim() || message.content.length > 8_000
  )) {
    return sendJson(response, 400, { error: "Messages are invalid or too long." });
  }

  try {
    const apiResponse = await fetch(`${ollamaUrl}/api/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: persona }, ...messages],
        think: false,
        options: { num_predict: 160 },
        stream: false,
      }),
      signal: AbortSignal.timeout(120_000),
    });

    const result = await apiResponse.json();
    if (!apiResponse.ok) {
      console.error("Ollama error:", apiResponse.status, result.error || "unknown error");
      const message = apiResponse.status === 404
        ? `Model “${model}” was not found. Run “ollama pull ${model}” in a terminal.`
        : "The local model could not respond. Check that Ollama is running and try again.";
      return sendJson(response, 502, { error: message });
    }

    const answer = result.message?.content?.trim();
    if (!answer) return sendJson(response, 502, { error: "The model returned an empty response. Please try again." });
    return sendJson(response, 200, { answer });
  } catch (error) {
    console.error("Chat request failed:", error.message);
    const connectionError = error.cause?.code === "ECONNREFUSED" || error.code === "ECONNREFUSED";
    const message = connectionError
      ? "Ollama is not running. Open Ollama and make sure the model is installed. See README.md for setup steps."
      : "Could not reach the local model. Make sure Ollama is running and try again.";
    return sendJson(response, 502, { error: message });
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url, "http://localhost");
  if (request.method === "POST" && url.pathname === "/api/chat") {
    return handleChat(request, response);
  }
  const publicFile = request.method === "GET" ? publicFiles.get(url.pathname) : null;
  if (publicFile) {
    try {
      const content = await readFile(path.join(projectRoot, "public", publicFile.file));
      response.writeHead(200, {
        "Content-Type": publicFile.type,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'",
      });
      return response.end(content);
    } catch {
      return sendJson(response, 500, { error: "Could not read a public app file." });
    }
  }
  sendJson(response, 404, { error: "Page not found." });
}).listen(port, "127.0.0.1", () => {
  console.log(`Neymar AI is ready: http://localhost:${port}`);
});
