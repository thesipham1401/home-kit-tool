import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthGate } from './AuthGate';

vi.mock('../config', () => ({
  // SHA-256 of "test"
  PASSWORD_HASH: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
  APPS_SCRIPT_URL: 'url',
  SHARED_SECRET: 's',
}));

beforeEach(() => sessionStorage.clear());

describe('AuthGate', () => {
  it('hides children until the correct password is entered', async () => {
    render(<AuthGate><div>SECRET CONTENT</div></AuthGate>);
    expect(screen.queryByText('SECRET CONTENT')).toBeNull();

    await userEvent.type(screen.getByLabelText(/mật khẩu/i), 'test');
    await userEvent.click(screen.getByRole('button', { name: /đăng nhập/i }));

    expect(await screen.findByText('SECRET CONTENT')).toBeInTheDocument();
  });

  it('shows an error on a wrong password', async () => {
    render(<AuthGate><div>SECRET CONTENT</div></AuthGate>);
    await userEvent.type(screen.getByLabelText(/mật khẩu/i), 'nope');
    await userEvent.click(screen.getByRole('button', { name: /đăng nhập/i }));
    expect(await screen.findByText(/sai mật khẩu/i)).toBeInTheDocument();
  });
});
