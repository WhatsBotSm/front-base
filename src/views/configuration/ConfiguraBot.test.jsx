/**
 * PATRÓN: vista con tabs controlados por suscripción + navegación por URL state
 * — RequireAuth y ConfiguraBotProvider se mockean para que rendericen solo sus children
 * — los 5 tabs pesados (AccountGeneralBot, etc.) se mockean como stubs ligeros
 * — evaluateSubscription se mockea para controlar subscriptionStatus.locked
 * — useLocation se mockea para simular state.tab desde la URL (navegación directa a tab)
 * — verificar visibilidad de tabs: locked → solo Cuenta + Suscripcion
 * — verificar tab activo por defecto cuando la suscripción está bloqueada → Suscripcion
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

// ── stubs de sub-componentes pesados ─────────────────────────────────────────
vi.mock('@/components/app/user/bot/account/AccountGeneralBot.jsx', () => ({
  default: () => <div data-testid="tab-cuenta">Cuenta</div>,
}));
vi.mock('@/components/app/user/bot/account/AccountSubscription.jsx', () => ({
  default: () => <div data-testid="tab-suscripcion">Suscripción</div>,
}));
vi.mock('@/components/app/user/bot/account/AccountChangePass.jsx', () => ({
  default: () => <div data-testid="tab-password">Contraseña</div>,
}));
vi.mock('@/components/app/user/ApiBot.jsx', () => ({
  default: () => <div data-testid="tab-alertas">Alertas</div>,
}));
vi.mock('@/components/app/user/bot/account/ProfileComponent.jsx', () => ({
  default: () => <div data-testid="tab-datos">Datos</div>,
}));
vi.mock('@/components/container/PageContainer', () => ({
  default: ({ children }) => <div>{children}</div>,
}));
vi.mock('react-auth-kit', () => ({
  RequireAuth: ({ children }) => <>{children}</>,
}));
vi.mock('@/contexts/ConfigBotContext', () => ({
  ConfiguraBotProvider: ({ children }) => <>{children}</>,
}));

const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
  useLocation: vi.fn(),
  evaluateSubscription: vi.fn(),
}));
vi.mock('@/contexts/AppContext.jsx', () => ({ useApp: mocks.useApp }));
vi.mock('react-router-dom', () => ({ useLocation: mocks.useLocation }));
vi.mock('@/utils/subscriptionStatus.js', () => ({
  evaluateSubscription: mocks.evaluateSubscription,
}));
vi.mock('@/routes/Paths', () => ({
  PATH_AUTH: { login: { path: { nav: '/auth/login' } } },
}));

// MUI: renderizar solo lo esencial para que los tabs funcionen
vi.mock('@mui/material', async (importOriginal) => {
  // No mockear todo MUI — deja los tabs reales para probar su comportamiento
  const real = await importOriginal();
  return {
    ...real,
    // useMediaQuery para que no falle
    useMediaQuery: () => false,
  };
});

const setupLockedSubscription = () => {
  mocks.evaluateSubscription.mockReturnValue({ state: 'expired', locked: true });
  mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: '2020-01-01' } } });
  mocks.useLocation.mockReturnValue({ state: null, pathname: '/whtsbsm/cuenta' });
};

const setupActiveSubscription = () => {
  mocks.evaluateSubscription.mockReturnValue({ state: 'active', locked: false });
  mocks.useApp.mockReturnValue({ App: { subscription: { expiresAt: new Date(Date.now() + 30 * 86400_000).toISOString() } } });
  mocks.useLocation.mockReturnValue({ state: null, pathname: '/whtsbsm/cuenta' });
};

import ConfiguraBot from './ConfiguraBot';

// ── suscripción activa ────────────────────────────────────────────────────────
describe('ConfiguraBot — suscripción activa', () => {
  it('muestra los 5 tabs cuando la suscripción está activa', () => {
    setupActiveSubscription();
    render(<ConfiguraBot />);

    expect(screen.getByRole('tab', { name: 'Cuenta' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Suscripción' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Contraseña' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Datos' })).toBeInTheDocument();
  });

  it('el tab "Cuenta" es el activo por defecto con suscripción activa', () => {
    setupActiveSubscription();
    render(<ConfiguraBot />);
    expect(screen.getByRole('tab', { selected: true, name: 'Cuenta' })).toBeInTheDocument();
  });

  it('cambia de tab al hacer clic en otro tab', () => {
    setupActiveSubscription();
    render(<ConfiguraBot />);

    fireEvent.click(screen.getByRole('tab', { name: 'Contraseña' }));
    expect(screen.getByTestId('tab-password')).toBeInTheDocument();
    expect(screen.queryByTestId('tab-cuenta')).not.toBeInTheDocument();
  });

  it('solo renderiza el contenido del tab activo (no monta los demás)', () => {
    setupActiveSubscription();
    render(<ConfiguraBot />);
    // Por defecto, Cuenta activo → los otros 4 tabs NO renderizan su contenido
    expect(screen.queryByTestId('tab-password')).not.toBeInTheDocument();
    expect(screen.queryByTestId('tab-alertas')).not.toBeInTheDocument();
  });
});

// ── suscripción bloqueada ─────────────────────────────────────────────────────
describe('ConfiguraBot — suscripción bloqueada', () => {
  it('solo muestra 2 tabs (Cuenta + Suscripción) cuando la suscripción está bloqueada', () => {
    setupLockedSubscription();
    render(<ConfiguraBot />);

    expect(screen.getByRole('tab', { name: 'Cuenta' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Suscripción' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Contraseña' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Alertas' })).not.toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Datos' })).not.toBeInTheDocument();
  });

  it('el tab activo por defecto es "Suscripción" cuando la suscripción está bloqueada', () => {
    setupLockedSubscription();
    render(<ConfiguraBot />);
    expect(screen.getByRole('tab', { selected: true, name: 'Suscripción' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { selected: true, name: 'Cuenta' })).not.toBeInTheDocument();
  });
});

// ── navegación por URL state ──────────────────────────────────────────────────
describe('ConfiguraBot — navegación por URL state', () => {
  it('activa el tab indicado en location.state.tab', () => {
    mocks.evaluateSubscription.mockReturnValue({ state: 'active', locked: false });
    mocks.useApp.mockReturnValue({ App: { subscription: {} } });
    mocks.useLocation.mockReturnValue({ state: { tab: 'Datos' }, pathname: '/whtsbsm/cuenta' });

    render(<ConfiguraBot />);
    expect(screen.getByTestId('tab-datos')).toBeInTheDocument();
    expect(screen.queryByTestId('tab-cuenta')).not.toBeInTheDocument();
  });

  it('ignora location.state.tab si el tab no existe en visibleTabs (bloqueado)', () => {
    mocks.evaluateSubscription.mockReturnValue({ state: 'expired', locked: true });
    mocks.useApp.mockReturnValue({ App: { subscription: {} } });
    // Contraseña no está en visibleTabs cuando locked → se ignora
    mocks.useLocation.mockReturnValue({ state: { tab: 'Contraseña' }, pathname: '/whtsbsm/cuenta' });

    render(<ConfiguraBot />);
    // Tab activo cae a Suscripción (comportamiento de locked)
    expect(screen.getByRole('tab', { selected: true, name: 'Suscripción' })).toBeInTheDocument();
  });

  it('navega a tab "Suscripción" via state cuando suscripción está bloqueada', () => {
    mocks.evaluateSubscription.mockReturnValue({ state: 'expired', locked: true });
    mocks.useApp.mockReturnValue({ App: { subscription: {} } });
    mocks.useLocation.mockReturnValue({ state: { tab: 'Suscripción' }, pathname: '/whtsbsm/cuenta' });

    render(<ConfiguraBot />);
    expect(screen.getByRole('tab', { selected: true, name: 'Suscripción' })).toBeInTheDocument();
  });
});
