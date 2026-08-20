# Plantilla Front Base

Plantilla React + Vite pensada para iniciar rapido un nuevo front con:

- Autenticacion original conectada a `api-auth`.
- Login y verificacion OTP reutilizables.
- Dashboard inicial con KPIs y flujo sugerido.
- Modulo general editable para la primera entidad del negocio.
- Layout responsivo con sidebar, topbar y sesion persistente.

## Inicio rapido

1. Instala dependencias.

```bash
npm install
```

2. Arranca el proyecto en desarrollo.

```bash
npm run dev
```

3. Abre la URL que muestre Vite.

## Flujo de autenticacion

- `/auth/login` usa el login original del proyecto.
- `/auth/verify` completa la verificacion OTP.
- `/panel` contiene la plantilla protegida para el usuario autenticado.

## Panel base

- `/panel/dashboard` para el tablero inicial.
- `/panel/modulo-general` para el modulo base reutilizable.

## Despliegue

1. Define tus variables de entorno si vas a conectar API real.
2. Ejecuta el build de produccion.

```bash
npm run build
```

3. Publica el contenido generado por Vite en tu hosting o contenedor.

## Personalizacion sugerida

- Ajusta branding, nombre comercial y variables en tu entorno.
- Reemplaza el dashboard por los KPIs de tu negocio.
- Sustituye el modulo general por la primera entidad real del producto.
- Mantén el login original si tu backend ya depende de `api-auth`.
