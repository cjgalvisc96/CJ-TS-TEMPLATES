import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Button } from './button';
import { ErrorFallback } from './error-fallback';
import { TextField } from './text-field';

it('lets a class of the caller win over the one of the button', () => {
  render(<Button className="px-8">Go</Button>);

  const button = screen.getByRole('button', { name: 'Go' });
  expect(button).toHaveClass('px-8');
  expect(button).not.toHaveClass('px-4');
});

it('describes a field by its error', () => {
  render(<TextField label="Name" error="Enter a name" />);

  const field = screen.getByLabelText('Name');
  expect(field).toBeInvalid();
  expect(field).toHaveAccessibleDescription('Enter a name');
});

it('offers to try again after a crash', async () => {
  const onRetry = vi.fn();
  render(<ErrorFallback onRetry={onRetry} />);

  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

  expect(onRetry).toHaveBeenCalledOnce();
});
