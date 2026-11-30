```markdown
# PROMPT MAESTRO — SaaS ERP Multi-Tenant (Solución Integral)

---

## CONTEXTO DEL PROYECTO

Estoy creando un **SaaS independiente** a partir de la solución integral que actualmente se muestra en:  
https://s-i-beta.vercel.app/

Esa página describe un **sistema de gestión integral (ERP)** con los siguientes módulos funcionales:
- Gestión de Compras (órdenes, proveedores, recepción)
- Gestión de Ventas (punto de venta, facturación, clientes)
- Sistema de Subastas (productos, pujas)
- Gestión de Proyectos (planificación y seguimiento)
- Gestión de Empleados (expedientes, asistencias, evaluación)
- Gestión de Nómina (cálculo de salarios, prestaciones, deducciones)

El objetivo es **extraer la esencia funcional** de Solución Integral y ofrecerla como un **SaaS multi‑tenant**, alojado en **Vercel**, utilizando **Firestore** y/o **Supabase** según las necesidades de cada módulo (datos en tiempo real vs. datos relacionales, autenticación, almacenamiento, etc.).

---

## ROL Y TAREA

Actúa como un **arquitecto de software senior y desarrollador full‑stack**. Tu tarea es **diseñar y generar el código base** para este SaaS, siguiendo las instrucciones de arquitectura, seguridad, stack y **diseño visual** que se detallan abajo.

---

## STACK TECNOLÓGICO OBLIGATORIO

- **Frontend / Framework:** Next.js (App Router) con TypeScript.
- **Hosting:** Vercel (funciones serverless, API routes o server actions).
- **Bases de datos:**
  - **Firestore** para datos que requieran **tiempo real**, documentos anidados o escalado horizontal rápido (ej. subastas, notificaciones, activity feeds).
  - **Supabase** (PostgreSQL) para datos **relacionales**, transacciones ACID, autenticación y almacenamiento (ej. nómina, empleados, compras/ventas con integridad referencial).
- **Autenticación:** Supabase Auth (email/password + OAuth con Google) o Firebase Auth. Elige la que mejor se integre con la base de datos principal de cada módulo, pero **unifica la sesión** en el frontend.
- **Estilos:** Tailwind CSS + shadcn/ui (opcional pero recomendado).
- **Animaciones:** Framer Motion (obligatorio) con easing global `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Pagos (opcional):** Stripe (Checkout + Webhooks) para suscripciones.

---

## 🎨 INSTRUCCIÓN OBLIGATORIA DE DISEÑO VISUAL Y ANIMACIONES

**Sigue estrictamente el diseño, los patrones de interacción y las animaciones definidos por las DOS imágenes adjuntas (Imagen A y Imagen B) y por el video de referencia:**  
🔗 https://www.instagram.com/p/DgGs1BLiBZe/?img_index=2

Las imágenes adjuntas son la **fuente de verdad visual**. El video se usa como referencia complementaria de micro‑interacciones de la pantalla de autenticación.

---

### 📎 REFERENCIAS VISUALES ADJUNTAS (OBLIGATORIAS)

#### Imagen A — Pantalla de Login / Registro (auth)
Ruta destino: `/app/(auth)/login` y `/app/(auth)/register`.

Patrones a replicar **exactamente**:
- **Layout de 3 capas superpuestas:**
  1. Rail lateral izquierdo blanco con icono de marca (flecha doble), enlaces "Iniciar sesión" y "Registrarse" con iconos, e indicador activo tipo pill.
  2. Panel central destacado con **imagen de fondo degradada (violeta → azul profundo, motivo montañas al atardecer)** que sobresale verticalmente por encima y por debajo de los paneles laterales (overlap con `z-index` y `border-radius` grande ≈ 24px).
  3. Panel derecho blanco con el formulario.
