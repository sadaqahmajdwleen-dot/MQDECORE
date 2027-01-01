/**
 * Stand-in for the email service and the order webhook during tests: keeps what
 * the website sends and returns it at /sent, so tests never contact anyone.
 */
import { createServer } from "node:http";

const sent = [];
createServer((request, response) => {
  if (request.method === "POST") {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      sent.push(JSON.parse(body));
      response.end("{}");
    });
    return;
  }
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(sent));
}).listen(Number(process.argv[2]));
