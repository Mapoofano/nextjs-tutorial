import { render, screen } from '@testing-library/react';
import { usePathname } from 'next/navigation';
import NavLinks from './nav-links';

jest.mock('next/navigation', () => ({ usePathname: jest.fn() }));

const mockedUsePathname = usePathname as jest.Mock;

describe('NavLinks', () => {
  it('renders a link for every section', () => {
    mockedUsePathname.mockReturnValue('/dashboard');

    render(<NavLinks />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute(
      'href',
      '/dashboard',
    );
    expect(screen.getByRole('link', { name: 'Invoices' })).toHaveAttribute(
      'href',
      '/dashboard/invoices',
    );
    expect(screen.getByRole('link', { name: 'Customers' })).toHaveAttribute(
      'href',
      '/dashboard/customers',
    );
  });

  it('highlights the link matching the current path', () => {
    mockedUsePathname.mockReturnValue('/dashboard/invoices');

    render(<NavLinks />);

    expect(screen.getByRole('link', { name: 'Invoices' })).toHaveClass(
      'bg-sky-100',
      'text-blue-600',
    );
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass(
      'bg-sky-100',
    );
  });

  it('highlights nothing on an unrelated path', () => {
    mockedUsePathname.mockReturnValue('/login');

    render(<NavLinks />);

    screen.getAllByRole('link').forEach((link) => {
      expect(link).not.toHaveClass('bg-sky-100');
    });
  });
});
