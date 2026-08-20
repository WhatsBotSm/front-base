/**
 * PATRÓN: vista de autenticación con flujo OTP + modal de suscripción
 * — validateChar y la lógica de gateMeta se re-implementan inline (no exportadas)
 * — para el modal de suscripción: mockear verify + evaluateSubscription para forzar
 *   distintos estados (expiring_soon, expired, deactivated) y verificar el contenido
 * — para session recovery: mockear readPendingAuthSession para simular sesión previa
 * — MuiOtpInput se mockea con un botón que dispara onComplete para simular la entrada del usuario
 */
import { act, render, screen, waitFor } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// ── re-implementación de funciones puras internas ────────────────────────────
function validateChar(character) {
  return /^[0-9]$/.test(character);
}

// Re-implementa la lógica de gateMeta (derivada del subscriptionGate state)
function buildGateMeta(subscriptionGate) {
  if (!subscriptionGate) return null;
  const { state, daysRemaining, daysSinceExpiry } = subscriptionGate;
  return {
    title:
      state === "expiring_soon"
        ? "Tu suscripción va a caducar pronto"
        : state === "expired"
          ? "La suscripción caducó"
          : "El bot fue dado de baja",
    message:
      state === "expiring_soon"
        ? `Quedan ${Math.max(daysRemaining, 0)} días. Revisa la pestaña Suscripción para pagar antes de que se bloquee el acceso.`
        : state === "expired"
          ? `La suscripción venció hace ${daysSinceExpiry || 0} días. Solo puedes continuar hacia Cuenta > Suscripción para realizar el pago.`
          : "Han pasado 60 días desde el vencimiento. Necesitas contacto para reactivar el bot.",
    showContinue: state === "expiring_soon",
  };
}

// ── mocks globales ────────────────────────────────────────────────────────────
const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
  useAuthUser: vi.fn(() => () => null),
  useNavigate: vi.fn(() => vi.fn()),
  useSignIn: vi.fn(() => vi.fn(() => true)),
  login: vi.fn(),
  verify: vi.fn(),
  loginCustomToken: vi.fn(),
  logoutFb: vi.fn(),
  evaluateSubscription: vi.fn(),
  readPendingAuthSession: vi.fn(() => null),
  clearPendingAuthSession: vi.fn(),
  savePendingAuthSession: vi.fn(),
  ofuscaText: vi.fn((s) => s),
}));

vi.mock("@/contexts/AppContext", () => ({ useApp: mocks.useApp }));
vi.mock("@/contexts/FirebaseContext.jsx", () => ({
  useFirebase: () => ({ loginCustomToken: mocks.loginCustomToken, logoutFb: mocks.logoutFb }),
}));
vi.mock("react-auth-kit", () => ({
  useAuthUser: mocks.useAuthUser,
  useSignIn: mocks.useSignIn,
}));
vi.mock("react-router-dom", () => ({
  useNavigate: mocks.useNavigate,
}));
vi.mock("@/servicios/api/login", () => ({
  login: mocks.login,
  verify: mocks.verify,
}));
vi.mock("@/utils/RSABot.js", () => ({ ofuscaText: mocks.ofuscaText }));
vi.mock("@/utils/subscriptionStatus.js", () => ({
  evaluateSubscription: mocks.evaluateSubscription,
  formatSubscriptionDate: (d) => d || "—",
  createSubscriptionMock: (opts) => ({ ...opts, expiresAt: new Date().toISOString() }),
  getSubscriptionPlanId: (subscription) => subscription?.plan_id || "adminbot_pro",
  getSubscriptionPlanName: (subscription) => subscription?.planName || "AdminBot Pro",
}));
vi.mock("./pendingAuthSession.js", () => ({
  readPendingAuthSession: mocks.readPendingAuthSession,
  clearPendingAuthSession: mocks.clearPendingAuthSession,
  savePendingAuthSession: mocks.savePendingAuthSession,
}));
vi.mock("mui-one-time-password-input", () => ({
  // type="button" es crítico: evita que jsdom intente requestSubmit (no implementado)
  // porque este elemento queda dentro del <form> del componente AuthOtp
  MuiOtpInput: ({ onComplete, value, onChange }) => (
    <div>
      <input
        data-testid="otp-field"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Código OTP"
      />
      <button type="button" data-testid="otp-complete-btn" onClick={() => onComplete("123456")}>
        Completar OTP
      </button>
    </div>
  ),
}));
vi.mock("@mui/material", () => ({
  Box: ({ children, ...p }) => <div {...p}>{children}</div>,
  Typography: ({ children, ...p }) => <p {...p}>{children}</p>,
  Button: ({ children, onClick, disabled }) => (
    <button type="button" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  ),
  Stack: ({ children, ...p }) => <div {...p}>{children}</div>,
  Alert: ({ children, severity }) => (
    <div role="alert" data-severity={severity}>
      {children}
    </div>
  ),
  Dialog: ({ open, children }) => (open ? <div role="dialog">{children}</div> : null),
  DialogTitle: ({ children }) => <h2>{children}</h2>,
  DialogContent: ({ children }) => <div>{children}</div>,
  DialogContentText: ({ children }) => <p>{children}</p>,
  DialogActions: ({ children }) => <div>{children}</div>,
  Chip: ({ label }) => <span>{label}</span>,
  Divider: () => <hr />,
  useMediaQuery: () => false,
}));
vi.mock("@mui/material/styles", () => ({
  useTheme: () => ({
    palette: {
      text: { primary: "#000" },
      background: { paper: "#fff" },
      secondary: { main: "#777" },
    },
  }),
}));
vi.mock("@/routes/Paths", () => ({
  PATH_BOT: { configura: { path: { nav: "/whtsbsm/cuenta" } } },
}));

