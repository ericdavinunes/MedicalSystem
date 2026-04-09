import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { loginRequest } from '../features/auth/authService';
import { StatusBanner } from '../components/StatusBanner';

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await loginRequest(email, password);
      login(response.token, response.user);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Não foi possível entrar.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card auth-card--hero">
        <span className="eyebrow">Medical System</span>
        <h1>Painel médico com integração real ao back-end</h1>
        <p>
          Faça login para gerenciar médicos, pacientes e consultas em uma interface
          reorganizada e pronta para uso.
        </p>
        <ul className="feature-list">
          <li>Autenticação com token JWT</li>
          <li>Cadastros integrados ao GraphQL</li>
          <li>Listagem dinâmica de consultas, médicos e pacientes</li>
        </ul>
      </section>

      <section className="auth-card auth-card--form">
        <div>
          <span className="eyebrow">Acesso</span>
          <h2>Entrar no sistema</h2>
          <p>Use as credenciais existentes no banco configurado no back-end.</p>
        </div>

        {error ? <StatusBanner type="error" message={error} /> : null}

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>E-mail</span>
            <input
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            <span>Senha</span>
            <input
              type="password"
              placeholder="Digite sua senha"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </section>
    </main>
  );
}
