import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import Cell from '../../components/Cell/Cell';

describe('Cell component', () => {
  // Test 1: Clicking an empty, unlocked cell fires onClick with the correct index
  it('fires onClick with the correct index when an empty, unlocked cell is clicked', async () => {
    const mockFn = vi.fn();
    render(
      <Cell value={null} index={3} isWinner={false} isLocked={false} onClick={mockFn} />
    );
    await userEvent.click(screen.getByRole('button'));
    expect(mockFn).toHaveBeenCalledTimes(1);
    expect(mockFn).toHaveBeenCalledWith(3);
  });

  // Test 2: Clicking a filled cell does not fire onClick
  it('does not fire onClick when the cell is already filled', async () => {
    const mockFn = vi.fn();
    render(
      <Cell value="X" index={0} isWinner={false} isLocked={false} onClick={mockFn} />
    );
    await userEvent.click(screen.getByRole('button'));
    expect(mockFn).not.toHaveBeenCalled();
  });

  // Test 3: Clicking when isLocked=true does not fire onClick, button is disabled
  it('is disabled and does not fire onClick when isLocked is true', async () => {
    const mockFn = vi.fn();
    render(
      <Cell value={null} index={5} isWinner={false} isLocked={true} onClick={mockFn} />
    );
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    await userEvent.click(button);
    expect(mockFn).not.toHaveBeenCalled();
  });

  // Test 4: data-winner attribute is present when isWinner=true
  it('has data-winner="true" when isWinner is true', () => {
    render(
      <Cell value="X" index={0} isWinner={true} isLocked={false} onClick={vi.fn()} />
    );
    const button = screen.getByRole('button');
    expect(button.getAttribute('data-winner')).toBe('true');
  });

  // Test 5: data-winner attribute is absent when isWinner=false
  it('does not have data-winner="true" when isWinner is false', () => {
    render(
      <Cell value="X" index={0} isWinner={false} isLocked={false} onClick={vi.fn()} />
    );
    const button = screen.getByRole('button');
    expect(button.getAttribute('data-winner')).not.toBe('true');
  });

  // Test 6: Cell displays the correct value
  describe('displays the correct value', () => {
    it('shows "X" when value is "X"', () => {
      render(
        <Cell value="X" index={0} isWinner={false} isLocked={false} onClick={vi.fn()} />
      );
      expect(screen.getByRole('button')).toHaveTextContent('X');
    });

    it('shows "O" when value is "O"', () => {
      render(
        <Cell value="O" index={0} isWinner={false} isLocked={false} onClick={vi.fn()} />
      );
      expect(screen.getByRole('button')).toHaveTextContent('O');
    });

    it('shows empty text when value is null', () => {
      render(
        <Cell value={null} index={0} isWinner={false} isLocked={false} onClick={vi.fn()} />
      );
      expect(screen.getByRole('button')).toHaveTextContent('');
    });
  });
});
