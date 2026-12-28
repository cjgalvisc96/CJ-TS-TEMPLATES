import { screen, waitFor } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { createHandlers } from '../../../../mocks/handlers';
import { renderApp } from '../../../../tests/render';
import { server } from '../../../../tests/server';
import { CreateDummyForm } from './create-dummy-form';

describe('CreateDummyForm', () => {
  it('creates a dummy and empties the form', async () => {
    server.use(...createHandlers());
    const user = renderApp(<CreateDummyForm />);

    const name = await screen.findByLabelText('Name');
    await user.type(name, 'First');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    await waitFor(() => expect(name).toHaveValue(''));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('asks for a name before calling the API', async () => {
    const user = renderApp(<CreateDummyForm />);

    await user.type(await screen.findByLabelText('Name'), '   ');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByText('Enter a name')).toBeVisible();
  });

  it('shows why the API refused, and keeps what was typed', async () => {
    server.use(
      http.post('*/api/v1/dummies', () =>
        HttpResponse.json({ detail: 'That name is taken' }, { status: 409 }),
      ),
    );
    const user = renderApp(<CreateDummyForm />);

    await user.type(await screen.findByLabelText('Name'), 'First');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('That name is taken');
    expect(screen.getByLabelText('Name')).toHaveValue('First');
  });
});
