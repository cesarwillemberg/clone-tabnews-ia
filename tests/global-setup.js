import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { setTimeout as sleep } from "node:timers/promises";

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");

const STARTUP_TIMEOUT_MS = 30_000;
const SHUTDOWN_TIMEOUT_MS = 10_000;

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, child) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `O servidor do Next.js encerrou antes de ficar pronto (código ${child.exitCode}).`,
      );
    }

    try {
      await fetch(baseUrl);
      return;
    } catch {
      await sleep(250);
    }
  }

  throw new Error(
    `O servidor do Next.js não respondeu em ${STARTUP_TIMEOUT_MS / 1000}s.`,
  );
}

async function stopServer(child) {
  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exited = new Promise((resolve) => child.once("exit", resolve));
  child.kill("SIGTERM");

  const result = await Promise.race([
    exited.then(() => "exited"),
    sleep(SHUTDOWN_TIMEOUT_MS, "timeout"),
  ]);

  if (result === "timeout") {
    child.kill("SIGKILL");
    await exited;
  }
}

// Carrega as credenciais do banco local. Variáveis já definidas no ambiente
// (como no CI) têm prioridade sobre o arquivo.
function loadDevelopmentEnv() {
  try {
    process.loadEnvFile(".env.development");
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
}

export default async function setup(project) {
  loadDevelopmentEnv();

  const port = await getFreePort();
  const baseUrl = `http://127.0.0.1:${port}`;

  // Executa o binário do Next.js direto com o Node, sem shell, para que
  // o processo encerrado no teardown seja o próprio servidor.
  const child = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", "127.0.0.1", "--port", String(port)],
    { stdio: ["ignore", "inherit", "inherit"] },
  );

  try {
    await waitForServer(baseUrl, child);
  } catch (error) {
    await stopServer(child);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return () => stopServer(child);
}