- **Textos del panel central:** "Bienvenido de nuevo" (grande, blanco, semibold) + "Por favor, introduce tus credenciales." (pequeño, blanco 80% opacidad) + "Terms & Conditions" con icono de descarga.
- **Cabecera del formulario:** "No tienes una cuenta? **Registrarse**" (link acento).
- **Inputs:** fondo `#F3F4F6`, radio 12px, altura ≈ 48px, **icono integrado a la derecha** (sobre en Email, ojo en Password), label flotante arriba en gris `#6B7280`.
- **Checkbox "Remember"** con check animado + link "Forgot password?" alineado a la derecha.
- **Botón principal:** negro `#0D0D0D`, texto blanco, radio 12px, ancho completo, **hover con elevación sutil y transición `cubic-bezier(0.16, 1, 0.3, 1)` 200ms**.
- **Divider "Or sign in with"** + fila de 3 botones cuadrados OAuth (Google, Facebook, Apple), fondo blanco, borde `#E5E7EB`, radio 12px, sombra `shadow-sm`, hover con elevación.
- **Animación de cambio Iniciar sesión ↔ Registrarse:** el panel central hace **slide horizontal + fade** mientras los formularios se cruzan; los inputs entran con `fadeInUp` escalonado (`staggerChildren: 0.05`).
- **Validación en tiempo real:** borde verde `#10B981` + check si válido; borde rojo `#EF4444` + mensaje inline si inválido; shake sutil en submit fallido.

#### Imagen B — Dashboard principal (aplica a TODOS los módulos)
Ruta destino: `/app/(dashboard)/*` (compras, ventas, subastas, proyectos, empleados, nómina).

Patrones a replicar **exactamente**:
- **Sidebar izquierdo colapsado a iconos** (ancho ≈ 72px) con:
  - Logo de marca arriba.
  - Iconos de navegación (uno por módulo del ERP).
  - **Indicador activo tipo pill** (fondo oscuro `#111827`, icono blanco, radio completo).
  - Tooltip al hover con el nombre del módulo.
- **Topbar** con:
  - Título grande ("Good morning, {nombre}") + subtítulo gris con métricas resumidas.
  - Barra de búsqueda global (input con icono lupa, fondo `#F3F4F6`, radio 12px).
  - Icono de notificaciones con badge.
  - Selector de workspace/tenant.
  - Avatar de usuario.
  - **Botón CTA acento violeta `#6C5CE7`** ("Ask {brand}" o acción principal del módulo), con hover elevación.
- **Grid bento de tarjetas:**
  - Fondo tarjeta `#FFFFFF`, radio 16px, `shadow-sm` (`0 1px 2px rgba(0,0,0,0.05)`), padding 20–24px.
  - Gap 16–24px entre tarjetas.
  - **Widget de progreso circular (donut animado)** para KPIs principales: anillo de fondo gris claro, anillo de progreso con color acento, número grande al centro, leyenda debajo.
  - **Tarjetas KPI horizontales:** icono circular de color semántico + número grande (28–32px) + descripción gris pequeña. Colores semánticos: success `#10B981`, info `#3B82F6`, accent `#6C5CE7`, warning `#F59E0B`, danger `#EF4444`.
- **Tabla semanal / DataTable:**
  - Filtros tipo **chips** arriba (con punto de color + label), chip activo con fondo oscuro.
  - Columnas por día o por entidad, con **celdas tipo pill** de colores suaves (fondo del color al 15% de opacidad, texto del color al 100%).
  - **Hover en fila/celda** con realce de fondo y elevación `translateY(-1px)`.
  - Skeleton loader con shimmer al cargar.
- **Panel lateral derecho tipo "Inbox" / Activity Feed:**
  - Lista de tarjetas con avatar circular + título + subtítulo + **tag de estado** (pill con color semántico) + fecha.
  - Botón "See all" en el header.
  - Ideal para: notificaciones de subastas en tiempo real, actividad de proyectos, alertas de nómina, etc.
- **Animaciones del dashboard:**
  - `fadeInUp` escalonado de las tarjetas al montar (`staggerChildren: 0.06`).
  - Donut de progreso animado desde 0 al valor real (`duration: 1s`, easing global).
  - Skeleton loaders con shimmer mientras llegan los datos.
  - Transición entre rutas con `AnimatePresence` (`fade` + `y: 8px`).

