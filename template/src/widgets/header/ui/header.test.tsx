import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../../../../tests/render';
import { Header } from './header';

it('links to every section', async () => {
  renderApp(<Header />);

  expect(await screen.findByRole('link', { name: 'Dummies' })).toHaveAttribute('href', '/dummies');
});
