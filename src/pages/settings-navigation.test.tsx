import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Theme } from '@radix-ui/themes';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { Toolbar } from '../components/toolbar';
import { ProviderWarning } from '../components/provider-warning';
import { LandingPage } from './landing-page';
import { SettingsPage } from './settings-page';

function Editor() {
  return <>
    <h1>Source editor</h1>
    <Toolbar name="Saved record" onNew={() => {}} onSave={() => {}} onSaveAs={() => {}} />
    <ProviderWarning />
  </>;
}

function renderNavigation(initialEntry: string) {
  const router = createMemoryRouter([
    { path: '/', element: <LandingPage /> },
    { path: '/settings', element: <SettingsPage /> },
    ...['agent', 'decision', 'image', 'extract'].map((tool) => ({ path: `/${tool}/*`, element: <Editor /> })),
  ], { basename: '/ai-labs/', initialEntries: [initialEntry] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<Theme><QueryClientProvider client={client}><RouterProvider router={router} /></QueryClientProvider></Theme>);
  return router;
}

describe('Settings back navigation', () => {
  it.each(['agent', 'decision', 'image', 'extract'])('returns to the saved %s editor through browser history', async (tool) => {
    const user = userEvent.setup();
    const pathname = `/ai-labs/${tool}/record:example`;
    const router = renderNavigation(`${pathname}?tab=multiple#results`);
    await user.click(screen.getByRole('button', { name: 'Menu' }));
    await user.click(screen.getByRole('menuitem', { name: 'Settings' }));
    await screen.findByRole('heading', { name: 'Settings' });
    await user.click(screen.getByRole('button', { name: /^Back/ }));
    await screen.findByRole('heading', { name: 'Source editor' });
    expect(router.state.location).toMatchObject({ pathname, search: '?tab=multiple', hash: '#results' });
    expect(router.state.historyAction).toBe('POP');
  });

  it('returns to the editor after opening Settings from the provider warning', async () => {
    const user = userEvent.setup();
    const router = renderNavigation('/ai-labs/extract/record:example');
    await user.click(screen.getByRole('link', { name: 'Go to Settings' }));
    await screen.findByRole('heading', { name: 'Settings' });
    await user.click(screen.getByRole('button', { name: /^Back/ }));
    await screen.findByRole('heading', { name: 'Source editor' });
    expect(router.state.location.pathname).toBe('/ai-labs/extract/record:example');
    expect(router.state.historyAction).toBe('POP');
  });

  it('returns to the home page when Settings was opened there', async () => {
    const user = userEvent.setup();
    const router = renderNavigation('/ai-labs/');
    await user.click(screen.getByRole('link', { name: 'Settings' }));
    await screen.findByRole('heading', { name: 'Settings' });
    await user.click(screen.getByRole('button', { name: /^Back/ }));
    await screen.findByRole('heading', { name: 'What do you want to test?' });
    expect(router.state.historyAction).toBe('POP');
  });

  it('falls back to the home page when visiting Settings directly', async () => {
    const user = userEvent.setup();
    renderNavigation('/ai-labs/settings');
    await user.click(screen.getByRole('button', { name: /^Back/ }));
    await screen.findByRole('heading', { name: 'What do you want to test?' });
  });
});
