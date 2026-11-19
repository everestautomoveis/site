'use client';

import { useActionState } from 'react';
import { login, type ActionState } from '../actions';
import { Logo } from '@/components/Logo';

export function LoginForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(login, {});
  return (
    <form action={action} className="adm-login-card">
      <Logo />
      <h1>Painel de vídeos</h1>
      <div className="field">
        <label htmlFor="user">Usuário</label>
        <input id="user" name="user" className="input" autoComplete="username" required autoCapitalize="none" defaultValue={state.user ?? ''} key={state.user ?? ''} />
      </div>
      <div className="field">
        <label htmlFor="password">Senha</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
      </div>
      {state.error ? <p className="adm-error" role="alert">{state.error}</p> : null}
      <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
