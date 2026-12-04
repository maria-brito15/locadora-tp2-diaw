import { Router } from "express";
import bcrypt from "bcryptjs";
import { Agentes, Clientes, Usuarios } from "../models";
import { textoSemEspacos } from "../validacao";

const roteador = Router();

roteador.get("/me", (requisicao, resposta) => {
  resposta.json({ user: requisicao.session.user ?? null });
});

// confere as credenciais e guarda os dados básicos na sessão
roteador.post("/login", async (requisicao, resposta) => {
  const emailInformado = textoSemEspacos(requisicao.body.email).toLowerCase();
  const senhaInformada =
    typeof requisicao.body.senha === "string" ? requisicao.body.senha : "";
  const [usuarioEncontrado] = await Usuarios.list({ email: emailInformado });

  if (
    !usuarioEncontrado ||
    !bcrypt.compareSync(senhaInformada, usuarioEncontrado.senha)
  ) {
    return resposta.status(401).json({ erro: "Credenciais inválidas" });
  }

  const agenteDoUsuario =
    usuarioEncontrado.perfil === "agente"
      ? await Agentes.get(usuarioEncontrado.refId)
      : null;
  const pessoaOuEmpresaDoUsuario =
    agenteDoUsuario ?? (await Clientes.get(usuarioEncontrado.refId));

  requisicao.session.user = {
    id: usuarioEncontrado._id,
    perfil: usuarioEncontrado.perfil,
    refId: usuarioEncontrado.refId,
    nome: pessoaOuEmpresaDoUsuario?.nome ?? usuarioEncontrado.email,
    tipoAgente: agenteDoUsuario?.tipo,
  };

  resposta.json({ user: requisicao.session.user });
});

roteador.post("/logout", (requisicao, resposta) => {
  requisicao.session.destroy(() => resposta.json({ ok: true }));
});

export default roteador;
