import { sql } from '@vercel/postgres';
import { AuthError } from 'next-auth';
import { signIn } from '@/Services/auth';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  authenticate,
  createInvoice,
  deleteInvoice,
  updateInvoice,
} from './action';

jest.mock('@vercel/postgres', () => ({ sql: jest.fn() }));
jest.mock('next/cache', () => ({ revalidatePath: jest.fn() }));
jest.mock('next/navigation', () => ({ redirect: jest.fn() }));
jest.mock('@/Services/auth', () => ({ signIn: jest.fn() }));

const mockedSql = sql as unknown as jest.Mock;
const mockedSignIn = signIn as jest.Mock;
const mockedRevalidatePath = revalidatePath as jest.Mock;
const mockedRedirect = redirect as unknown as jest.Mock;

const invoiceForm = (
  fields: Partial<Record<'customerId' | 'amount' | 'status', string>>,
) => {
  const formData = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value !== undefined) formData.set(key, value);
  });
  return formData;
};

describe('app/lib/action', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedSql.mockResolvedValue({ rows: [] });
  });

  describe('createInvoice', () => {
    const valid = invoiceForm({
      customerId: 'c1',
      amount: '25.5',
      status: 'paid',
    });

    it('stores the amount in cents and redirects on success', async () => {
      await createInvoice({}, valid);

      const values = mockedSql.mock.calls[0].slice(1);
      expect(values[0]).toBe('c1');
      expect(values[1]).toBe(2550);
      expect(values[2]).toBe('paid');
      expect(values[3]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(mockedRevalidatePath).toHaveBeenCalledWith('/dashboard/invoices');
      expect(mockedRedirect).toHaveBeenCalledWith('/dashboard/invoices');
    });

    it('reports validation errors for every missing field', async () => {
      const result = await createInvoice({}, invoiceForm({}));

      expect(result).toEqual({
        errors: {
          customerId: expect.any(Array),
          amount: expect.any(Array),
          status: expect.any(Array),
        },
        message: 'Missing Fields. Failed to Create Invoice.',
      });
      expect(mockedSql).not.toHaveBeenCalled();
      expect(mockedRedirect).not.toHaveBeenCalled();
    });

    it('rejects a non-positive amount', async () => {
      const result = await createInvoice(
        {},
        invoiceForm({ customerId: 'c1', amount: '0', status: 'paid' }),
      );

      expect(result?.errors?.amount).toEqual([
        'Please enter an amount greater than $0.',
      ]);
    });

    it('rejects an unknown status', async () => {
      const result = await createInvoice(
        {},
        invoiceForm({ customerId: 'c1', amount: '10', status: 'archived' }),
      );

      expect(result?.errors?.status).toBeDefined();
    });

    it('returns a database error message when the insert fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      const result = await createInvoice({}, valid);

      expect(result).toEqual({
        message: 'Database Error: Failed to Create Invoice.',
      });
      expect(mockedRevalidatePath).not.toHaveBeenCalled();
      expect(mockedRedirect).not.toHaveBeenCalled();
    });
  });

  describe('updateInvoice', () => {
    const valid = invoiceForm({
      customerId: 'c2',
      amount: '12',
      status: 'pending',
    });

    it('updates the invoice and redirects on success', async () => {
      await updateInvoice('inv-1', {}, valid);

      const values = mockedSql.mock.calls[0].slice(1);
      expect(values).toEqual(['c2', 1200, 'pending', 'inv-1']);
      expect(mockedRevalidatePath).toHaveBeenCalledWith('/dashboard/invoices');
      expect(mockedRedirect).toHaveBeenCalledWith('/dashboard/invoices');
    });

    it('reports validation errors without querying', async () => {
      const result = await updateInvoice('inv-1', {}, invoiceForm({}));

      expect(result?.errors).toBeDefined();
      expect(mockedSql).not.toHaveBeenCalled();
    });

    it('returns a database error message when the update fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(updateInvoice('inv-1', {}, valid)).resolves.toEqual({
        message: 'Database Error: Failed to Update Invoice.',
      });
      expect(mockedRedirect).not.toHaveBeenCalled();
    });
  });

  describe('deleteInvoice', () => {
    it('deletes the invoice and revalidates the list', async () => {
      await expect(deleteInvoice('inv-1')).resolves.toEqual({
        message: 'Deleted Invoice.',
      });
      expect(mockedSql.mock.calls[0].slice(1)).toEqual(['inv-1']);
      expect(mockedRevalidatePath).toHaveBeenCalledWith('/dashboard/invoices');
    });

    it('returns a database error message when the delete fails', async () => {
      mockedSql.mockRejectedValue(new Error('boom'));

      await expect(deleteInvoice('inv-1')).resolves.toEqual({
        message: 'Database Error: Failed to Delete Invoice.',
      });
      expect(mockedRevalidatePath).not.toHaveBeenCalled();
    });
  });

  describe('authenticate', () => {
    const credentials = invoiceForm({});

    it('signs in with the credentials provider', async () => {
      await expect(
        authenticate(undefined, credentials),
      ).resolves.toBeUndefined();
      expect(mockedSignIn).toHaveBeenCalledWith('credentials', credentials);
    });

    it('reports invalid credentials', async () => {
      mockedSignIn.mockRejectedValue(new AuthError('CredentialsSignin'));

      await expect(authenticate(undefined, credentials)).resolves.toBe(
        'Invalid credentials.',
      );
    });

    it('reports other auth errors generically', async () => {
      mockedSignIn.mockRejectedValue(new AuthError('SomethingElse'));

      await expect(authenticate(undefined, credentials)).resolves.toBe(
        'Something went wrong.',
      );
    });

    it('rethrows non-auth errors', async () => {
      mockedSignIn.mockRejectedValue(new Error('network down'));

      await expect(authenticate(undefined, credentials)).rejects.toThrow(
        'network down',
      );
    });
  });
});
