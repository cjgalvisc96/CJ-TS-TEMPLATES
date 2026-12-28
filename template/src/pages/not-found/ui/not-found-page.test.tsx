import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../../../../tests/render';
import { NotFoundPage } from './not-found-page';

it('leads back to the start', async () => {
  renderApp(<NotFoundPage />);

  expect(await screen.findByRole('link', { name: 'Go to the start' })).toHaveAttribute('href', '/');
});