const VALID_SESSION = {
  timeSession: Math.floor(Date.now() / 1000),
  sessionApp: "b1-abc123",
  countryCode: "521",
  username: "1234567890",
  password: "pass",
  firma: "sign",
  loginState: { subscription: null },
};

// Con mockReset:true todos los vi.fn() pierden su implementación entre tests.
// setupApp restaura los mocks críticos para que el componente no lance TypeError
// (e.g. auth() lanza si useAuthUser() devuelve undefined en lugar de () => null)
const setupApp = (appOverride = null) => {
  mocks.useApp.mockReturnValue({ updApp: vi.fn(), App: appOverride });
  mocks.useAuthUser.mockReturnValue(() => null);
  mocks.useNavigate.mockReturnValue(vi.fn());
  mocks.useSignIn.mockReturnValue(() => true);
};

import AuthOtp from "./AuthOtp";

// ── validateChar — lógica pura ─────────────────────────────────────────────
describe("validateChar — lógica pura", () => {
  it("acepta dígitos del 0 al 9", () => {
    "0123456789".split("").forEach((d) => expect(validateChar(d)).toBe(true));
  });

  it("rechaza letras", () => {
    expect(validateChar("a")).toBe(false);
    expect(validateChar("Z")).toBe(false);
  });

  it("rechaza caracteres especiales", () => {
    expect(validateChar(".")).toBe(false);
    expect(validateChar(" ")).toBe(false);
    expect(validateChar("#")).toBe(false);
  });

  it("rechaza strings de más de un caracter", () => {
    expect(validateChar("12")).toBe(false);
  });
});

// ── gateMeta — lógica pura ────────────────────────────────────────────────
describe("buildGateMeta — lógica de contenido del modal", () => {
  it("expiring_soon: título correcto y showContinue=true", () => {
    const meta = buildGateMeta({ state: "expiring_soon", daysRemaining: 5, daysSinceExpiry: 0 });
    expect(meta.title).toContain("caducar pronto");
    expect(meta.showContinue).toBe(true);
    expect(meta.message).toContain("5 días");
  });

  it("expired: título correcto y showContinue=false", () => {
    const meta = buildGateMeta({ state: "expired", daysRemaining: 0, daysSinceExpiry: 10 });
    expect(meta.title).toContain("caducó");
    expect(meta.showContinue).toBe(false);
    expect(meta.message).toContain("10 días");
  });

  it("deactivated: título correcto y showContinue=false", () => {
    const meta = buildGateMeta({ state: "deactivated", daysRemaining: 0, daysSinceExpiry: 70 });
    expect(meta.title).toContain("dado de baja");
    expect(meta.showContinue).toBe(false);
    expect(meta.message).toContain("60 días");
  });

  it("retorna null cuando subscriptionGate es null", () => {
    expect(buildGateMeta(null)).toBeNull();
  });
});

