import { fetchCustomers, fetchInvoiceById } from '@/app/lib/data';
import Breadcrumbs from '@/app/ui/invoices/breadcrumbs';
import Form from '@/app/ui/invoices/edit-form';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { z } from 'zod';

export const metadata: Metadata = {
  title: 'Invoices | Edit',
};

export default async function Page({ params }: { params: { id: string } }) {
  const parsedId = z.string().uuid().safeParse(params.id);
  if (!parsedId.success) {
    notFound();
  }
  const id = parsedId.data;

  const [invoice, customers] = await Promise.all([
    fetchInvoiceById(id),
    fetchCustomers(),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <main>
      <Breadcrumbs
        breadcrumbs={[
          { label: 'Invoices', href: '/dashboard/invoices' },
          {
            label: 'Edit Invoice',
            href: `/dashboard/invoices/${id}/edit`,
            active: true,
          },
        ]}
      />
      <Form invoice={invoice} customers={customers} />
    </main>
  );
}
