import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import StatusBadge from './StatusBadge';

describe('StatusBadge', () => {
  it('renders the human-readable label for each status', () => {
    render(<StatusBadge status="IN_PROGRESS" />);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('renders Reopened for the REOPENED status', () => {
    render(<StatusBadge status="REOPENED" />);
    expect(screen.getByText('Reopened')).toBeInTheDocument();
  });
});
