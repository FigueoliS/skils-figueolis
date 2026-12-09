import { loginAction } from "./actions";

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-4">
      <h1 className="text-2xl font-extrabold text-heading">Entrar</h1>
      <form action={loginAction} className="flex flex-col gap-3">
        <label className="label">E-mail<input name="email" type="email" required className="input" /></label>
        <label className="label">Senha<input name="password" type="password" required className="input" /></label>
        <button className="btn btn-primary" type="submit">Entrar</button>
      </form>
    </main>
  );
}
