
# 📘 Proyecto SIGA: Generador de Publicidad y Publicador en Redes Sociales

## 1. Resumen del Proyecto

**SIGA** es una aplicación SaaS que permite a usuarios subir una imagen base, aplicar una plantilla publicitaria predefinida para generar una imagen final (1080×1350 px, formato ideal para redes), y publicarla directamente en **WhatsApp**, **Facebook** e **Instagram** utilizando las APIs oficiales de Meta. Incluye autenticación con Supabase, almacenamiento de activos en Supabase Storage, generación dinámica de imágenes con `ImageResponse` de Next.js (o Sharp en el servidor), y un sistema de suscripciones con Stripe.

**Stack Tecnológico:**
- **Framework:** Next.js 16.4.6 (App Router) + React 19 + TypeScript
- **Estilos:** Tailwind CSS 4.3.3 + `@tailwindcss/turbopack`
- **Iconos:** Lucide React 1.86.0
- **Animaciones:** Motion 14.14.0
- **Backend / Auth / Storage:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`)
- **Notificaciones (opcional):** Firebase 13.4.0 + `firebase-admin` 14.5.1
- **Pagos:** Stripe 23.2.0
- **Validación:** Zod 4.6.7
- **Generación de imágenes:** `next/og` (`ImageResponse`) con renderizador `sharp` o `resvg`
- **Utilidades:** `server-only`

## 2. Requisitos Previos (Cuentas y Tokens)

Antes de codificar, el usuario debe obtener las credenciales de las plataformas externas:

### 2.1. Meta (Facebook, Instagram, WhatsApp)
- **Meta for Developers:** Crear una app en [developers.facebook.com](https://developers.facebook.com/).
- **WhatsApp Business Cloud API:**
  - Crear una cuenta de WhatsApp Business (WABA).
  - Generar un **Access Token** (permanente o de sistema) en *WhatsApp → API Setup*.
  - Obtener el **Phone Number ID**.
  - (Opcional) Registrar un número de teléfono de destino para pruebas.
- **Facebook Page:**
  - Tener una página de Facebook.
  - Obtener el **Page ID**.
  - Generar un **Page Access Token** con permisos: `pages_manage_posts`, `pages_read_engagement`.
- **Instagram Professional Account:**
  - Vincular una cuenta de Instagram profesional a la página de Facebook.
  - Obtener el **Instagram Business Account ID**.
  - Permisos requeridos: `instagram_business_basic`, `instagram_business_content_publish`, `pages_read_engagement`.

### 2.2. Supabase
- Crear un proyecto en [supabase.com](https://supabase.com/).
- Obtener `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (y `SUPABASE_SERVICE_ROLE_KEY` para operaciones del servidor).

