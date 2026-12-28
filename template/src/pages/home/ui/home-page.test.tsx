import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../../../../tests/render';
import { HomePage } from './home-page';

it('leads to the example', async () => {
  renderApp(<HomePage />);

  expect(await screen.findByRole('link', { name: 'See the example' })).toHaveAttribute(
    'href',
    '/dummies',
  );
});
