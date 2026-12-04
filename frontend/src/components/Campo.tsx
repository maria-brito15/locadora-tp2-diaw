import { InputHTMLAttributes, ReactNode } from "react";

// Campo de texto padronizado para os formulários da aplicação.
export function Campo({
  rotulo,
  ...props
}: { rotulo: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>
      {rotulo}
      <input {...props} />
    </label>
  );
}

// Mostra uma mensagem somente quando existe um erro.
export function Erro({ texto }: { texto: string | null }) {
  return texto ? <p className="erro">{texto}</p> : null;
}

// Evita que o navegador recarregue a página ao enviar um formulário React.
export function Formulario({
  onSubmit,
  children,
}: {
  onSubmit: () => void;
  children: ReactNode;
}) {
  return (
    <form
      className="form"
      onSubmit={(evento) => {
        evento.preventDefault();
        onSubmit();
      }}
    >
      {children}
    </form>
  );
}
