import express from "express";
import session from "express-session";
import path from "path";
import { existsSync } from "fs";
import { conectarAoBanco } from "./mongo";
import { tratarErroGeral } from "./middleware";
import auth from "./controllers/auth";
import clientes from "./controllers/clientes";
import agentes from "./controllers/agentes";
import automoveis from "./controllers/automoveis";
import pedidos from "./controllers/pedidos";
import contratos from "./controllers/contratos";

const segredoDaSessao = process.env.SESSION_SECRET;

if (!segredoDaSessao && process.env.NODE_ENV === "production") {
  console.error("Defina SESSION_SECRET para executar em produção.");
  process.exit(1);
}

const aplicacao = express();
const pastaDoFrontendCompilado = path.join(process.cwd(), "frontend", "dist");

aplicacao.use(express.json());

aplicacao.get("/api/health", (_requisicao, resposta) => {
  resposta.status(200).json({ status: "ok" });
});

aplicacao.use(
  session({
    secret: segredoDaSessao ?? "dev-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax" },
  }),
);

aplicacao.use("/api", auth, clientes, agentes, automoveis, pedidos, contratos);
aplicacao.use("/api", (_requisicao, resposta) =>
  resposta.status(404).json({ erro: "Rota não encontrada" }),
);

if (existsSync(pastaDoFrontendCompilado)) {
  aplicacao.use(express.static(pastaDoFrontendCompilado));
  aplicacao.get("/{*splat}", (_requisicao, resposta) =>
    resposta.sendFile(path.join(pastaDoFrontendCompilado, "index.html")),
  );
}

// o handler de erro fica por último
aplicacao.use(tratarErroGeral);

const portaDoServidor = Number(process.env.PORT ?? 3000);

// só sobe o servidor depois de conectar no mongo
conectarAoBanco()
  .then(() =>
    aplicacao.listen(portaDoServidor, () =>
      console.log(`API em http://localhost:${portaDoServidor}/api`),
    ),
  )
  .catch((erroDeConexao) => {
    console.error(
      "Falha ao conectar no MongoDB (docker compose up -d?)",
      erroDeConexao,
    );
    process.exit(1);
  });