---

### 🎨 TOKENS DE DISEÑO DERIVADOS (OBLIGATORIOS)

Deben quedar centralizados en `tailwind.config.ts` y en `lib/design-tokens.ts`.

- **Tipografía:** Poppins para textos altos y playfai display para texto general, fallback Inter. Pesos: 400, 500, 600, 700. Tamaños: 12 / 14 / 16 / 20 / 24 / 32 px.
- **Colores:**
  - `bg`: `#FAFAFA`
  - `card`: `#FFFFFF`
  - `titles`: `#6900FF`
  - `text`: `#111827`
  - `muted`: `#6B7280`
  - `border`: `#E5E7EB`
  - `primary`: `#0D0D0D`
  - `accent`: `#6C5CE7`
  - `success`: `#10B981`
  - `warning`: `#F59E0B`
  - `info`: `#3B82F6`
  - `danger`: `#EF4444`
  - `inputBg`: `#F3F4F6`
  - Gradiente del panel auth: `linear-gradient(180deg, #7C3AED 0%, #1E1B4B 100%)`
- **Radios:** `sm 8px`, `md 12px`, `lg 16px`, `xl 24px`, `full 9999px`.
- **Sombras:** `shadow-sm: 0 1px 2px rgba(0,0,0,0.05)`, `shadow-md: 0 4px 12px rgba(0,0,0,0.08)`.
- **Easing global:** `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Duraciones:** 200ms (micro-interacciones), 400ms (transiciones de vista), 1000ms (animaciones de progreso).
- **Espaciado base:** escala 4px (4, 8, 12, 16, 20, 24, 32, 48).

---

### 🧩 PRIMITIVAS UI COMPARTIDAS (OBLIGATORIAS ANTES DE CUALQUIER MÓDULO)

Antes de implementar lógica de negocio, genera estos componentes reutilizables en `/components/ui` y `/components/layout`:

- `Button` (variantes: primary, secondary, ghost, accent, danger; tamaños sm/md/lg).
- `Input` con icono integrado y estado de validación.
- `Card` (con variantes `default`, `kpi`, `progress`).
- `KpiCard` (icono circular + número + descripción).
- `ProgressDonut` (animado con Framer Motion).
- `StatusChip` (chips de filtro con punto de color).
- `PillCell` (celda tipo pill para tablas/agendas).
- `InboxItem` (tarjeta de actividad con avatar + tags).
- `DataTable` (con skeleton loader y hover de fila).
- `Skeleton` (shimmer).
- `EmptyState` (ilustración mínima + CTA).
- `Toast` (feedback de acciones).
- `AuthLayout` (replica Imagen A).
- `DashboardShell` (sidebar + topbar, replica Imagen B).
- `PageTransition` (wrapper con `AnimatePresence`).

Además, crea `lib/motion.ts` con las variantes de Framer Motion: `fadeInUp`, `staggerChildren`, `slideInPanel`, `donutProgress`, `pageTransition`.

---

## INSTRUCCIONES DE ARQUITECTURA Y DISEÑO

### 1. Modelo multi‑tenant
- El SaaS debe ser **multi‑tenant** desde el primer día. Cada cliente (tenant) tendrá su propio **workspace** aislado.
- **Regla de oro:** todas las tablas/colecciones de datos deben incluir una columna/campo `tenant_id` (o `workspace_id`) que referencie al tenant propietario.
- **Aislamiento de datos:**
  - En **Supabase:** habilita **Row Level Security (RLS)** en todas las tablas. Las políticas deben permitir a los usuarios ver/modificar solo filas donde `tenant_id` coincida con el tenant del usuario autenticado.
  - En **Firestore:** utiliza **reglas de seguridad** basadas en el `tenant_id` almacenado en el token de autenticación personalizado o en un documento de membresía.

### 2. Autenticación y gestión de tenants
- Al registrar un usuario, se debe **crear automáticamente un tenant** (workspace) y asociarlo como propietario.
- Permite **invitar a otros usuarios** al mismo tenant con roles (Owner, Admin, Member).
- La sesión debe incluir el `tenant_id` activo para que el frontend y el backend sepan qué datos consultar.

### 3. Esquema de base de datos (propuesta inicial)
Diseña un esquema que cubra los módulos de Solución Integral, decidiendo para cada entidad si conviene Firestore o Supabase:

| Módulo / Entidad | Base de datos sugerida | Razón |
|------------------|------------------------|-------|
| `tenants` | Supabase (Postgres) | Datos relacionales, integridad referencial |
| `users` (perfiles) | Supabase Auth + tabla `profiles` | Autenticación y datos de usuario |
| `memberships` (tenant‑user‑role) | Supabase | Relación muchos‑a‑muchos con roles |
| `compras` / `ordenes_compra` | Supabase | Transacciones ACID, integridad con proveedores |
| `ventas` / `facturas` | Supabase | Igual que compras |
| `subastas` / `pujas` | **Firestore** | Datos en tiempo real, pujas concurrentes |
| `proyectos` / `tareas` | Firestore o Supabase (según complejidad relacional) | Firestore para flexibilidad; Supabase si hay muchas relaciones |
| `empleados` | Supabase | Datos estructurados, relaciones con nómina |
| `nomina` | Supabase | Cálculos transaccionales, integridad con empleados |

*Puedes ajustar esta tabla si encuentras una mejor distribución.*

### 4. Estructura del proyecto (Next.js)
Genera una estructura de carpetas **modular y feature‑based**, por ejemplo:

/app
  /(auth)
    /login
    /register
  /(dashboard)
    /compras
    /ventas
    /subastas
    /proyectos
    /empleados
    /nomina
  /api
    /tenants
    /compras
    /subastas
    ...
/lib
  /supabase
  /firebase
  /stripe
/components
  /ui
  /layout
  /compras
  ...

### 5. Seguridad
- **Nunca** expongas claves de servicio en el cliente.
- Usa **variables de entorno** en Vercel para todas las credenciales.
- Implementa **validación de esquemas** (Zod) en las API routes.
- Asegura que las reglas de Firestore y las políticas RLS de Supabase estén correctamente configuradas y probadas.

### 6. Plan de construcción por fases
Antes de escribir código, genera un **plan de proyecto en fases** (ej. Fase 0: scaffold + auth + tenants + sistema de diseño; Fase 1: módulo de compras; Fase 2: ventas; etc.). Luego, procede a implementar cada fase.

---

## FORMATO DE SALIDA ESPERADO

1. **Plan de proyecto** (fases y hitos).
2. **Diagrama de arquitectura** (texto o mermaid).
3. **Esquema de base de datos** (tablas de Supabase y colecciones de Firestore, con campos y relaciones).
4. **Sistema de diseño y animaciones** (tokens de color, tipografía, curvas de animación y componentes base extraídos de la Imagen A, Imagen B y el video de referencia).
5. **Código generado** en bloques separados (por archivo), con explicaciones breves. Orden obligatorio:
   - a) `tailwind.config.ts` + `lib/design-tokens.ts` + `lib/motion.ts`.
   - b) Primitivas UI (`/components/ui/*`).
   - c) `AuthLayout` + páginas `/login` y `/register` (Imagen A).
   - d) `DashboardShell` (sidebar + topbar, Imagen B).
   - e) Página dashboard de ejemplo con KpiCards, ProgressDonut, DataTable e Inbox (Imagen B).
   - f) Un módulo funcional completo (empezar por Compras) usando las primitivas.
6. **Instrucciones de despliegue** en Vercel (variables de entorno, configuración de Supabase/Firestore, RLS y reglas de seguridad).

Comienza por el **plan de proyecto** y el **esquema de base de datos**. Luego, en iteraciones posteriores, profundizaremos en el código de cada módulo.

**Recordatorio final:** toda decisión visual (color, radio, sombra, animación) debe poder trazarse a la Imagen A, la Imagen B, los tokens definidos arriba, o el video de referencia. Si algo no está cubierto, elige la opción más coherente con el estilo minimalista y geométrico mostrado, y documéntalo.
```