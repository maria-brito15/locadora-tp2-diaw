import { InputHTMLAttributes, ReactNode } from "react";

// input com rótulo
export function Campo({
  rotulo,
  ...propriedadesDoInput
}: { rotulo: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>
      {rotulo}
      <input {...propriedadesDoInput} />
    </label>
  );
}

export function Erro({ mensagemDeErro }: { mensagemDeErro: string | null }) {
  return mensagemDeErro ? <p className="erro">{mensagemDeErro}</p> : null;
}

// evita recarregar a página ao enviar
export function Formulario({
  aoEnviar,
  children,
}: {
  aoEnviar: () => void;
  children: ReactNode;
}) {
  return (
    <form
      className="form"
      onSubmit={(evento) => {
        evento.preventDefault();
        aoEnviar();
      }}
    >
      {children}
    </form>
  );
}
