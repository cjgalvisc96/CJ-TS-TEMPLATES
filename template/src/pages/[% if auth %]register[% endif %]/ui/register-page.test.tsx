import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { renderApp } from '../../../../tests/render';
import { RegisterPage } from './register-page';

it('remembers the wanted page on the way to the other form', async () => {
  renderApp(<RegisterPage redirect="/dummies" />);

  expect(await screen.findByRole('link', { name: 'Log in' })).toHaveAttribute(
    'href',
    '/login?redirect=%2Fdummies',
  );
});
