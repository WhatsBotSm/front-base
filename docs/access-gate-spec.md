# Mini-spec: AccessGate, sesión por idbot, perfiles y multi-bot

Estado: borrador  — define los puntos que la estrategia de 5 fases.

## 1. Contrato `App.activeIdbot` / `App.availableBots`

- `activeIdbot` (number): hoy es un alias de `App.idbot` (= `configbot.idbot`). Toda la lógica nueva (sesión, permisos, gate) debe leer `activeIdbot`, nunca `App.idbot` directo, aunque hoy sean el mismo valor.
- `availableBots` (array): hoy se deriva, no se persiste aparte:
  ```js
  availableBots = [{
    idbot: App.idbot,
    namebot: App.configbot?.namebot,
    perfil_access_id: App.perfil_access_id,
  }]
  ```
  Un solo elemento. Se calcula en `normalizeAppState` o en un selector (`useActiveBot()`), no se guarda duplicado en localStorage.
- Cuando el backend soporte multi-bot, `configbot`/`authState` traerá `bots: [...]` (ver punto 6) y `normalizeAppState` mapea eso a `availableBots`. `activeIdbot` se persiste en `localStorage` (`whtsbt.activeIdbot`) y por default = primer bot o el último seleccionado.
- "Cambiar de cuenta" = `updApp` con nuevo `activeIdbot` + refrescar `configbot` para ese idbot (requiere endpoint del punto 6).

## 2. Precedencia `perfil_access_id` vs `perfil_acess_id`

> **Actualizado (implementado y verificado contra `api-auth-service`, rama `dev-crivas` con `develop` mergeado, commit `d19eadc` "Actualizar contrato login y verify para panel WHA-376"):**
> - `/auth/login` → `resultado.perfil_access_id = user.perfil_access_id ?? null` **ya viene en el top-level de `resultado`** (`src/servicios/auth.service.js`, `createLoginAction`, línea `perfil_access_id: user.perfil_access_id ?? null` dentro del `return`).
> - `/auth/verify` → `resultado` es `{ configbot, token, tokenFbSession, timeToken }`. **No incluye `perfil_access_id`** ni en el top-level ni en `configbot` (`createVerifyOtpAction`).
> - El access `token` (JWT) que regresa `/auth/verify` ahora se construye con `buildAccessToken({ configbot, seedbot })` → payload `{ config: configbot, ... }`. **Ya no incluye `perfil_access_id`** (antes sí estaba en el payload del access token; ese contrato cambió con WHA-376). Solo el *refresh* token interno (`buildRefreshToken`, nunca expuesto al frontend) sigue llevando `perfil_access_id`.
>
> Conclusión: la única fuente confiable hoy es `/auth/login`. `/auth/verify` no trae el dato (ni en `resultado` ni en su JWT), por lo que el frontend debe propagar el valor obtenido en login hacia el estado post-verify. Antes de esta corrección, `App.perfil_access_id` era siempre `undefined`, por lo que el gating por perfil en `SidebarItems` y los `PanelViews*` (`isReady = Boolean(perfil_access_id && ...)`) nunca se activaba.

- Nombre canónico en `App` (frontend): **`perfil_access_id`** (ortografía correcta).
- **Fuente principal — `src/servicios/api/login.js`**: `getPerfilAccessId(resultado)` extrae `resultado.perfil_access_id ?? resultado.configbot?.perfil_access_id ?? resultado.configbot?.perfil_acess_id`. Tanto `login()` como `verify()` devuelven `perfil_access_id` en su objeto de retorno — para `login()` el valor viene poblado (ver arriba); para `verify()` da `undefined` hoy (el backend no lo manda), por eso el paso siguiente es necesario.
- **`src/views/authentication/auth/AuthOtp.jsx`**: propaga el valor de login hacia la sesión post-verify —
  - `loginAdminChat()` guarda `resLogin.perfil_access_id` en `nextSession.perfil_access_id`.
  - `handleComplete()` (tras `verify()`) llama `updApp({..., perfil_access_id: config.perfil_access_id ?? session.perfil_access_id})`. Como `config.perfil_access_id` (de `verify`) es `undefined`, en la práctica **siempre gana `session.perfil_access_id`** (el de `login`) — esto es el comportamiento esperado y correcto dado el contrato actual.
- **`normalizeAppState` (`src/contexts/app/appState.js`)** — orden de precedencia:
  ```js
  perfil_access_id:
    restApp.perfil_access_id ??           // viene de login (vía AuthOtp.jsx), fuente principal
    configbot?.perfil_access_id ??        // fallback: configbot futuro
    configbot?.perfil_acess_id ??         // fallback: typo histórico en configbot
    getPerfilAccessIdFromToken(restApp.token) // último recurso: decodifica el JWT (hoy no trae el campo, queda undefined)
  ```
  `jwt-decode` queda como dependencia explícita en `package.json` (antes transitiva de `react-auth-kit`) solo para este último-recurso, que con el contrato actual del access token ya no resuelve nada pero no rompe nada si el token cambia otra vez.
