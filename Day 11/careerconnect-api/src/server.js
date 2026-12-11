import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readJsonFile } from "./utils/file.js";
import { sendJson } from "./utils/response.js";

// ---------- Configuration (from .env, loaded by `node --env-file=.env`) ----------
const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Each resource maps to a JSON file and a label used in messages.
const resources = {
  jobs: { filePath: path.join(__dirname, "data", "jobs.json"), label: "Job" },
  candidates: { filePath: path.join(__dirname, "data", "candidates.json"), label: "Candidate" },
};

// ---------- Route handlers ----------
function handleStatus(response) {
  sendJson(response, 200, {
    success: true,
    service: "CareerConnect API",
    status: "running",
    environment: NODE_ENV,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
}

async function handleList(response, resourceName) {
  const { filePath } = resources[resourceName];

  try {
    const items = await readJsonFile(filePath);

    sendJson(response, 200, { success: true, count: items.length, data: items });
  } catch (error) {
    console.error(error); // full details stay in the server log only
    sendJson(response, 500, { success: false, message: `Unable to load ${resourceName}` });
  }
}

async function handleGetById(response, resourceName, id) {
  const { filePath, label } = resources[resourceName];

  if (!/^\d+$/.test(id)) {
    return sendJson(response, 400, { success: false, message: `Invalid ${label.toLowerCase()} id: "${id}"` });
  }

  try {
    const items = await readJsonFile(filePath);
    const item = items.find((entry) => entry.id === Number(id));

    if (!item) {
      return sendJson(response, 404, { success: false, message: `${label} with id ${id} was not found` });
    }

    return sendJson(response, 200, { success: true, data: item });
  } catch (error) {
    console.error(error);
    return sendJson(response, 500, { success: false, message: `Unable to load ${label.toLowerCase()}` });
  }
}

// ---------- Request handling ----------
async function handleRequest(request, response) {
  // Allow the React app (a different origin) to call this API from the browser.
  response.setHeader("Access-Control-Allow-Origin", CLIENT_URL);
  response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Vary", "Origin");

  // The browser's "preflight" question: is this request allowed?
  if (request.method === "OPTIONS") {
    response.writeHead(204);
    return response.end();
  }

  // No framework, so the URL is parsed manually:
  //   "/api/jobs/101"  ->  ["api", "jobs", "101"]  ->  resource = "jobs", id = "101"
  const { pathname } = new URL(request.url, `http://${request.headers.host || "localhost"}`);
  const [root, resource, id, ...extra] = pathname.split("/").filter(Boolean);

  const isStatus = root === "api" && resource === "status" && id === undefined;
  const isList = root === "api" && resource in resources && id === undefined;
  const isItem = root === "api" && resource in resources && id !== undefined && extra.length === 0;

  if (!isStatus && !isList && !isItem) {
    return sendJson(response, 404, { success: false, message: "Route not found" });
  }

  if (request.method !== "GET") {
    response.setHeader("Allow", "GET");
    return sendJson(response, 405, { success: false, message: `Method ${request.method} not allowed` });
  }

  if (isStatus) return handleStatus(response);
  if (isList) return handleList(response, resource);
  return handleGetById(response, resource, id);
}

const server = http.createServer(async (request, response) => {
  try {
    await handleRequest(request, response);
  } catch (error) {
    // Last line of defence: never leak stack traces or internals to the client.
    console.error(error);
    if (!response.headersSent) {
      sendJson(response, 500, { success: false, message: "Internal server error" });
    } else {
      response.end();
    }
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`Port ${PORT} is already in use. Stop the other process or change PORT in .env.`);
  } else {
    console.error(error);
  }
  process.exit(1);
});

server.listen(PORT, () => {
  console.log(`CareerConnect API running in ${NODE_ENV} mode at http://localhost:${PORT}`);
  console.log("Endpoints: /api/status  /api/jobs  /api/jobs/:id  /api/candidates  /api/candidates/:id");
});