### 2.3. Stripe
- Crear una cuenta en [stripe.com](https://stripe.com/).
- Obtener `STRIPE_SECRET_KEY` y configurar un **Webhook** para eventos de suscripción.

### 2.4. Firebase (Opcional)
- Si se usará para notificaciones push o autenticación social, crear un proyecto en [console.firebase.google.com](https://console.firebase.google.com/) y descargar las credenciales de administrador.

## 3. Configuración Inicial del Proyecto

```bash
# 1. Crear el proyecto con Next.js 16 (App Router, TypeScript, Tailwind)
npx create-next-app@latest siga --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

# 2. Instalar dependencias adicionales (ya listadas en package.json)
npm install @supabase/ssr @supabase/supabase-js firebase firebase-admin lucide-react motion server-only stripe zod

# 3. Dependencias de desarrollo para Tailwind 4 y tipos
npm install -D @tailwindcss/turbopack tailwindcss @types/node @types/react @types/react-dom
```

**Nota:** El `package.json` ya incluye las versiones exactas. Asegurarse de que `next.config.ts` incluya `serverExternalPackages: ["sharp"]` si se usa el renderizador `sharp` para `ImageResponse`.

## 4. Variables de Entorno (`.env.local`)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Meta (WhatsApp / Facebook / Instagram)
WHATSAPP_PHONE_NUMBER_ID=...
WHATSAPP_ACCESS_TOKEN=...
FACEBOOK_PAGE_ID=...
FACEBOOK_PAGE_ACCESS_TOKEN=...
INSTAGRAM_BUSINESS_ACCOUNT_ID=...
META_APP_SECRET=...

# Stripe
STRIPE_SECRET_KEY=...
STRIPE_WEBHOOK_SECRET=...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=...

# Firebase (opcional)
FIREBASE_SERVICE_ACCOUNT_JSON=... # JSON en una sola línea

# URL pública de la app (para callbacks y URLs de imágenes)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 5. Estructura de Carpetas (App Router)

```
siga/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                # Panel principal
│   │   │   ├── create/page.tsx         # Subir imagen + seleccionar plantilla
│   │   │   ├── preview/page.tsx        # Vista previa y publicación
│   │   │   └── settings/page.tsx       # Conexión de cuentas y suscripción
│   │   ├── api/
│   │   │   ├── generate-image/route.ts # Generación de imagen (ImageResponse)
│   │   │   ├── publish/
│   │   │   │   ├── whatsapp/route.ts
│   │   │   │   ├── facebook/route.ts
│   │   │   │   └── instagram/route.ts
│   │   │   ├── stripe/
│   │   │   │   ├── checkout/route.ts
│   │   │   │   └── webhook/route.ts
│   │   │   └── upload/route.ts         # Subida a Supabase Storage
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                         # Componentes reutilizables (botones, cards, etc.)
│   │   ├── ImageUploader.tsx
│   │   ├── TemplateSelector.tsx
│   │   ├── ImagePreview.tsx
│   │   └── SocialPublisher.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts               # Cliente para componentes
│   │   │   ├── server.ts               # Cliente para Server Components/Route Handlers
│   │   │   └── middleware.ts           # Refresco de sesión
│   │   ├── meta/
│   │   │   ├── whatsapp.ts             # Lógica de envío por WhatsApp
│   │   │   ├── facebook.ts             # Lógica de publicación en Facebook
│   │   │   └── instagram.ts            # Lógica de publicación en Instagram
│   │   ├── image/
│   │   │   └── templates.ts            # Definición de plantillas (JSX/CSS)
│   │   └── stripe/
│   │       └── client.ts
│   ├── types/
│   │   └── index.ts                    # Tipos de plantillas, publicaciones, etc.
│   └── middleware.ts                   # Middleware de autenticación
├── public/
│   └── templates/                      # Recursos estáticos de plantillas (logos, fondos)
└── ...
```

## 6. Base de Datos (Supabase)

### 6.1. Tablas Principales

Ejecutar en el **SQL Editor** de Supabase:

```sql
-- Perfiles de usuario (extiende auth.users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Plantillas publicitarias (definidas por el administrador)
create table public.templates (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  description text,
  thumbnail_url text,
  config jsonb not null, -- Configuración de la plantilla (posiciones, textos, etc.)
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

-- Imágenes generadas por los usuarios
create table public.generated_images (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  template_id uuid references public.templates,
  original_image_url text not null, -- URL en Supabase Storage
  generated_image_url text not null, -- URL en Supabase Storage
  created_at timestamp with time zone default now()
);

-- Registro de publicaciones en redes sociales
create table public.publications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  image_id uuid references public.generated_images not null,
  platform text not null check (platform in ('whatsapp', 'facebook', 'instagram')),
  status text default 'pending' check (status in ('pending', 'success', 'failed')),
  external_id text, -- ID devuelto por la plataforma (post_id, message_id, etc.)
  error_message text,
  created_at timestamp with time zone default now()
);

-- Suscripciones (gestionadas por Stripe)
create table public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null unique,
  stripe_customer_id text,
  stripe_subscription_id text,
  status text,
  current_period_end timestamp with time zone,
  created_at timestamp with time zone default now()
);
```

### 6.2. Políticas de Seguridad (RLS)

Habilitar RLS en todas las tablas y crear políticas básicas:

- `profiles`: los usuarios solo pueden leer/actualizar su propio perfil.
- `generated_images`: los usuarios solo pueden ver/crear sus propias imágenes.
- `publications`: los usuarios solo pueden ver/crear sus propias publicaciones.
- `templates`: lectura pública para usuarios autenticados.
- `subscriptions`: los usuarios solo pueden ver su propia suscripción.

## 7. Autenticación (Supabase Auth)

- Implementar **email/contraseña** y **OAuth (Google)** usando `@supabase/ssr`.
- Crear `src/lib/supabase/server.ts` para Server Components y Route Handlers, y `client.ts` para componentes cliente.
- Añadir un **middleware** (`src/middleware.ts`) que refresque la sesión y proteja las rutas bajo `/(dashboard)`.
- Al registrarse, crear automáticamente un registro en `profiles` mediante un **trigger** en Supabase.

## 8. Almacenamiento de Imágenes (Supabase Storage)

- Crear dos buckets: `originals` (imágenes subidas por el usuario) y `generated` (imágenes resultantes).
- Configurar políticas de acceso: los usuarios autenticados pueden subir y leer sus propios archivos; las imágenes generadas deben ser **públicamente accesibles** para que las APIs de Meta puedan hacer cURL sobre ellas.
- En el cliente, usar `supabase.storage.from('originals').upload(path, file)` y obtener la URL pública con `.getPublicUrl(path)`.
- **Importante:** Para Instagram, la imagen debe estar en un servidor público accesible en el momento de la publicación. Las URLs públicas de Supabase Storage cumplen este requisito.

## 9. Generación de Imágenes con Plantillas

### 9.1. Enfoque Recomendado: `ImageResponse` de Next.js

`ImageResponse` (de `next/og`) permite generar imágenes dinámicamente usando JSX y CSS, con renderizador `sharp` (Node.js) o `resvg` (Edge). Es ideal para plantillas publicitarias.

**Ejemplo de Route Handler (`src/app/api/generate-image/route.ts`):**

```typescript
import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'nodejs'; // Necesario para usar sharp

export async function POST(req: NextRequest) {
  const { imageUrl, templateConfig } = await req.json();

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '1080px', height: '1350px', position: 'relative' }}>
        {/* Imagen base subida por el usuario */}
        <img src={imageUrl} alt="base" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {/* Overlay de texto según la plantilla */}
        <div
          style={{
            position: 'absolute',
            bottom: '80px',
            left: '60px',
            right: '60px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            color: 'white',
            textShadow: '2px 2px 10px rgba(0,0,0,0.7)',
          }}
        >
          <div style={{ fontSize: '64px', fontWeight: 'bold' }}>{templateConfig.title}</div>
          <div style={{ fontSize: '36px' }}>{templateConfig.subtitle}</div>
        </div>
        {/* Logo o marca */}
        {templateConfig.logoUrl && (
          <img
            src={templateConfig.logoUrl}
            alt="logo"
            style={{ position: 'absolute', top: '40px', right: '40px', width: '120px' }}
          />
        )}
      </div>
    ),
    {
      width: 1080,
      height: 1350,
      renderer: 'sharp', // Usar sharp para mayor fidelidad en Node.js
    }
  );
}
```

### 9.2. Alternativa: Sharp + SVG

Si se requiere un control más fino, se puede construir un SVG con la composición de la plantilla (texto, formas, imagen base) y convertirlo a PNG con `sharp`. Esta técnica es muy utilizada en proyectos de generación de carruseles para redes sociales.

### 9.3. Definición de Plantillas

Las plantillas se almacenan en la tabla `templates` con un campo `config` (JSONB) que describe:
- `title`, `subtitle`: textos a superponer.
- `logoUrl`: URL del logo (puede ser un activo estático en `public/templates/`).
- `fontFamily`: fuente a utilizar (cargada como ArrayBuffer en `ImageResponse`).
- `colors`: paleta de colores.
- `layout`: posiciones de los elementos.

El administrador puede crear plantillas desde un panel de administración (ruta protegida) o insertarlas manualmente en la base de datos.

## 10. Integración con Redes Sociales

### 10.1. WhatsApp Business Cloud API

**Objetivo:** Enviar la imagen generada como mensaje multimedia a un número de teléfono (el usuario debe proporcionar el número de destino).

**Endpoint:** `POST https://graph.facebook.com/v22.0/{WHATSAPP_PHONE_NUMBER_ID}/messages`

**Flujo:**
1. Subir la imagen generada a los servidores de Meta para obtener un `media_id`:
   ```bash
   POST https://graph.facebook.com/v22.0/{PHONE_NUMBER_ID}/media
   Authorization: Bearer {ACCESS_TOKEN}
   Content-Type: multipart/form-data
   file=@imagen.png;type=image/png
   ```
   La respuesta contiene `{ "id": "<MEDIA_ID>" }`.
2. Enviar el mensaje multimedia usando el `media_id`:
   ```json
   {
     "messaging_product": "whatsapp",
     "to": "{RECIPIENT_PHONE_NUMBER}",
     "type": "image",
     "image": { "id": "<MEDIA_ID>", "caption": "Texto opcional" }
   }
   ```
   El envío se realiza al endpoint `/messages` con el token de acceso.

**Implementación en `src/lib/meta/whatsapp.ts`:** función `sendWhatsAppImage(imageBuffer, phoneNumber, caption)` que realice los dos pasos anteriores usando `fetch` y `FormData`.

**Consideración:** WhatsApp requiere que el número de destino esté dentro de la ventana de servicio de 24 horas o que se use una plantilla aprobada. Para publicaciones masivas, se debe solicitar aprobación de plantillas.

### 10.2. Facebook Graph API (Página)

**Objetivo:** Publicar la imagen en el muro de una página de Facebook.

**Endpoint:** `POST https://graph.facebook.com/v26.0/{PAGE_ID}/photos`

**Parámetros:**
- `url`: URL pública de la imagen generada (Supabase Storage).
- `caption`: texto de la publicación.
- `access_token`: Page Access Token con permiso `pages_manage_posts`.

**Ejemplo de llamada:**
```bash
curl -X POST "https://graph.facebook.com/v26.0/{PAGE_ID}/photos" \
  -H "Content-Type: application/json" \
  -d '{"url":"https://.../generated.png","caption":"Mi publicación","access_token":"..."}'
```
La respuesta incluye el `id` de la foto y el `post_id`.

**Implementación en `src/lib/meta/facebook.ts`:** función `publishToFacebook(imageUrl, caption)` que realice la llamada `fetch` con el token de página.

### 10.3. Instagram Graph API (Cuenta Profesional)

**Objetivo:** Publicar la imagen en el feed de una cuenta de Instagram profesional.

**Requisito crítico:** La imagen debe estar accesible públicamente mediante una URL (Supabase Storage público).

**Flujo en dos pasos:**

1. **Crear un contenedor de medios:**
   ```bash
   POST https://graph.facebook.com/v26.0/{IG_ID}/media
   {
     "image_url": "https://.../generated.jpg",
     "caption": "Texto de la publicación",
     "access_token": "{PAGE_ACCESS_TOKEN}"
   }
   ```
   La respuesta devuelve un `id` de contenedor (`creation_id`).

2. **Publicar el contenedor:**
   ```bash
   POST https://graph.facebook.com/v26.0/{IG_ID}/media_publish
   {
     "creation_id": "{CREATION_ID}",
     "access_token": "{PAGE_ACCESS_TOKEN}"
   }
   ```
   La respuesta devuelve el `id` de la publicación.

**Permisos necesarios:** `instagram_business_content_publish` y `pages_read_engagement`.

**Implementación en `src/lib/meta/instagram.ts`:** función `publishToInstagram(imageUrl, caption)` que ejecute ambos pasos secuencialmente, manejando errores (por ejemplo, si la imagen no es accesible).

## 11. Flujo de Usuario (UI/UX)

1. **Subir imagen:** El usuario arrastra o selecciona una imagen desde su dispositivo. Se sube a Supabase Storage (bucket `originals`) y se obtiene la URL pública.
2. **Seleccionar plantilla:** Se muestran las plantillas activas (obtenidas de la tabla `templates`). El usuario elige una y previsualiza la composición en tiempo real (usando un componente que renderice la misma lógica que `ImageResponse` en el cliente, o una vista previa estática).
3. **Generar imagen:** Al hacer clic en "Generar", se llama al Route Handler `/api/generate-image` con la URL de la imagen y la configuración de la plantilla. La imagen resultante se sube al bucket `generated` y se devuelve su URL pública.
4. **Publicar:** El usuario selecciona las plataformas (WhatsApp, Facebook, Instagram). Para WhatsApp, ingresa el número de destino. Para Facebook e Instagram, las cuentas ya están vinculadas en la configuración. Al confirmar, se llaman a los Route Handlers de publicación correspondientes.
5. **Historial:** El usuario puede ver un historial de imágenes generadas y publicaciones en su panel.

## 12. Monetización con Stripe (Suscripciones)

- **Plan Gratuito:** Límite de 3 imágenes generadas por mes, sin publicación automática (solo descarga).
- **Plan Pro:** Suscripción mensual que permite generación ilimitada y publicación directa en todas las redes.
- **Implementación:**
  - Usar **Stripe Checkout** para suscripciones (modo `subscription`).
  - Configurar un **Webhook** (`/api/stripe/webhook`) para escuchar eventos `checkout.session.completed` y `customer.subscription.updated/ deleted`, y actualizar la tabla `subscriptions`.
  - En el servidor, verificar el estado de la suscripción antes de permitir la publicación en redes sociales.
  - El kit `create-stripe-billing-kit` o el ejemplo oficial de Supabase + Stripe pueden servir de base.

## 13. Notificaciones con Firebase (Opcional)

Si se desea notificar al usuario cuando una publicación se complete (por ejemplo, en segundo plano), se puede usar **Firebase Cloud Messaging (FCM)**:
- Configurar `firebase-admin` en el servidor.
- Enviar una notificación push al `userId` correspondiente después de que la API de Meta confirme la publicación.
- Requiere almacenar los tokens de dispositivo de los usuarios en una tabla adicional.

## 14. Pruebas y Despliegue

- **Pruebas locales:** Usar `npm run dev` y túneles (como `ngrok`) para exponer la app y recibir webhooks de Stripe y Meta.
- **Despliegue:** Vercel es la opción natural para Next.js. Asegurarse de configurar todas las variables de entorno y de que las funciones serverless tengan suficiente memoria/tiempo para la generación de imágenes con `sharp`.
- **Límites de tasa:** Meta impone límites de tasa en sus APIs. Implementar **reintentos con backoff exponencial** y registrar errores en la tabla `publications`.

## 15. Consideraciones de Seguridad

- **Tokens de Meta:** Almacenar los tokens de acceso de página/WhatsApp de forma segura (nunca en el cliente). Usar variables de entorno o un gestor de secretos.
- **Validación de imágenes:** Antes de generar, validar que la imagen subida sea un formato permitido (JPEG, PNG, WebP) y que su tamaño no exceda los límites (por ejemplo, 8 MB para Instagram).
- **Sanitización de entradas:** Usar Zod para validar todos los datos que llegan a los Route Handlers (URLs, textos, números de teléfono).
- **Row Level Security (RLS):** Asegurar que todas las tablas tengan RLS habilitado para evitar acceso no autorizado a datos de otros usuarios.

---

## 16. Resumen de Endpoints de API (Route Handlers)

| Ruta | Método | Descripción |
|------|--------|-------------|
| `/api/upload` | POST | Sube una imagen a Supabase Storage y devuelve la URL pública. |
| `/api/generate-image` | POST | Genera una imagen publicitaria usando `ImageResponse` y la sube a Storage. |
| `/api/publish/whatsapp` | POST | Envía la imagen por WhatsApp Cloud API. |
| `/api/publish/facebook` | POST | Publica la imagen en una página de Facebook. |
| `/api/publish/instagram` | POST | Publica la imagen en una cuenta de Instagram profesional. |
| `/api/stripe/checkout` | POST | Crea una sesión de Stripe Checkout para suscripción. |
| `/api/stripe/webhook` | POST | Recibe eventos de Stripe y actualiza la tabla `subscriptions`. |

---

Este documento proporciona una hoja de ruta completa para que Claude.ai genere el código de **SIGA** en un panel de desarrollo. Cada sección incluye los detalles técnicos necesarios, las referencias a las APIs externas y las consideraciones de seguridad y escalabilidad.