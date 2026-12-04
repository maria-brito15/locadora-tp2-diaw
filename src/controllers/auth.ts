import { Router } from "express";
import bcrypt from "bcryptjs";
import { Agentes, Clientes, Usuarios } from "../models";
import { texto } from "../validacao";

const r = Router();

// Retorna os dados da sessão atual, ou null quando ninguém está logado.
r.get("/me", (req, res) => {
  res.json({ user: req.session.user ?? null });
});

// Confere as credenciais e salva os dados básicos do usuário na sessão.
r.post("/login", async (req, res) => {
  const email = texto(req.body.email).toLowerCase();
  const senha =
    typeof req.body.senha === "string" ? req.body.senha : "";
  const [usuario] = await Usuarios.list({ email });

  if (!usuario || !bcrypt.compareSync(senha, usuario.senha)) {
    return res.status(401).json({ erro: "Credenciais inválidas" });
  }

  // O perfil indica em qual coleção encontrar os dados da pessoa ou empresa.
  const agente =
    usuario.perfil === "agente" ? await Agentes.get(usuario.refId) : null;
  const pessoa = agente ?? (await Clientes.get(usuario.refId));

  req.session.user = {
    id: usuario._id,
    perfil: usuario.perfil,
    refId: usuario.refId,
    nome: pessoa?.nome ?? usuario.email,
    tipoAgente: agente?.tipo,
  };

  res.json({ user: req.session.user });
});

// Encerra a sessão no servidor.
r.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

export default r;
