import "server-only";
import { metaEnv } from "./env";

const graph = () =>
  `https://graph.facebook.com/${metaEnv().META_GRAPH_VERSION}`;

async function readError(res: Response, fallback: string) {
  const json = await res.json().catch(() => null);
  return {
    message: (json?.error?.message as string | undefined) ?? fallback,
    code: json?.error?.code as number | undefined,
  };
}

export async function publishFacebook(
  pageId: string,
  token: string,
  bytes: any,
  caption: string,
) {
  const form = new FormData();
  form.append("caption", caption);
  form.append("access_token", token);
  form.append(
    "source",
    new Blob([bytes], { type: "image/jpeg" }),
    "anuncio.jpg",
  );

  const res = await fetch(`${graph()}/${pageId}/photos`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    const e = await readError(res, "Facebook rechazó la publicación");
    throw Object.assign(new Error(`Facebook: ${e.message}`), {
      metaCode: e.code,
    });
  }

  const json = await res.json();
  return { id: (json.post_id ?? json.id) as string };
}

export async function publishInstagram(
  igUserId: string,
  token: string,
  imageUrl: string,
  caption: string,
) {
  const createRes = await fetch(`${graph()}/${igUserId}/media`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      image_url: imageUrl,
      caption,
      access_token: token,
    }),
  });

  if (!createRes.ok) {
    const e = await readError(createRes, "Instagram rechazó el contenedor");
    throw Object.assign(new Error(`Instagram: ${e.message}`), {
      metaCode: e.code,
    });
  }

  const { id: creationId } = (await createRes.json()) as { id: string };

  // El contenedor a veces tarda unos segundos en quedar listo; reintentamos.
  for (let attempt = 0; attempt < 4; attempt++) {
    const pubRes = await fetch(`${graph()}/${igUserId}/media_publish`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        creation_id: creationId,
        access_token: token,
      }),
    });

    const json = await pubRes.json().catch(() => null);
    if (pubRes.ok && json?.id) return { id: json.id as string };

    const message =
      (json?.error?.message as string | undefined) ?? "No se pudo publicar";
    const retriable = /not ready|Media not ready|in progress/i.test(message);
    if (!retriable || attempt === 3) {
      throw Object.assign(new Error(`Instagram: ${message}`), {
        metaCode: json?.error?.code,
      });
    }
    await new Promise((r) => setTimeout(r, 4000));
  }

  throw new Error("Instagram: tiempo de espera agotado");
}

export async function publishWhatsApp(
  phoneNumberId: string,
  token: string,
  bytes: any,
  to: string,
  caption: string,
) {
  const mediaForm = new FormData();
  mediaForm.append("messaging_product", "whatsapp");
  mediaForm.append(
    "file",
    new Blob([bytes], { type: "image/jpeg" }),
    "anuncio.jpg",
  );

  const mediaRes = await fetch(`${graph()}/${phoneNumberId}/media`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: mediaForm,
  });

  if (!mediaRes.ok) {
    const e = await readError(mediaRes, "WhatsApp rechazó el archivo");
    throw Object.assign(new Error(`WhatsApp media: ${e.message}`), {
      metaCode: e.code,
    });
  }

  const { id: mediaId } = (await mediaRes.json()) as { id: string };

  const sendRes = await fetch(`${graph()}/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "image",
      image: { id: mediaId, caption },
    }),
  });

  if (!sendRes.ok) {
    const e = await readError(sendRes, "WhatsApp rechazó el mensaje");
    throw Object.assign(new Error(`WhatsApp: ${e.message}`), {
      metaCode: e.code,
    });
  }

  const json = await sendRes.json();
  return { id: json?.messages?.[0]?.id as string | undefined };
}
