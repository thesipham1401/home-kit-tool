import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToolLauncher } from './ToolLauncher';

describe('ToolLauncher', () => {
  it('renders the heading', () => {
    render(
      <MemoryRouter>
        <ToolLauncher />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /công cụ nội bộ/i })).toBeInTheDocument();
  });

  it('has a link to the ID scanner', () => {
    render(
      <MemoryRouter>
        <ToolLauncher />
      </MemoryRouter>
    );
    const link = screen.getByRole('link', { name: /quét cccd/i });
    expect(link).toHaveAttribute('href', '/id-scanner');
  });

  it('shows a disabled placeholder for future tools', () => {
    render(
      <MemoryRouter>
        <ToolLauncher />
      </MemoryRouter>
    );
    expect(screen.getByText(/công cụ khác — sắp có/i)).toBeInTheDocument();
  });
});
