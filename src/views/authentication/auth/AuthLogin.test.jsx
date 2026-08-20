/**
 * PATRÓN: vista de autenticación con funciones puras internas + UI compleja
 * — isTokenValid y validaLogin están definidas DENTRO del componente (no exportadas)
 *   → se re-implementan inline para testear la lógica pura sin montar el componente
 * — para tests de UI: mockear todas las dependencias externas pesadas
 *   (react-auth-kit, AppContext, react-router-dom, servicios/api/login, CountryPhoneInput)
 * — el componente tiene guards de navegación en useEffect que dependen de App y localStorage
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

// ── re-implementación de funciones puras (sin montar el componente) ────────────
// Deben coincidir exactamente con la implementación en AuthLogin.jsx
function isTokenValid(epoch, expiresInSeconds = 3600) {
  const numericEpoch = Number(epoch);
  if (!epoch || isNaN(numericEpoch) || !isFinite(numericEpoch)) return false;
  const currentTime = Math.floor(Date.now() / 1000);
  return numericEpoch + expiresInSeconds > currentTime;
}

function validaLogin(username, password) {
  let flag = "";
  if (username.length < 10 || username.length > 13 || password.length < 4) {
    flag = "Usuario o contraseña incorrectos.";
  }
  return flag;
}

// ── mocks para tests de UI ────────────────────────────────────────────────────
const mocks = vi.hoisted(() => ({
  useApp: vi.fn(),
  useAuthUser: vi.fn(() => () => null),
  useNavigate: vi.fn(() => vi.fn()),
  useLocation: vi.fn(() => ({ pathname: "/auth/login" })),
  login: vi.fn(),
  readPendingAuthSession: vi.fn(() => null),
  savePendingAuthSession: vi.fn(),
}));

vi.mock("@/contexts/AppContext", () => ({ useApp: mocks.useApp }));
vi.mock("react-auth-kit", () => ({ useAuthUser: mocks.useAuthUser }));
vi.mock("react-router-dom", () => ({
  Link: ({ children, to }) => <a href={to}>{children}</a>,
  useNavigate: mocks.useNavigate,
  useLocation: mocks.useLocation,
}));
vi.mock("@/servicios/api/login", () => ({ login: mocks.login }));
vi.mock("./pendingAuthSession.js", () => ({
  readPendingAuthSession: mocks.readPendingAuthSession,
  savePendingAuthSession: mocks.savePendingAuthSession,
}));
vi.mock("@/components/forms/theme-elements/CountryPhoneInput.jsx", () => ({
  default: ({ phone, onPhoneChange }) => (
    <input data-testid="phone-input" value={phone} onChange={onPhoneChange} />
  ),
}));

import AuthLogin from "./AuthLogin";

const renderLogin = () => {
  mocks.useApp.mockReturnValue({ updApp: vi.fn(), App: null });
  return render(<AuthLogin />);
};

// ── isTokenValid (pure) ───────────────────────────────────────────────────────
describe("isTokenValid — lógica pura", () => {
  it("retorna false cuando epoch es null o undefined", () => {
    expect(isTokenValid(null)).toBe(false);
    expect(isTokenValid(undefined)).toBe(false);
    expect(isTokenValid("")).toBe(false);
  });

  it("retorna false cuando epoch no es numérico", () => {
    expect(isTokenValid("abc")).toBe(false);
    expect(isTokenValid(NaN)).toBe(false);
    expect(isTokenValid(Infinity)).toBe(false);
  });

  it("retorna false cuando el token ya expiró", () => {
    const expiredEpoch = Math.floor(Date.now() / 1000) - 7200; // hace 2 horas
    expect(isTokenValid(expiredEpoch)).toBe(false);
  });

  it("retorna true cuando el token aún es válido", () => {
    const freshEpoch = Math.floor(Date.now() / 1000); // ahora mismo
    expect(isTokenValid(freshEpoch)).toBe(true);
  });

  it("respeta el parámetro expiresInSeconds personalizado", () => {
    const epoch = Math.floor(Date.now() / 1000) - 100; // hace 100s
    expect(isTokenValid(epoch, 3600)).toBe(true); // expira en 3500s más
    expect(isTokenValid(epoch, 50)).toBe(false); // ya expiró (50-100 < 0)
  });
});

// ── validaLogin (pure) ────────────────────────────────────────────────────────
describe("validaLogin — lógica pura", () => {
  it("retorna string vacío cuando los datos son válidos", () => {
    expect(validaLogin("1234567890", "1234")).toBe(""); // 10 chars, 4 password
    expect(validaLogin("1234567890123", "pass")).toBe(""); // 13 chars
  });

  it("retorna mensaje de error cuando el usuario tiene menos de 10 dígitos", () => {
    expect(validaLogin("123456789", "1234")).toBe("Usuario o contraseña incorrectos.");
  });

  it("retorna mensaje de error cuando el usuario tiene más de 13 dígitos", () => {
    expect(validaLogin("12345678901234", "1234")).toBe("Usuario o contraseña incorrectos.");
  });

  it("retorna mensaje de error cuando la contraseña tiene menos de 4 caracteres", () => {
    expect(validaLogin("1234567890", "123")).toBe("Usuario o contraseña incorrectos.");
  });

  it("retorna error cuando usuario y contraseña son inválidos simultáneamente", () => {
    expect(validaLogin("123", "1")).toBe("Usuario o contraseña incorrectos.");
  });
});

// ── UI: renderizado básico ────────────────────────────────────────────────────
describe("AuthLogin — renderizado", () => {
  beforeEach(() => {
    mocks.useApp.mockReturnValue({ updApp: vi.fn(), App: null });
  });

  it("muestra el campo de teléfono", () => {
    renderLogin();
    expect(screen.getByTestId("phone-input")).toBeInTheDocument();
  });

  it("muestra el campo de contraseña", () => {
    renderLogin();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
  });

  it("muestra el botón Entrar", () => {
    renderLogin();
    expect(screen.getByRole("button", { name: /entrar/i })).toBeInTheDocument();
  });

  it("muestra el título cuando se provee prop title", () => {
    mocks.useApp.mockReturnValue({ updApp: vi.fn(), App: null });
    render(<AuthLogin title="Bienvenido" />);
    expect(screen.getByText("Bienvenido")).toBeInTheDocument();
  });
});

// ── UI: validación en submit ──────────────────────────────────────────────────
describe("AuthLogin — validación al enviar", () => {
  beforeEach(() => {
    mocks.useApp.mockReturnValue({ updApp: vi.fn(), App: null });
  });

  it("muestra mensaje de error cuando el teléfono es muy corto", async () => {
    renderLogin();
    fireEvent.change(screen.getByTestId("phone-input"), { target: { value: "123" } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { name: "password", value: "1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() =>
      expect(screen.getByText("Usuario o contraseña incorrectos.")).toBeInTheDocument(),
    );
    expect(mocks.login).not.toHaveBeenCalled();
  });

  it("llama a login con phone y password cuando los datos son válidos", async () => {
    mocks.login.mockResolvedValue({ authState: null });

    renderLogin();
    fireEvent.change(screen.getByTestId("phone-input"), { target: { value: "1234567890" } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { name: "password", value: "secreta" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => expect(mocks.login).toHaveBeenCalled());
    const [body] = mocks.login.mock.calls[0];
    expect(body.phone).toContain("1234567890");
    expect(body.password).toBe("secreta");
  });

  it("muestra mensaje de error de la API cuando login lanza excepción", async () => {
    mocks.login.mockRejectedValue(new Error("Credenciales inválidas"));

    renderLogin();
    fireEvent.change(screen.getByTestId("phone-input"), { target: { value: "1234567890" } });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { name: "password", value: "1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => expect(screen.getByText("Credenciales inválidas")).toBeInTheDocument());
  });
});
