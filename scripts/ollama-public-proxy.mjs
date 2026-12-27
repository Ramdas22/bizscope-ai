import http from "node:http";
import { request as httpRequest } from "node:http";

const proxyPort = Number(process.env.OLLAMA_PROXY_PORT || 11435);
const ollamaUrl = new URL(
  process.env.OLLAMA_API_URL || "http://127.0.0.1:11434"
);
const proxyToken = process.env.OLLAMA_API_KEY;

if (!proxyToken) {
  console.error(
    "OLLAMA_API_KEY is required before starting the public Ollama proxy."
  );
  process.exit(1);
}

const server = http.createServer((incoming, outgoing) => {
  const authorization = incoming.headers.authorization || "";

  if (authorization !== `Bearer ${proxyToken}`) {
    outgoing.writeHead(401, { "Content-Type": "application/json" });
    outgoing.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }

  if (!["/api/chat", "/api/tags"].includes(incoming.url || "")) {
    outgoing.writeHead(404, { "Content-Type": "application/json" });
    outgoing.end(JSON.stringify({ error: "Not found" }));
    return;
  }

  const upstream = httpRequest(
    {
      protocol: ollamaUrl.protocol,
      hostname: ollamaUrl.hostname,
      port: ollamaUrl.port || "11434",
      path: incoming.url,
      method: incoming.method,
      headers: {
        "content-type": incoming.headers["content-type"] || "application/json",
      },
    },
    (response) => {
      outgoing.writeHead(response.statusCode || 502, {
        "Content-Type":
          response.headers["content-type"] || "application/json",
      });
      response.pipe(outgoing);
    }
  );

  upstream.on("error", (error) => {
    console.error("Ollama proxy upstream error:", error.message);
    outgoing.writeHead(502, { "Content-Type": "application/json" });
    outgoing.end(JSON.stringify({ error: "Ollama is unavailable" }));
  });

  incoming.pipe(upstream);
});

server.listen(proxyPort, "127.0.0.1", () => {
  console.log(`Authenticated Ollama proxy listening on 127.0.0.1:${proxyPort}`);
});