- Las colecciones/CRUD de Firestore (`cat_userbot`, `perfil_access`, formularios de perfiles) **no cambian** — siguen usando `perfil_acess_id` tal cual está en sus documentos. El mapeo ocurre únicamente en la frontera `normalizeAppState`.
- Tests: `src/contexts/app/appState.test.js` cubre los 4 orígenes posibles (login/verify, configbot.perfil_access_id, configbot.perfil_acess_id, JWT) y los casos sin dato / token inválido. `src/views/authentication/auth/AuthOtp.test.jsx` (17 tests) sigue pasando sin cambios de expectativas.
- **Riesgo a vigilar**: si el backend cambia de nuevo y `/auth/verify` empieza a mandar `perfil_access_id` propio (distinto al de login, p.ej. tras un cambio de perfil sin re-login completo), `config.perfil_access_id ?? session.perfil_access_id` ya lo prioriza correctamente sin tocar el frontend — el `??` está puesto a propósito en ese orden.

## 3. Comportamiento de `AccessGate` al bloquear

| Causa | Acción | Mensaje | Log |
|---|---|---|---|
| Sesión expirada sin refresh válido | `closeSession()` (limpia estado) + `navigate("/auth/login", { replace: true })` | Ninguno extra (el `SessionInactivityDialog` ya avisó antes; si se llega aquí sin diálogo fue en otra pestaña) | — |
| Suscripción bloqueada (`evaluateSubscription`) | `navigate(PATH_BOT.configura.path.nav, { replace: true, state: { tab: "Suscripcion" } })` — sin cambios vs. hoy | El propio flujo de Suscripción ya lo explica | — |
| Módulo deshabilitado para el perfil (`is_active !== true`) | `navigate("/panel", { replace: true, state: { reason: "module_disabled", moduleId } })` | Snackbar (notistack) "No tienes acceso a esta sección" | `logEventSafe("access_gate_block", { reason, moduleId, idbot: activeIdbot, perfil_access_id, path })` |

El log usa el mismo `logEventSafe` de `analytics.js` que ya usa `apiClient`.

## 4. Qué cuenta como "discrepancia" en shadow mode

- **Fase 3 (permisos por vista):** para `(activeIdbot, perfil_access_id)` fijos, comparar el conjunto de `moduleId` con `is_active === true` que arroja la lógica vieja de cada vista vs. `usePerfilPermissions`. Discrepancia = los conjuntos no son iguales (orden irrelevante). Log: `logEventSafe("perfil_permissions_shadow_mismatch", { view, idbot, perfil_access_id, old, new })`.
- **Fase 5 (gate por módulo):** discrepancia = el gate "hubiera bloqueado" una ruta a la que el usuario sí pudo entrar normalmente (falso bloqueo). Log: `logEventSafe("access_gate_shadow_block", { path, moduleId, idbot })`. Tolerancia: **cero** — cualquier ocurrencia en prod pausa el avance del flag hasta investigar.

## 5. Criterio de limpieza de transición

- **Dual-read de `perfil_access_id`/`perfil_acess_id`**: se quita el fallback cuando `grep -r "perfil_acess_id" src` ya no tenga lecturas fuera de los formularios CRUD de perfiles (dominio distinto, no se tocan). Esperado: al cerrar fase 3 completa.
- **Lógica duplicada en vistas (fase 3)**: se borra vista por vista, individualmente, en cuanto esa vista lleve 7 días hábiles en prod sin discrepancias — no se espera a que todas terminen.
- **Flags `VITE_FEATURE_SESSION_GUARD` / `VITE_FEATURE_MODULE_GATE`**: se eliminan del código (quedan "on" permanente) tras 1 ciclo de release completo sin incidentes asociados; se documenta en el changelog.

## 6. Contrato backend esperado para 1b (multi-bot real)

- `/auth/verify` (u otro endpoint) debe incluir `resultado.bots: [{ idbot, namebot, perfil_access_id, is_active }]` (mínimo 1, el actual).
- Necesario un endpoint para "cambiar de bot activo" sin re-login, p.ej. `POST /auth/switch-bot { idbot }` con el token vigente, que regrese nuevo `configbot` y (clave) un `tokenFbSession` válido para ese idbot — depende de cómo estén las reglas de seguridad de Firestore (si el custom token actual ya cubre todos los bots del usuario o solo el activo).
- **Hasta confirmar esto, 1b es un spike de investigación con backend, no una tarea estimable.**

---

## Checklist de aceptación por fase

- **Fase 1** (cimientos sesión): `lastActivityAt`/`markSessionActivity`/`clearSessionState` namespaced por `activeIdbot` con fallback a key global; tests de `sessionLifecycle.test.js` cubren namespacing. Sin cambios visibles.
- **Fase 2** (diálogo inactividad): `useSessionInactivity` activo detrás de `VITE_FEATURE_SESSION_GUARD`; cero logouts indebidos en staging por 1-2 semanas antes de prod.
- **Fase 3** (permisos centralizados): `usePerfilPermissions` implementado con fallback de punto 2; cada vista migrada en shadow mode 7 días sin `perfil_permissions_shadow_mismatch` antes de borrar su código viejo.
- **Fase 4** (`AccessGate` espejo): reemplaza `SubscriptionGate` en `Router.jsx` con flags apagados; tests existentes de `SubscriptionGate.test.jsx` pasan sin modificación de expectativas.
- **Fase 5** (gate por módulo + multi-bot): `VITE_FEATURE_MODULE_GATE` en shadow sin `access_gate_shadow_block` antes de activar; comportamiento de bloqueo según tabla del punto 3; `activeIdbot`/`availableBots` integrados desde fase 1, selector de cuenta solo si `availableBots.length > 1` (pendiente de 1b).
