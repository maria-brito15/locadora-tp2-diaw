import express from "express";
import session from "express-session";
import path from "path";
import { existsSync } from "fs";
import { init } from "./mongo";
import { erroGeral } from "./middleware";
import auth from "./controllers/auth";
import clientes from "./controllers/clientes";
import agentes from "./controllers/agentes";
import automoveis from "./controllers/automoveis";
import pedidos from "./controllers/pedidos";
import contratos from "./controllers/contratos";

// Em produção, a aplicação não deve iniciar com uma chave de sessão padrão.
const segredo = process.env.SESSION_SECRET;

if (!segredo && process.env.NODE_ENV === "production") {
  console.error("Defina SESSION_SECRET para executar em produção.");
  process.exit(1);
}

const app = express();
const dist = path.join(process.cwd(), "frontend", "dist");

app.use(express.json());

// Endpoint simples para verificar se a API e o container estão funcionando.
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});
app.use(
  session({
    secret: segredo ?? "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" },
  }),
);

// Cada arquivo de controller registra as rotas de uma parte do sistema.
app.use("/api", auth, clientes, agentes, automoveis, pedidos, contratos);
app.use("/api", (_req, res) =>
  res.status(404).json({ erro: "Rota não encontrada" }),
);

// Quando o frontend já foi compilado, o Express também entrega seus arquivos.
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get("/{*splat}", (_req, res) =>
    res.sendFile(path.join(dist, "index.html")),
  );
}

// O middleware de erro fica no final para receber erros das rotas anteriores.
app.use(erroGeral);

const port = Number(process.env.PORT ?? 3000);

// Primeiro conecta ao MongoDB; só depois inicia o servidor HTTP.
init()
  .then(() =>
    app.listen(port, () => console.log(`API em http://localhost:${port}/api`)),
  )
  .catch((erro) => {
    console.error("Falha ao conectar no MongoDB (docker compose up -d?)", erro);
    process.exit(1);
  });
