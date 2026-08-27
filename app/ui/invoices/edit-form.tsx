'use client';

import { updateInvoice } from '@/app/lib/action';
import { CustomerField, InvoiceForm } from '@/app/lib/definitions';
import InvoiceFormFields from '@/app/ui/invoices/invoice-form';
import { useFormState } from 'react-dom';

export default function EditInvoiceForm({
  invoice,
  customers,
}: {
  invoice: InvoiceForm;
  customers: CustomerField[];
}) {
  const initialState = { message: null, errors: {} };
  const updateInvoiceWithId = updateInvoice.bind(null, invoice.id);
  const [state, dispatch] = useFormState(updateInvoiceWithId, initialState);

  return (
    <InvoiceFormFields
      customers={customers}
      invoice={invoice}
      state={state}
      dispatch={dispatch}
      submitLabel="Edit Invoice"
    />
  );
}
