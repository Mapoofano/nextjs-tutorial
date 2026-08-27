import { render, screen } from '@testing-library/react';
import { fetchCardData } from '@/app/lib/data';
import CardWrapper, { Card } from './cards';

jest.mock('@/app/lib/data', () => ({ fetchCardData: jest.fn() }));

const mockedFetchCardData = fetchCardData as jest.Mock;

describe('Card', () => {
  it('renders the title, value and an icon', () => {
    const { container } = render(
      <Card title="Collected" value="$100.00" type="collected" />,
    );

    expect(screen.getByRole('heading', { name: 'Collected' })).toBeVisible();
    expect(screen.getByText('$100.00')).toBeVisible();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders numeric values', () => {
    render(<Card title="Total Invoices" value={13} type="invoices" />);

    expect(screen.getByText('13')).toBeVisible();
  });
});

describe('CardWrapper', () => {
  it('renders a card per dashboard metric', async () => {
    mockedFetchCardData.mockResolvedValue({
      numberOfInvoices: 13,
      numberOfCustomers: 7,
      totalPaidInvoices: '$100.00',
      totalPendingInvoices: '$25.50',
    });

    render(await CardWrapper());

    expect(screen.getByText('$100.00')).toBeVisible();
    expect(screen.getByText('$25.50')).toBeVisible();
    expect(screen.getByText('13')).toBeVisible();
    expect(screen.getByText('7')).toBeVisible();
    expect(screen.getAllByRole('heading')).toHaveLength(4);
  });
});
