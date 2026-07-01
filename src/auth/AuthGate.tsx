import { useState } from 'react';
import { checkPassword, setUnlocked, isUnlocked } from './auth';
import { PASSWORD_HASH } from '../config';

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlockedState] = useState(isUnlocked());
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');

  if (unlocked) return <>{children}</>;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (await checkPassword(pw, PASSWORD_HASH)) {
      setUnlocked();
      setUnlockedState(true);
    } else {
      setError('Sai mật khẩu');
    }
  }

  return (
    <form onSubmit={submit} style={{ maxWidth: 360, margin: '15vh auto', padding: 16 }}>
      <h1 style={{ fontSize: 24 }}>Đăng nhập</h1>
      <label htmlFor="pw" style={{ display: 'block', fontSize: 18, marginTop: 16 }}>
        Mật khẩu
      </label>
      <input
        id="pw"
        type="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        style={{ width: '100%', fontSize: 20, padding: 12, marginTop: 8 }}
      />
      {error && <p style={{ color: 'crimson', fontSize: 16 }}>{error}</p>}
      <button type="submit" style={{ width: '100%', fontSize: 20, padding: 14, marginTop: 16 }}>
        Đăng nhập
      </button>
    </form>
  );
}
