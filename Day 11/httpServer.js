// Practical Exercise — Create a Node HTTP API (built-in http module only)
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PORT = 5001; // 5001 so it never clashes with the CareerConnect API on 5000
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { "Content-Type": "application/json" });
  response.end(JSON.stringify(data));
}

async function readJson(fileName) {
  const content = await readFile(path.join(__dirname, "data", fileName), "utf8");
  return JSON.parse(content);
}

const server = http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, `http://${request.headers.host}`);

  try {
    if (request.method === "GET" && pathname === "/api/status") {
      return sendJson(response, 200, { success: true, message: "CareerConnect API is running" });
    }

    if (request.method === "GET" && pathname === "/api/jobs") {
      return sendJson(response, 200, { success: true, data: await readJson("jobs.json") });
    }

    if (request.method === "GET" && pathname === "/api/candidates") {
      return sendJson(response, 200, { success: true, data: await readJson("candidates.json") });
    }

    return sendJson(response, 404, { success: false, message: "Route not found" });
  } catch (error) {
    console.error(error);
    return sendJson(response, 500, { success: false, message: "Internal server error" });
  }
});

server.listen(PORT, () => {
  console.log(`Practice API running at http://localhost:${PORT}`);
  console.log("Try: /api/status  /api/jobs  /api/candidates");
});
