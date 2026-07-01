import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ReviewForm } from './ReviewForm';
import { createEmptyIdData } from '../types/idData';

describe('ReviewForm', () => {
  it('prefills fields and confirms edited data', async () => {
    const value = { ...createEmptyIdData('ocr'), fullName: 'Nguyễn Văn A' };
    const onConfirm = vi.fn();
    render(<ReviewForm value={value} onConfirm={onConfirm} />);

    const name = screen.getByLabelText(/họ và tên/i) as HTMLInputElement;
    expect(name.value).toBe('Nguyễn Văn A');

    await userEvent.clear(name);
    await userEvent.type(name, 'Trần Thị B');
    await userEvent.click(screen.getByRole('button', { name: /lưu/i }));

    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({ fullName: 'Trần Thị B', source: 'ocr' }),
    );
  });
});
