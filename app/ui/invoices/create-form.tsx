'use client';

import { createInvoice } from '@/app/lib/action';
import { CustomerField } from '@/app/lib/definitions';
import InvoiceForm from '@/app/ui/invoices/invoice-form';
import { useFormState } from 'react-dom';

export default function Form({ customers }: { customers: CustomerField[] }) {
  const initialState = { message: null, errors: {} };

  const [state, dispatch] = useFormState(createInvoice, initialState);

  return (
    <InvoiceForm
      customers={customers}
      state={state}
      dispatch={dispatch}
      submitLabel="Create Invoice"
    />
  );
}
