import { fireEvent, render, screen } from '@testing-library/react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import Search from './search';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

const mockedUsePathname = usePathname as jest.Mock;
const mockedUseRouter = useRouter as jest.Mock;
const mockedUseSearchParams = useSearchParams as jest.Mock;
const replace = jest.fn();

const setSearchParams = (search: string) => {
  mockedUseSearchParams.mockReturnValue(new URLSearchParams(search));
};

describe('Search', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    replace.mockClear();
    mockedUsePathname.mockReturnValue('/dashboard/invoices');
    mockedUseRouter.mockReturnValue({ replace });
    setSearchParams('');
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the placeholder and the existing query', () => {
    setSearchParams('query=amy');

    render(<Search placeholder="Search invoices..." />);

    const input = screen.getByPlaceholderText('Search invoices...');
    expect(input).toHaveValue('amy');
  });

  it('debounces the search and resets to the first page', () => {
    setSearchParams('page=4');

    render(<Search placeholder="Search invoices..." />);
    fireEvent.change(screen.getByPlaceholderText('Search invoices...'), {
      target: { value: 'amy' },
    });

    expect(replace).not.toHaveBeenCalled();

    jest.advanceTimersByTime(300);

    expect(replace).toHaveBeenCalledWith(
      '/dashboard/invoices?page=1&query=amy',
    );
  });

  it('drops the query param when the input is cleared', () => {
    setSearchParams('query=amy&page=2');

    render(<Search placeholder="Search invoices..." />);
    fireEvent.change(screen.getByPlaceholderText('Search invoices...'), {
      target: { value: '' },
    });
    jest.advanceTimersByTime(300);

    expect(replace).toHaveBeenCalledWith('/dashboard/invoices?page=1');
  });

  it('only navigates once for rapid typing', () => {
    render(<Search placeholder="Search invoices..." />);
    const input = screen.getByPlaceholderText('Search invoices...');

    fireEvent.change(input, { target: { value: 'a' } });
    fireEvent.change(input, { target: { value: 'am' } });
    fireEvent.change(input, { target: { value: 'amy' } });
    jest.advanceTimersByTime(300);

    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith(
      '/dashboard/invoices?page=1&query=amy',
    );
  });
});