// ── UI: formulario OTP ────────────────────────────────────────────────────
describe("AuthOtp — renderizado del formulario", () => {
  beforeEach(() => {
    setupApp();
    mocks.readPendingAuthSession.mockReturnValue(VALID_SESSION);
  });

  it("muestra el campo OTP", () => {
    render(<AuthOtp />);
    expect(screen.getByTestId("otp-field")).toBeInTheDocument();
  });

  it('muestra el botón "Reenviar código"', () => {
    render(<AuthOtp />);
    expect(screen.getByRole("button", { name: /reenviar/i })).toBeInTheDocument();
  });

  it('muestra el botón "Ingresar con otra cuenta"', () => {
    render(<AuthOtp />);
    expect(screen.getByRole("button", { name: /ingresar con otra cuenta/i })).toBeInTheDocument();
  });

  it("muestra el title cuando se provee", () => {
    render(<AuthOtp title="Verificación" />);
    expect(screen.getByText("Verificación")).toBeInTheDocument();
  });
});

// ── UI: modal de suscripción ──────────────────────────────────────────────
describe("AuthOtp — modal de suscripción", () => {
  beforeEach(() => {
    setupApp();
    mocks.readPendingAuthSession.mockReturnValue(VALID_SESSION);
  });

  it("no muestra el dialog cuando subscriptionGate es null", () => {
    mocks.verify.mockRejectedValue(new Error("never called"));
    render(<AuthOtp />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("muestra dialog con título de expiración próxima y botones Cerrar + Aceptar", async () => {
    // NOTA ARQUITECTURAL: setSubscriptionGate está DENTRO del bloque
    // if (authState && resBot && resFb) — por eso signIn y loginCustomToken deben
    // retornar valores truthy para que el gate se active.
    mocks.evaluateSubscription.mockReturnValue({
      state: "expiring_soon",
      locked: false,
      daysRemaining: 3,
      daysSinceExpiry: 0,
    });
    mocks.verify.mockResolvedValue({
      authState: { idbot: 1, sessionApp: "b1-abc", subscription: {} },
      tokenFbSession: "fbtoken",
      token: "tok",
      tokenType: "bearer",
      expiresIn: 3600,
    });
    // setupApp ya configura useSignIn → () => true, solo aseguramos loginCustomToken truthy
    mocks.loginCustomToken.mockResolvedValue("fb-session");

    render(<AuthOtp />);
    await act(async () => {}); // flush session state update from useEffect

    await act(async () => {
      fireEvent.click(screen.getByTestId("otp-complete-btn"));
    });

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeInTheDocument());

    expect(screen.getByText(/caducar pronto/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cerrar/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /aceptar/i })).toBeInTheDocument();
  });

  it("muestra dialog con título de caducado y solo botón Aceptar", async () => {
    mocks.evaluateSubscription.mockReturnValue({
      state: "expired",
      locked: true,
      daysRemaining: 0,
      daysSinceExpiry: 7,
    });
    mocks.verify.mockResolvedValue({
      authState: { idbot: 1, sessionApp: "b1-abc", subscription: {} },
      tokenFbSession: "fbtoken",
      token: "tok",
      tokenType: "bearer",
      expiresIn: 3600,
    });
    mocks.loginCustomToken.mockResolvedValue("fb-session");

    render(<AuthOtp />);
    await act(async () => {}); // flush session state update from useEffect

    await act(async () => {
      fireEvent.click(screen.getByTestId("otp-complete-btn"));
    });

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeInTheDocument());

    expect(screen.getByText(/caducó/i)).toBeInTheDocument();
    // expiring_soon es el único estado que muestra "Cerrar"
    expect(screen.queryByRole("button", { name: /cerrar/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /aceptar/i })).toBeInTheDocument();
  });

  it("muestra mensaje de error cuando verify lanza excepción", async () => {
    mocks.verify.mockRejectedValue(new Error("Código incorrecto"));

    render(<AuthOtp />);

    await act(async () => {
      fireEvent.click(screen.getByTestId("otp-complete-btn"));
    });

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Código incorrecto"));
  });
});

// ── UI: redirección cuando no hay sesión ──────────────────────────────────
describe("AuthOtp — redirección sin sesión pendiente", () => {
  it("navega a /auth/login cuando no hay sesión ni pendingSession", async () => {
    setupApp();
    mocks.readPendingAuthSession.mockReturnValue(null);
    const navigateMock = vi.fn();
    mocks.useNavigate.mockReturnValue(navigateMock);

    render(<AuthOtp />);

    await waitFor(() =>
      expect(navigateMock).toHaveBeenCalledWith("/auth/login", { replace: true }),
    );
  });
});
