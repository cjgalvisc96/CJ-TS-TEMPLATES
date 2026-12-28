import { screen, waitFor, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { describe, expect, it } from 'vitest';
import { createDummies, createHandlers } from '../../../../mocks/handlers';
import { renderApp } from '../../../../tests/render';
import { server } from '../../../../tests/server';
import { DummiesPage } from './dummies-page';

describe('DummiesPage', () => {
  it('shows one page of dummies and links to the next', async () => {
    server.use(...createHandlers(createDummies(12)));
    renderApp(<DummiesPage page={1} />);

    expect(await screen.findByText('12 dummies')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(10);
    expect(screen.getByRole('link', { name: 'Next' })).toHaveAttribute('href', '/dummies?page=2');
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();
  });

  it('links back from the last page', async () => {
    server.use(...createHandlers(createDummies(12)));
    renderApp(<DummiesPage page={2} />);

    expect(await screen.findByText('Page 2 of 2')).toBeVisible();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('link', { name: 'Previous' })).toHaveAttribute(
      'href',
      '/dummies?page=1',
    );
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();
  });

  it('says when there is nothing', async () => {
    server.use(...createHandlers());
    renderApp(<DummiesPage page={1} />);

    expect(await screen.findByText('Nothing here yet.')).toBeVisible();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('shows what was just created', async () => {
    server.use(...createHandlers());
    const user = renderApp(<DummiesPage page={1} />);

    await user.type(await screen.findByLabelText('Name'), 'Brand new');
    await user.click(screen.getByRole('button', { name: 'Create' }));

    expect(await screen.findByRole('heading', { name: 'Brand new' })).toBeVisible();
    expect(screen.getByText('1 dummy')).toBeVisible();
  });

  it('deletes a dummy, after asking', async () => {
    server.use(...createHandlers(createDummies(2)));
    const user = renderApp(<DummiesPage page={1} />);

    await user.click(await screen.findByRole('button', { name: 'Delete Dummy 1' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete “Dummy 1”?' });
    await user.click(within(dialog).getByRole('button', { name: 'Yes, delete it' }));

    await waitFor(() =>
      expect(screen.queryByRole('heading', { name: 'Dummy 1' })).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('heading', { name: 'Dummy 2' })).toBeVisible();
  });

  it('deletes nothing when the user cancels, and says so when the API fails', async () => {
    server.use(
      http.delete('*/api/v1/dummies/:id', () => new HttpResponse(null, { status: 500 })),
      ...createHandlers(createDummies(1)),
    );
    const user = renderApp(<DummiesPage page={1} />);

    const open = await screen.findByRole('button', { name: 'Delete Dummy 1' });
    await user.click(open);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(open);
    await user.click(screen.getByRole('button', { name: 'Yes, delete it' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete it');
  });

  it('offers to try again when the list fails', async () => {
    server.use(http.get('*/api/v1/dummies', () => new HttpResponse(null, { status: 500 })));
    const user = renderApp(<DummiesPage page={1} />);

    const retry = await screen.findByRole('button', { name: 'Try again' });
    server.use(...createHandlers(createDummies(1)));
    await user.click(retry);

    expect(await screen.findByRole('heading', { name: 'Dummy 1' })).toBeVisible();
  });
});
