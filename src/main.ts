
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { analyze, demo, graficoSeries, type Input } from "./core.ts";
import { PAGINA } from "./pagina.ts";
import { buildGrafico } from "./grafico.ts";

export const AGENTE = "ara1509";
export const PORTA = 15090;
export const ENDPOINT = "/api/audit";

export function health(): object { return { ok: true, agente: AGENTE, porta: PORTA }; }

function send(res: any, status: number, body: string, type: string): void {
  res.writeHead(status, { "Content-Type": type + "; charset=utf-8" });
  res.end(body);
}

export function handle(method: string, url: string, body: string): { status: number; body: string; type: string } {
  try {
    if (method === "GET" && url === "/") return { status: 200, body: PAGINA, type: "text/html" };
    if (method === "GET" && url === "/api/health") return { status: 200, body: JSON.stringify(health()), type: "application/json" };
    if (method === "GET" && url === "/api/demo") return { status: 200, body: JSON.stringify(demo()), type: "application/json" };
    if (method === "POST" && url === ENDPOINT) {
      const input = JSON.parse(body) as Input;
      return { status: 200, body: JSON.stringify(analyze(input)), type: "application/json" };
    }
    return { status: 404, body: JSON.stringify({ error: "not found" }), type: "application/json" };
  } catch (e) {
    return { status: 400, body: JSON.stringify({ error: String((e as Error).message || e) }), type: "application/json" };
  }
}

export function serve(port: number = PORTA): void {
  const server = createServer((req: any, res: any) => {
    let body = "";
    req.on("data", (c: any) => { body += c; });
    req.on("end", () => {
      const r = handle(req.method || "GET", (req.url || "/").split("?")[0], body);
      send(res, r.status, r.body, r.type);
    });
  });
  server.listen(port, "127.0.0.1", () => {
    console.log(`ARA 1509 Payslip Auditor at http://127.0.0.1:${port} (local only)`);
  });
}

function main(argv: string[]): number {
  const cmd = argv[0] || "demo";
  try {
    if (cmd === "--version" || cmd === "version") { console.log("ara1509 1.0.0"); return 0; }
    if (cmd === "--help" || cmd === "help") {
      console.log("Usage: ara1509 [demo | audit <file.json> | grafico [path] | serve | --version]");
      return 0;
    }
    if (cmd === "demo") { console.log(JSON.stringify(demo(), null, 2)); return 0; }
    if (cmd === "audit") {
      if (!argv[1]) throw new Error("usage: ara1509 audit <file.json>");
      const input = JSON.parse(readFileSync(argv[1], "utf-8")) as Input;
      console.log(JSON.stringify(analyze(input), null, 2)); return 0;
    }
    if (cmd === "grafico") {
      const svg = buildGrafico(graficoSeries(), "Payslip Auditor", "#60a5fa");
      if (argv[1]) writeFileSync(argv[1], svg); else process.stdout.write(svg);
      return 0;
    }
    if (cmd === "serve") { serve(); return 0; }
    throw new Error("unknown command: " + cmd);
  } catch (e) {
    console.error("error: " + String((e as Error).message || e));
    return 1;
  }
}

if (import.meta.url === "file://" + process.argv[1]) {
  const code = main(process.argv.slice(2));
  if (process.argv[2] !== "serve") process.exit(code);
}
