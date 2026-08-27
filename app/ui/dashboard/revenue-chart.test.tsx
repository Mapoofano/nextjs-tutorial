import { render, screen } from '@testing-library/react';
import { fetchRevenue } from '@/app/lib/data';
import RevenueChart from './revenue-chart';

jest.mock('@/app/lib/data', () => ({ fetchRevenue: jest.fn() }));

const mockedFetchRevenue = fetchRevenue as jest.Mock;

describe('RevenueChart', () => {
  it('renders a bar and y-axis label set for the revenue data', async () => {
    mockedFetchRevenue.mockResolvedValue([
      { month: 'Jan', revenue: 1000 },
      { month: 'Feb', revenue: 2000 },
    ]);

    render(await RevenueChart());

    expect(screen.getByText('Recent Revenue')).toBeVisible();
    expect(screen.getByText('Jan')).toBeVisible();
    expect(screen.getByText('Feb')).toBeVisible();
    expect(screen.getByText('$2K')).toBeInTheDocument();
    expect(screen.getByText('$0K')).toBeInTheDocument();
  });

  it('scales bar heights against the top y-axis label', async () => {
    mockedFetchRevenue.mockResolvedValue([{ month: 'Jan', revenue: 500 }]);

    const { container } = render(await RevenueChart());

    // topLabel rounds 500 up to 1000, so a 500 bar is half of the 350px chart.
    expect(container.querySelector('.bg-blue-300')).toHaveStyle({
      height: '175px',
    });
  });

  it('shows an empty state when there is no revenue', async () => {
    mockedFetchRevenue.mockResolvedValue([]);

    render(await RevenueChart());

    expect(screen.getByText('No data available.')).toBeVisible();
    expect(screen.queryByText('Recent Revenue')).not.toBeInTheDocument();
  });
});
