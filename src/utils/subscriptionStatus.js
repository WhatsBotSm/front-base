const DAY_MS = 24 * 60 * 60 * 1000;

export const SUBSCRIPTION_WARNING_DAYS = 5;
export const SUBSCRIPTION_DEACTIVATION_DAYS = 60;

const SCENARIOS = {
  active: { key: "active", daysUntilExpiry: 15 },
  expiring_soon: { key: "expiring_soon", daysUntilExpiry: 4 },
  expired: { key: "expired", daysUntilExpiry: -2 },
  deactivated: { key: "deactivated", daysUntilExpiry: -61 },
};

const toISODate = (timestamp) => new Date(timestamp).toISOString();

const getScenario = (seed, fallback = "expiring_soon") => {
  if (fallback && SCENARIOS[fallback]) {
    return SCENARIOS[fallback];
  }

  const numericSeed = Math.abs(Number(seed || 0));
  const keys = Object.keys(SCENARIOS);
  return SCENARIOS[keys[numericSeed % keys.length]];
};

const DEFAULT_MODULES = [
  "metricas",
  "cuenta",
  "agenda",
  "productos",
  "paquetes",
  "pedidos",
  "descuento",
  "proveedores",
  "suscripcion",
  "notificacion",
  "colabs",
  "admin",
];

const toModuleList = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value.flatMap((item) => toModuleList(item));
  }

  if (value instanceof Map) {
    return toModuleList(Array.from(value.values()));
  }

  if (typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) => {
      if (typeof item === "boolean") return item ? [key] : [];
      if (item && typeof item === "object") {
        if ("id" in item && ("is_active" in item || "active" in item || "enabled" in item)) {
          return item.is_active === false || item.active === false || item.enabled === false
            ? []
            : [item.id];
        }
        return toModuleList(item);
      }
      return item ? [key, item] : [key];
    });
  }

  if (typeof value === "string" || typeof value === "number") {
    return [value];
  }

  return [];
};

const normalizeText = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

export const normalizePlanId = (value) => {
  const normalized = normalizeText(value);
  return normalized || null;
};

export const getSubscriptionPlanId = (subscription) =>
  normalizePlanId(
    subscription?.plan_id ??
      subscription?.planId ??
      subscription?.plan?.id ??
      subscription?.plan?.plan_id ??
      subscription?.plan?.planId ??
      subscription?.planData?.id ??
      subscription?.planData?.plan_id,
  );

export const getSubscriptionPlanName = (subscription) =>
  subscription?.planName ||
  subscription?.plan?.name ||
  subscription?.plan?.title ||
  subscription?.planData?.name ||
  subscription?.planData?.title ||
  subscription?.plan_id ||
  subscription?.planId ||
  "Sin plan";

export const getSubscriptionAllowedModules = (subscription) => {
  const modules = [
    subscription?.allowedModules,
    subscription?.allowed_modules,
    subscription?.allowed_module_ids,
    subscription?.moduleIds,
    subscription?.module_ids,
    subscription?.modules,
    subscription?.modulos,
    subscription?.planModules,
    subscription?.plan_modules,
    subscription?.plan?.allowedModules,
    subscription?.plan?.allowed_modules,
    subscription?.plan?.moduleIds,
    subscription?.plan?.module_ids,
    subscription?.plan?.modules,
    subscription?.plan?.modulos,
    subscription?.planData?.allowedModules,
    subscription?.planData?.module_ids,
    subscription?.planData?.modules,
    subscription?.access?.modules,
  ].flatMap((value) => toModuleList(value));

  return [...new Set(modules.map((moduleId) => normalizeText(moduleId)).filter(Boolean))];
};

export const isModuleAllowedBySubscription = (subscription, moduleId) => {
  const normalizedModuleId = normalizeText(moduleId);
  if (!normalizedModuleId) return null;

  const allowedModules = getSubscriptionAllowedModules(subscription);
  if (!allowedModules.length) return null;

  if (allowedModules.includes("*")) return true;

  return allowedModules.includes(normalizedModuleId);
};

export const createSubscriptionMock = ({ idbot, botName, phone, scenario: scenarioKey } = {}) => {
  const scenario = getScenario(idbot, scenarioKey);
  const now = Date.now();

  return {
    id: `sub-${idbot || "demo"}`,
    botId: Number(idbot || 0) || null,
    botName: botName || "WhatsBotSm",
    phone: phone || null,
    plan_id: "adminbot_pro",
    planName: "AdminBot Pro",
    allowedModules: DEFAULT_MODULES,
    currency: "MXN",
    amount: 299,
    warningDays: SUBSCRIPTION_WARNING_DAYS,
    deactivationDays: SUBSCRIPTION_DEACTIVATION_DAYS,
    activatedAt: toISODate(now - 15 * DAY_MS),
    expiresAt: toISODate(now + scenario.daysUntilExpiry * DAY_MS),
    paymentUrl: "/suscripcion/pagos",
    supportMessage: "Contacta al equipo para reactivar el bot",
    scenario: scenario.key,
  };
};

export const evaluateSubscription = (subscription, now = Date.now()) => {
  if (!subscription?.expiresAt) {
    return {
      state: "unknown",
      locked: false,
      requiresPayment: false,
      shouldNotify: false,
      daysRemaining: null,
      daysSinceExpiry: null,
      warningDays: SUBSCRIPTION_WARNING_DAYS,
      deactivationDays: SUBSCRIPTION_DEACTIVATION_DAYS,
    };
  }

  const expirationTime = new Date(subscription.expiresAt).getTime();
  if (Number.isNaN(expirationTime)) {
    return {
      state: "unknown",
      locked: false,
      requiresPayment: false,
      shouldNotify: false,
      daysRemaining: null,
      daysSinceExpiry: null,
      warningDays: Number(subscription.warningDays || SUBSCRIPTION_WARNING_DAYS),
      deactivationDays: Number(subscription.deactivationDays || SUBSCRIPTION_DEACTIVATION_DAYS),
    };
  }

  const warningDays = Number(subscription.warningDays || SUBSCRIPTION_WARNING_DAYS);
  const deactivationDays = Number(subscription.deactivationDays || SUBSCRIPTION_DEACTIVATION_DAYS);
  const daysRemaining = Math.ceil((expirationTime - now) / DAY_MS);
  const daysSinceExpiry = Math.max(0, Math.ceil((now - expirationTime) / DAY_MS));

  let state = "active";
  if (daysRemaining <= 0 && daysSinceExpiry >= deactivationDays) {
    state = "deactivated";
  } else if (daysRemaining <= 0) {
    state = "expired";
  } else if (daysRemaining <= warningDays) {
    state = "expiring_soon";
  }

  const locked = state === "expired" || state === "deactivated";

  return {
    state,
    locked,
    requiresPayment: state !== "active",
    shouldNotify: state !== "active",
    daysRemaining,
    daysSinceExpiry,
    warningDays,
    deactivationDays,
  };
};

export const formatSubscriptionDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";

  return date.toLocaleDateString("es-MX", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
};
