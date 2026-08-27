import { render, screen } from '@testing-library/react';
import Breadcrumbs from './breadcrumbs';

describe('Breadcrumbs', () => {
  const breadcrumbs = [
    { label: 'Invoices', href: '/dashboard/invoices' },
    {
      label: 'Create Invoice',
      href: '/dashboard/invoices/create',
      active: true,
    },
  ];

  it('renders a link per crumb', () => {
    render(<Breadcrumbs breadcrumbs={breadcrumbs} />);

    expect(screen.getByRole('link', { name: 'Invoices' })).toHaveAttribute(
      'href',
      '/dashboard/invoices',
    );
    expect(
      screen.getByRole('link', { name: 'Create Invoice' }),
    ).toHaveAttribute('href', '/dashboard/invoices/create');
  });

  it('marks only the active crumb as current', () => {
    render(<Breadcrumbs breadcrumbs={breadcrumbs} />);

    const items = screen.getAllByRole('listitem');
    expect(items[0]).not.toHaveAttribute('aria-current');
    expect(items[0]).toHaveClass('text-gray-500');
    expect(items[1]).toHaveAttribute('aria-current', 'true');
    expect(items[1]).toHaveClass('text-gray-900');
  });

  it('renders a separator between crumbs but not after the last one', () => {
    render(<Breadcrumbs breadcrumbs={breadcrumbs} />);

    expect(screen.getAllByText('/')).toHaveLength(1);
  });

  it('renders nothing but the list for an empty trail', () => {
    render(<Breadcrumbs breadcrumbs={[]} />);

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByLabelText('Breadcrumb')).toBeInTheDocument();
  });
});
