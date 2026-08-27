const columns = ['Customer', 'Email', 'Amount', 'Date', 'Status'];

export function InvoicesTableHead({
  actionsClassName,
}: {
  actionsClassName: string;
}) {
  return (
    <thead className="rounded-lg text-left text-sm font-normal">
      <tr>
        {columns.map((column, index) => (
          <th
            key={column}
            scope="col"
            className={
              index === 0
                ? 'px-4 py-5 font-medium sm:pl-6'
                : 'px-3 py-5 font-medium'
            }
          >
            {column}
          </th>
        ))}
        <th scope="col" className={actionsClassName}>
          <span className="sr-only">Edit</span>
        </th>
      </tr>
    </thead>
  );
}
