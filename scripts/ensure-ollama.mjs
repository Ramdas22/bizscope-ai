import { spawn } from "node:child_process";

if (process.env.NODE_ENV === "production") {
  console.log("Skipping local Ollama startup in production.");
  process.exit(0);
}

const ollamaUrl = "http://127.0.0.1:11434/api/tags";
const ollamaBinary = "/Applications/Ollama.app/Contents/Resources/ollama";

async function isOllamaReady() {
  try {
    const response = await fetch(ollamaUrl, { signal: AbortSignal.timeout(1000) });
    return response.ok;
  } catch {
    return false;
  }
}

if (!(await isOllamaReady())) {
  const process = spawn(ollamaBinary, ["serve"], {
    detached: true,
    stdio: "ignore",
  });
  process.unref();
}

for (let attempt = 0; attempt < 20; attempt += 1) {
  if (await isOllamaReady()) {
    console.log("Ollama is ready.");
    process.exit(0);
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
}

console.error(
  `Ollama is not available at ${ollamaUrl}. Install Ollama or start it manually with: ollama serve`
);
process.exit(1);
