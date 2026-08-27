import { sql } from '@vercel/postgres';
import {
  fetchCardData,
  fetchCustomers,
  fetchFilteredCustomers,
  fetchFilteredInvoices,
  fetchInvoiceById,
  fetchInvoicesPages,
  fetchLatestInvoices,
  fetchRevenue,
  getCustomersCount,
  getInvoicesCount,
  getPaidInvoices,
  getPendingInvoices,
  getUser,
} from './data';

jest.mock('@vercel/postgres', () => ({ sql: jest.fn() }));
jest.mock('next/cache', () => ({ unstable_noStore: jest.fn() }));

const mockedSql = sql as unknown as jest.Mock;

const rows = (value: unknown[]) => ({ rows: value });

describe('app/lib/data', () => {
  beforeEach(() => {
    mockedSql.mockReset();
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('fetchRevenue', () => {
    it('returns the revenue rows', async () => {
      mockedSql.mockResolvedValue(rows([{ month: 'Jan', revenue: 2000 }]));

      await expect(fetchRevenue()).resolves.toEqual([
        { month: 'Jan', revenue: 2000 },
      ]);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('connection lost'));

      await expect(fetchRevenue()).rejects.toThrow(
        'Failed to fetch revenue data.',
      );
    });
  });

  describe('fetchLatestInvoices', () => {
    it('formats the invoice amounts as currency', async () => {
      mockedSql.mockResolvedValue(
        rows([
          {
            id: '1',
            name: 'Amy',
            email: 'a@b.co',
            image_url: '/a',
            amount: 5150,
          },
        ]),
      );

      await expect(fetchLatestInvoices()).resolves.toEqual([
        {
          id: '1',
          name: 'Amy',
          email: 'a@b.co',
          image_url: '/a',
          amount: '$51.50',
        },
      ]);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchLatestInvoices()).rejects.toThrow(
        'Failed to fetch the latest invoices.',
      );
    });
  });

  describe('fetchCardData', () => {
    it('counts and formats the dashboard totals', async () => {
      mockedSql
        .mockResolvedValueOnce(rows([{ count: '13' }]))
        .mockResolvedValueOnce(rows([{ count: '7' }]))
        .mockResolvedValueOnce(rows([{ paid: 10000, pending: 2550 }]));

      await expect(fetchCardData()).resolves.toEqual({
        numberOfInvoices: 13,
        numberOfCustomers: 7,
        totalPaidInvoices: '$100.00',
        totalPendingInvoices: '$25.50',
      });
    });

    it('falls back to zero when the totals are missing', async () => {
      mockedSql
        .mockResolvedValueOnce(rows([{ count: null }]))
        .mockResolvedValueOnce(rows([{ count: null }]))
        .mockResolvedValueOnce(rows([{ paid: null, pending: null }]));

      await expect(fetchCardData()).resolves.toEqual({
        numberOfInvoices: 0,
        numberOfCustomers: 0,
        totalPaidInvoices: '$0.00',
        totalPendingInvoices: '$0.00',
      });
    });

    it('throws a friendly error when a query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchCardData()).rejects.toThrow(
        'Failed to fetch card data.',
      );
    });
  });

  describe('fetchFilteredInvoices', () => {
    it('returns the matching rows', async () => {
      mockedSql.mockResolvedValue(rows([{ id: '1' }]));

      await expect(fetchFilteredInvoices('amy', 1)).resolves.toEqual([
        { id: '1' },
      ]);
    });

    it('pages through results six at a time', async () => {
      mockedSql.mockResolvedValue(rows([]));

      await fetchFilteredInvoices('amy', 3);

      const values = mockedSql.mock.calls[0].slice(1);
      expect(values).toContain('%amy%');
      expect(values).toContain(6);
      expect(values).toContain(12);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchFilteredInvoices('amy', 1)).rejects.toThrow(
        'Failed to fetch invoices.',
      );
    });
  });

  describe('fetchInvoicesPages', () => {
    it('rounds the page count up', async () => {
      mockedSql.mockResolvedValue(rows([{ count: '13' }]));

      await expect(fetchInvoicesPages('')).resolves.toBe(3);
    });

    it('returns zero pages when nothing matches', async () => {
      mockedSql.mockResolvedValue(rows([{ count: '0' }]));

      await expect(fetchInvoicesPages('nope')).resolves.toBe(0);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchInvoicesPages('')).rejects.toThrow(
        'Failed to fetch total number of invoices.',
      );
    });
  });

  describe('fetchInvoiceById', () => {
    it('converts the amount from cents to dollars', async () => {
      mockedSql.mockResolvedValue(
        rows([{ id: '1', customer_id: 'c1', amount: 4200, status: 'pending' }]),
      );

      await expect(fetchInvoiceById('1')).resolves.toEqual({
        id: '1',
        customer_id: 'c1',
        amount: 42,
        status: 'pending',
      });
    });

    it('returns undefined when the invoice does not exist', async () => {
      mockedSql.mockResolvedValue(rows([]));

      await expect(fetchInvoiceById('missing')).resolves.toBeUndefined();
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchInvoiceById('1')).rejects.toThrow(
        'Failed to fetch invoice.',
      );
    });
  });

  describe('fetchCustomers', () => {
    it('returns the customer rows', async () => {
      mockedSql.mockResolvedValue(rows([{ id: '1', name: 'Amy' }]));

      await expect(fetchCustomers()).resolves.toEqual([
        { id: '1', name: 'Amy' },
      ]);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchCustomers()).rejects.toThrow(
        'Failed to fetch all customers.',
      );
    });
  });

  describe('fetchFilteredCustomers', () => {
    it('formats the pending and paid totals', async () => {
      mockedSql.mockResolvedValue(
        rows([
          {
            id: '1',
            name: 'Amy',
            email: 'a@b.co',
            image_url: '/a',
            total_invoices: 2,
            total_pending: 1000,
            total_paid: 25000,
          },
        ]),
      );

      await expect(fetchFilteredCustomers('amy')).resolves.toEqual([
        {
          id: '1',
          name: 'Amy',
          email: 'a@b.co',
          image_url: '/a',
          total_invoices: 2,
          total_pending: '$10.00',
          total_paid: '$250.00',
        },
      ]);
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(fetchFilteredCustomers('amy')).rejects.toThrow(
        'Failed to fetch customer table.',
      );
    });
  });

  describe('getUser', () => {
    it('returns the first matching user', async () => {
      mockedSql.mockResolvedValue(
        rows([{ id: '1', email: 'a@b.co', name: 'Amy', password: 'hash' }]),
      );

      await expect(getUser('a@b.co')).resolves.toEqual({
        id: '1',
        email: 'a@b.co',
        name: 'Amy',
        password: 'hash',
      });
    });

    it('throws a friendly error when the query fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(getUser('a@b.co')).rejects.toThrow('Failed to fetch user.');
    });
  });

  describe('counts', () => {
    it('returns the invoice count', async () => {
      mockedSql.mockResolvedValue(rows([{ count: '13' }]));

      await expect(getInvoicesCount()).resolves.toBe('13');
    });

    it('returns the customer count', async () => {
      mockedSql.mockResolvedValue(rows([{ count: '7' }]));

      await expect(getCustomersCount()).resolves.toBe('7');
    });

    it('returns the pending and paid invoice counts', async () => {
      mockedSql.mockResolvedValue(rows([{ count: '4' }]));

      await expect(getPendingInvoices()).resolves.toBe('4');
      await expect(getPaidInvoices()).resolves.toBe('4');
    });

    it('propagates query failures', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(getInvoicesCount()).rejects.toThrow('boom');
      await expect(getCustomersCount()).rejects.toThrow('boom');
    });
  });
});
