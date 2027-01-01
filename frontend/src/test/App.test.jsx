import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

vi.mock('../services/api', async () => {
  const actual = await vi.importActual('../services/api');
  return {
    ...actual,
    default: {
      get: vi.fn((url) => {
        if (url.includes('/cms/public/settings/')) {
          return Promise.resolve({
            data: {
              organization_name: 'Green Energy Access Foundation (GEAF)',
              slogan: 'Powering Communities, Protecting Nature.',
              location: 'Bububu, Zanzibar, Tanzania',
              email: 'greenenergyaccessfoundation@gmail.com',
              whatsapp: '+255 622 303 897',
              instagram: '@greenenergyaccessfoundation',
            },
          });
        }
        if (url.includes('/cms/public/programs/')) {
          return Promise.resolve({
            data: [
              { id: 1, title: 'Green Energy', slug: 'green-energy', summary: 'Clean energy.' },
              { id: 2, title: 'Climate Change', slug: 'climate-change', summary: 'Climate resilience.' },
              { id: 3, title: 'Environmental Conservation', slug: 'environmental-conservation', summary: 'Conservation.' },
              { id: 4, title: 'Youth Empowerment', slug: 'youth-empowerment', summary: 'Youth.' },
            ],
          });
        }
        return Promise.resolve({ data: { results: [] } });
      }),
      post: vi.fn(() => Promise.resolve({ data: {} })),
      interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } },
    },
  };
});

describe('GEAF Website & Role-Based Login', () => {
  it('renders redesigned public homepage with verified GEAF branding and 4 program areas', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getAllByText(/Powering Communities, Protecting Nature/i).length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(screen.getAllByText('Green Energy').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Climate Change').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Environmental Conservation').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Youth Empowerment').length).toBeGreaterThan(0);
    });
  });

  it('redirects unauthenticated visitors from /admin to /login', async () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <App />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /^Login$/i })).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/Username or Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    const toggleBtn = screen.getByLabelText(/Show password/i);
    fireEvent.click(toggleBtn);
    expect(screen.getByLabelText(/Hide password/i)).toBeInTheDocument();
  });

  it('renders Contact Us, Terms of Service, and Privacy Policy pages', () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={['/contact']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /Contact Us/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'General Inquiry' })).toBeInTheDocument();
    unmount();

    const tos = render(
      <MemoryRouter initialEntries={['/terms-of-service']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/Acceptance of Terms/i)).toBeInTheDocument();
    tos.unmount();

    render(
      <MemoryRouter initialEntries={['/privacy-policy']}>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByText(/Our Commitment to Your Privacy/i)).toBeInTheDocument();
  });
});
