import { render, screen } from '@testing-library/react';
import { usePathname, useSearchParams } from 'next/navigation';
import Pagination from './pagination';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useSearchParams: jest.fn(),
}));

const mockedUsePathname = usePathname as jest.Mock;
const mockedUseSearchParams = useSearchParams as jest.Mock;

const setSearchParams = (search: string) => {
  mockedUseSearchParams.mockReturnValue(new URLSearchParams(search));
};

describe('Pagination', () => {
  beforeEach(() => {
    mockedUsePathname.mockReturnValue('/dashboard/invoices');
    setSearchParams('');
  });

  it('renders every page number when there are few pages', () => {
    render(<Pagination totalPages={3} />);

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute(
      'href',
      '/dashboard/invoices?page=2',
    );
    expect(screen.getByRole('link', { name: '3' })).toBeInTheDocument();
  });

  it('renders the current page as plain text instead of a link', () => {
    setSearchParams('page=2');

    render(<Pagination totalPages={3} />);

    expect(screen.queryByRole('link', { name: '2' })).not.toBeInTheDocument();
    expect(screen.getByText('2')).toHaveClass('bg-blue-600');
  });

  it('preserves other search params when building page links', () => {
    setSearchParams('query=amy&page=1');

    render(<Pagination totalPages={3} />);

    expect(screen.getByRole('link', { name: '2' })).toHaveAttribute(
      'href',
      '/dashboard/invoices?query=amy&page=2',
    );
  });

  it('disables the previous arrow on the first page', () => {
    const { container } = render(<Pagination totalPages={2} />);

    expect(container.querySelector('a.mr-2')).toBeNull();
    expect(container.querySelector('div.mr-2')).toHaveClass(
      'pointer-events-none',
    );
    expect(container.querySelector('a.ml-2')).toHaveAttribute(
      'href',
      '/dashboard/invoices?page=2',
    );
  });

  it('disables the next arrow on the last page', () => {
    setSearchParams('page=2');

    const { container } = render(<Pagination totalPages={2} />);

    expect(container.querySelector('a.ml-2')).toBeNull();
    expect(container.querySelector('div.ml-2')).toHaveClass(
      'pointer-events-none',
    );
  });

  it('enables both arrows on a middle page', () => {
    setSearchParams('page=2');

    const { container } = render(<Pagination totalPages={3} />);

    expect(container.querySelector('a.mr-2')).toHaveAttribute(
      'href',
      '/dashboard/invoices?page=1',
    );
    expect(container.querySelector('a.ml-2')).toHaveAttribute(
      'href',
      '/dashboard/invoices?page=3',
    );
  });

  it('renders ellipses as inert text for large page counts', () => {
    setSearchParams('page=5');

    render(<Pagination totalPages={10} />);

    const ellipses = screen.getAllByText('...');
    expect(ellipses).toHaveLength(2);
    ellipses.forEach((ellipsis) => {
      expect(ellipsis).toHaveClass('text-gray-300');
      expect(ellipsis.tagName).toBe('DIV');
    });
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
  });
});
