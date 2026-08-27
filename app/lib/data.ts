import { sql } from '@vercel/postgres';
import { unstable_noStore as noStore } from 'next/cache';
import { withDbErrorHandling } from './db';
import {
  CustomerField,
  CustomersTableType,
  InvoiceForm,
  InvoicesTable,
  LatestInvoiceRaw,
  Revenue,
  User,
} from './definitions';
import { formatCurrency } from './utils';

const INVOICE_SEARCH_JOIN = `
  FROM invoices
  JOIN customers ON invoices.customer_id = customers.id
  WHERE
    customers.name ILIKE $1 OR
    customers.email ILIKE $1 OR
    invoices.amount::text ILIKE $1 OR
    invoices.date::text ILIKE $1 OR
    invoices.status ILIKE $1
`;

const likePattern = (query: string) => `%${query}%`;

export async function fetchRevenue() {
  // Add noStore() here to prevent the response from being cached.
  // This is equivalent to in fetch(..., {cache: 'no-store'}).
  noStore();
  return withDbErrorHandling('Failed to fetch revenue data.', async () => {
    // Artificially delay a response for demo purposes.
    // Don't do this in production :)

    // console.log('Fetching revenue data...');
    // await new Promise((resolve) => setTimeout(resolve, 3000));

    const data = await sql<Revenue>`SELECT * FROM revenue`;

    return data.rows;
  });
}

export async function fetchLatestInvoices() {
  noStore();
  return withDbErrorHandling(
    'Failed to fetch the latest invoices.',
    async () => {
      const data = await sql<LatestInvoiceRaw>`
      SELECT invoices.amount, customers.name, customers.image_url, customers.email, invoices.id
      FROM invoices
      JOIN customers ON invoices.customer_id = customers.id
      ORDER BY invoices.date DESC
      LIMIT 5`;

      return data.rows.map((invoice) => ({
        ...invoice,
        amount: formatCurrency(invoice.amount),
      }));
    },
  );
}

export async function fetchCardData() {
  noStore();
  return withDbErrorHandling('Failed to fetch card data.', async () => {
    // You can probably combine these into a single SQL query
    // However, we are intentionally splitting them to demonstrate
    // how to initialize multiple queries in parallel with JS.
    const invoiceCountPromise = sql`SELECT COUNT(*) FROM invoices`;
    const customerCountPromise = sql`SELECT COUNT(*) FROM customers`;
    const invoiceStatusPromise = sql`SELECT
         SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS "paid",
         SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS "pending"
         FROM invoices`;

    const data = await Promise.all([
      invoiceCountPromise,
      customerCountPromise,
      invoiceStatusPromise,
    ]);

    const numberOfInvoices = Number(data[0].rows[0].count ?? '0');
    const numberOfCustomers = Number(data[1].rows[0].count ?? '0');
    const totalPaidInvoices = formatCurrency(data[2].rows[0].paid ?? '0');
    const totalPendingInvoices = formatCurrency(data[2].rows[0].pending ?? '0');

    return {
      numberOfCustomers,
      numberOfInvoices,
      totalPaidInvoices,
      totalPendingInvoices,
    };
  });
}

const ITEMS_PER_PAGE = 6;
export async function fetchFilteredInvoices(
  query: string,
  currentPage: number,
) {
  noStore();
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  return withDbErrorHandling('Failed to fetch invoices.', async () => {
    const invoices = await sql.query<InvoicesTable>(
      `
      SELECT
        invoices.id,
        invoices.amount,
        invoices.date,
        invoices.status,
        customers.name,
        customers.email,
        customers.image_url
      ${INVOICE_SEARCH_JOIN}
      ORDER BY invoices.date DESC
      LIMIT $2 OFFSET $3
    `,
      [likePattern(query), ITEMS_PER_PAGE, offset],
    );

    return invoices.rows;
  });
}

export async function fetchInvoicesPages(query: string) {
  noStore();
  return withDbErrorHandling(
    'Failed to fetch total number of invoices.',
    async () => {
      const count = await sql.query(`SELECT COUNT(*) ${INVOICE_SEARCH_JOIN}`, [
        likePattern(query),
      ]);

      return Math.ceil(Number(count.rows[0].count) / ITEMS_PER_PAGE);
    },
  );
}

export async function fetchInvoiceById(id: string) {
  noStore();
  return withDbErrorHandling('Failed to fetch invoice.', async () => {
    const data = await sql<InvoiceForm>`
      SELECT
        invoices.id,
        invoices.customer_id,
        invoices.amount,
        invoices.status
      FROM invoices
      WHERE invoices.id = ${id};
    `;

    const invoice = data.rows.map((invoice) => ({
      ...invoice,
      // Convert amount from cents to dollars
      amount: invoice.amount / 100,
    }));

    return invoice[0];
  });
}

export async function fetchCustomers() {
  return withDbErrorHandling('Failed to fetch all customers.', async () => {
    const data = await sql<CustomerField>`
      SELECT
        id,
        name
      FROM customers
      ORDER BY name ASC
    `;

    return data.rows;
  });
}

export async function fetchFilteredCustomers(query: string) {
  noStore();
  return withDbErrorHandling('Failed to fetch customer table.', async () => {
    const data = await sql<CustomersTableType>`
		SELECT
		  customers.id,
		  customers.name,
		  customers.email,
		  customers.image_url,
		  COUNT(invoices.id) AS total_invoices,
		  SUM(CASE WHEN invoices.status = 'pending' THEN invoices.amount ELSE 0 END) AS total_pending,
		  SUM(CASE WHEN invoices.status = 'paid' THEN invoices.amount ELSE 0 END) AS total_paid
		FROM customers
		LEFT JOIN invoices ON customers.id = invoices.customer_id
		WHERE
		  customers.name ILIKE ${likePattern(query)} OR
      customers.email ILIKE ${likePattern(query)}
		GROUP BY customers.id, customers.name, customers.email, customers.image_url
		ORDER BY customers.name ASC
	  `;

    return data.rows.map((customer) => ({
      ...customer,
      total_pending: formatCurrency(customer.total_pending),
      total_paid: formatCurrency(customer.total_paid),
    }));
  });
}

export async function getUser(email: string) {
  return withDbErrorHandling(
    'Failed to fetch user.',
    async () => {
      const user = await sql`SELECT * FROM users WHERE email=${email}`;
      return user.rows[0] as User;
    },
    'Failed to fetch user:',
  );
}

async function countRows(count: Promise<{ rows: Record<string, unknown>[] }>) {
  const result = await count;

  return result.rows[0].count;
}

export async function getInvoicesCount() {
  return countRows(sql`SELECT COUNT(*) FROM invoices`);
}

export async function getCustomersCount() {
  return countRows(sql`SELECT COUNT(*) FROM customers`);
}

async function countInvoicesByStatus(status: 'pending' | 'paid') {
  return countRows(sql`
    SELECT COUNT(*) FROM invoices
    WHERE invoices.status = ${status}
  `);
}

export async function getPendingInvoices() {
  return countInvoicesByStatus('pending');
}

export async function getPaidInvoices() {
  return countInvoicesByStatus('paid');
}
