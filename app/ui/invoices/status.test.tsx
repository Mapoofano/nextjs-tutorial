import { render, screen } from '@testing-library/react';
import InvoiceStatus from './status';

describe('InvoiceStatus', () => {
  it('renders a pending badge', () => {
    render(<InvoiceStatus status="pending" />);

    const badge = screen.getByText(/Pending/);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-gray-100', 'text-gray-500');
  });

  it('renders a paid badge', () => {
    render(<InvoiceStatus status="paid" />);

    const badge = screen.getByText(/Paid/);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-green-500', 'text-white');
  });

  it('renders no label for an unknown status', () => {
    render(<InvoiceStatus status="archived" />);

    expect(screen.queryByText(/Pending/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Paid/)).not.toBeInTheDocument();
  });
});
