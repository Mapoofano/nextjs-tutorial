import { State } from '@/app/lib/action';
import { CustomerField, InvoiceForm as Invoice } from '@/app/lib/definitions';
import { Button } from '@/app/ui/button';
import { FieldError } from '@/app/ui/field-error';
import {
  CheckIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';

export default function InvoiceForm({
  customers,
  invoice,
  state,
  dispatch,
  submitLabel,
}: {
  customers: CustomerField[];
  invoice?: Invoice;
  state: State;
  dispatch: (payload: FormData) => void;
  submitLabel: string;
}) {
  return (
    <form action={dispatch}>
      <div className="rounded-md bg-gray-50 p-4 md:p-6">
        {/* Customer Name */}
        <div className="mb-4">
          <label htmlFor="customer" className="mb-2 block text-sm font-medium">
            Choose customer
          </label>
          <div className="relative">
            <select
              id="customer"
              name="customerId"
              className="peer block w-full cursor-pointer rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
              defaultValue={invoice?.customer_id ?? ''}
              aria-describedby="customer-error"
            >
              <option value="" disabled>
                Select a customer
              </option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
            </select>
            <UserCircleIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500" />
          </div>
          <FieldError id="customer-error" errors={state.errors?.customerId} />
        </div>

        {/* Invoice Amount */}
        <div className="mb-4">
          <label htmlFor="amount" className="mb-2 block text-sm font-medium">
            Choose an amount
          </label>
          <div className="relative mt-2 rounded-md">
            <div className="relative">
              <input
                id="amount"
                name="amount"
                type="number"
                step="0.01"
                defaultValue={invoice?.amount}
                placeholder="Enter USD amount"
                className="peer block w-full rounded-md border border-gray-200 py-2 pl-10 text-sm outline-2 placeholder:text-gray-500"
                aria-describedby="amount-error"
              />
              <CurrencyDollarIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-gray-500 peer-focus:text-gray-900" />
            </div>
          </div>
          <FieldError id="amount-error" errors={state.errors?.amount} />
        </div>

        {/* Invoice Status */}
        <fieldset>
          <legend className="mb-2 block text-sm font-medium">
            Set the invoice status
          </legend>
          <div className="rounded-md border border-gray-200 bg-white px-[14px] py-3">
            <div className="flex gap-4">
              <StatusRadio
                status="pending"
                label="Pending"
                labelClassName="bg-gray-100 text-gray-600"
                icon={<ClockIcon className="h-4 w-4" />}
                defaultChecked={invoice?.status === 'pending'}
              />
              <StatusRadio
                status="paid"
                label="Paid"
                labelClassName="bg-green-500 text-white"
                icon={<CheckIcon className="h-4 w-4" />}
                defaultChecked={invoice?.status === 'paid'}
              />
            </div>
          </div>
        </fieldset>
        <FieldError id="status-error" errors={state.errors?.status} />
        <div aria-live="polite" aria-atomic="true">
          {state.errors && (
            <p className="mt-2 text-sm text-red-500">{state.message}</p>
          )}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-4">
        <Link
          href="/dashboard/invoices"
          className="flex h-10 items-center rounded-lg bg-gray-100 px-4 text-sm font-medium text-gray-600 transition-colors hover:bg-gray-200"
        >
          Cancel
        </Link>
        <Button type="submit">{submitLabel}</Button>
      </div>
    </form>
  );
}

function StatusRadio({
  status,
  label,
  labelClassName,
  icon,
  defaultChecked,
}: {
  status: 'pending' | 'paid';
  label: string;
  labelClassName: string;
  icon: React.ReactNode;
  defaultChecked: boolean;
}) {
  return (
    <div className="flex items-center">
      <input
        id={status}
        name="status"
        type="radio"
        value={status}
        defaultChecked={defaultChecked}
        aria-describedby="status-error"
        className="h-4 w-4 cursor-pointer border-gray-300 bg-gray-100 text-gray-600 focus:ring-2"
      />
      <label
        htmlFor={status}
        className={`ml-2 flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${labelClassName}`}
      >
        {label} {icon}
      </label>
    </div>
  );
}
