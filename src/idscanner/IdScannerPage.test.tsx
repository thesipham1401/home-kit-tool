import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IdScannerPage } from './IdScannerPage';
import { enqueue, queueCount } from './services/offlineQueue';

vi.mock('../config', () => ({
  APPS_SCRIPT_URL: 'https://example.com/fake',
  SHARED_SECRET: 'test-secret',
  PASSWORD_HASH: 'abc123',
}));

vi.mock('./services/sheetSubmitter', () => ({
  submitToSheet: vi.fn().mockResolvedValue({ status: 'error', message: 'x' }),
}));

vi.mock('./services/offlineQueue', () => ({
  enqueue: vi.fn(),
  queueCount: vi.fn().mockReturnValue(1),
  loadQueue: vi.fn().mockReturnValue([]),
  saveQueue: vi.fn(),
  clearQueue: vi.fn(),
}));

describe('IdScannerPage — never a dead end', () => {
  beforeEach(() => {
    vi.mocked(enqueue).mockReset();
    vi.mocked(queueCount).mockReturnValue(1);
  });

  it('A: offline error → done screen shows đã lưu tạm and Quét tiếp', async () => {
    const user = userEvent.setup();
    render(<IdScannerPage />);

    await user.click(screen.getByRole('button', { name: /nhập tay/i }));
    await user.click(screen.getByRole('button', { name: /lưu/i }));

    await waitFor(() => {
      expect(screen.getByText(/đã lưu tạm/i)).toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: /quét tiếp/i })).toBeInTheDocument();
  });

  it('B: enqueue throws → done screen still shows Quét tiếp button', async () => {
    vi.mocked(enqueue).mockImplementation(() => {
      throw new Error('full');
    });
    vi.mocked(queueCount).mockReturnValue(0);

    const user = userEvent.setup();
    render(<IdScannerPage />);

    await user.click(screen.getByRole('button', { name: /nhập tay/i }));
    await user.click(screen.getByRole('button', { name: /lưu/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /quét tiếp/i })).toBeInTheDocument();
    });
  });
});
