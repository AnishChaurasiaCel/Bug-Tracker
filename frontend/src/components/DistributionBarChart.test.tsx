import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../test/renderWithProviders';
import DistributionBarChart, { DistributionDatum } from './DistributionBarChart';

const datum = (key: string, count: number): DistributionDatum => ({ key, label: key, count, color: '#000' });

describe('DistributionBarChart', () => {
  it("includes each category's share of the total in the accessible summary", () => {
    renderWithProviders(<DistributionBarChart title="Status" data={[datum('Open', 3), datum('Closed', 1), datum('Resolved', 0)]} />);

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Status: Open 3 (75%), Closed 1 (25%), Resolved 0 (0%)');
  });

  it('reports 0% rather than NaN when every count is zero', () => {
    renderWithProviders(<DistributionBarChart title="Priority" data={[datum('P1', 0), datum('P2', 0)]} />);

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Priority: P1 0 (0%), P2 0 (0%)');
  });

  it('uses fullLabel in the accessible summary when provided', () => {
    renderWithProviders(
      <DistributionBarChart title="Priority" data={[{ ...datum('P1', 1), fullLabel: 'P1 - Critical' }, datum('P2', 1)]} />,
    );

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Priority: P1 - Critical 1 (50%), P2 1 (50%)');
  });

  it('renders with no data', () => {
    renderWithProviders(<DistributionBarChart title="Empty" data={[]} />);

    expect(screen.getByRole('img')).toHaveAttribute('aria-label', 'Empty: ');
  });
});
