/**
 * PATRÓN: utils con lógica de negocio y tiempo
 * — pasar `now` explícitamente para que los tests sean deterministas.
 * — documentar cada estado posible con un describe propio.
 */
import { describe, expect, it } from "vitest";
import {
  SUBSCRIPTION_DEACTIVATION_DAYS,
  SUBSCRIPTION_WARNING_DAYS,
  createSubscriptionMock,
  evaluateSubscription,
  formatSubscriptionDate,
} from "./subscriptionStatus";

const DAY_MS = 24 * 60 * 60 * 1000;
const NOW = new Date("2024-06-01T12:00:00Z").getTime();

const makeSubscription = (daysFromNow, overrides = {}) => ({
  expiresAt: new Date(NOW + daysFromNow * DAY_MS).toISOString(),
  ...overrides,
});

describe("constantes", () => {
  it("SUBSCRIPTION_WARNING_DAYS es 5", () => {
    expect(SUBSCRIPTION_WARNING_DAYS).toBe(5);
  });

  it("SUBSCRIPTION_DEACTIVATION_DAYS es 60", () => {
    expect(SUBSCRIPTION_DEACTIVATION_DAYS).toBe(60);
  });
});

describe("evaluateSubscription — estado active", () => {
  it("retorna state active cuando quedan más de 5 días", () => {
    const sub = makeSubscription(15);
    const result = evaluateSubscription(sub, NOW);
    expect(result.state).toBe("active");
    expect(result.locked).toBe(false);
    expect(result.requiresPayment).toBe(false);
    expect(result.daysRemaining).toBe(15);
  });
});

describe("evaluateSubscription — estado expiring_soon", () => {
  it("retorna expiring_soon cuando quedan exactamente 5 días", () => {
    const result = evaluateSubscription(makeSubscription(5), NOW);
    expect(result.state).toBe("expiring_soon");
    expect(result.locked).toBe(false);
    expect(result.shouldNotify).toBe(true);
  });

  it("retorna expiring_soon cuando queda 1 día", () => {
    const result = evaluateSubscription(makeSubscription(1), NOW);
    expect(result.state).toBe("expiring_soon");
  });
});

describe("evaluateSubscription — estado expired", () => {
  it("retorna expired cuando venció hace menos de 60 días", () => {
    const result = evaluateSubscription(makeSubscription(-10), NOW);
    expect(result.state).toBe("expired");
    expect(result.locked).toBe(true);
    expect(result.requiresPayment).toBe(true);
  });
});

describe("evaluateSubscription — estado deactivated", () => {
  it("retorna deactivated cuando venció hace más de 60 días", () => {
    const result = evaluateSubscription(makeSubscription(-61), NOW);
    expect(result.state).toBe("deactivated");
    expect(result.locked).toBe(true);
  });
});

describe("evaluateSubscription — sin suscripción", () => {
  it("retorna unknown si no hay expiresAt", () => {
    const result = evaluateSubscription({}, NOW);
    expect(result.state).toBe("unknown");
    expect(result.locked).toBe(false);
  });

  it("retorna unknown si subscription es null", () => {
    const result = evaluateSubscription(null, NOW);
    expect(result.state).toBe("unknown");
  });

  it("retorna unknown si expiresAt no es fecha válida", () => {
    const result = evaluateSubscription({ expiresAt: "no-es-fecha" }, NOW);
    expect(result.state).toBe("unknown");
  });
});

describe("evaluateSubscription — warningDays y deactivationDays personalizados", () => {
  it("respeta warningDays custom desde la suscripción", () => {
    const sub = makeSubscription(8, { warningDays: 10 });
    const result = evaluateSubscription(sub, NOW);
    expect(result.state).toBe("expiring_soon");
  });
});

describe("formatSubscriptionDate", () => {
  it("formatea fecha ISO a formato local mexicano", () => {
    const result = formatSubscriptionDate("2024-12-31T00:00:00Z");
    expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
  });

  it("retorna N/A para valor falsy", () => {
    expect(formatSubscriptionDate(null)).toBe("N/A");
    expect(formatSubscriptionDate("")).toBe("N/A");
    expect(formatSubscriptionDate(undefined)).toBe("N/A");
  });

  it("retorna N/A para fecha inválida", () => {
    expect(formatSubscriptionDate("no-es-fecha")).toBe("N/A");
  });
});

describe("createSubscriptionMock", () => {
  it("genera un mock con la estructura esperada", () => {
    const mock = createSubscriptionMock({ idbot: "1", botName: "TestBot", scenario: "active" });
    expect(mock).toHaveProperty("expiresAt");
    expect(mock).toHaveProperty("activatedAt");
    expect(mock.botName).toBe("TestBot");
    expect(mock.currency).toBe("MXN");
  });

  it("genera escenario active con fecha futura", () => {
    const mock = createSubscriptionMock({ scenario: "active" });
    expect(new Date(mock.expiresAt).getTime()).toBeGreaterThan(Date.now());
  });

  it("genera escenario expired con fecha pasada", () => {
    const mock = createSubscriptionMock({ scenario: "expired" });
    expect(new Date(mock.expiresAt).getTime()).toBeLessThan(Date.now());
  });
});
