import type { APIRoute } from 'astro';
import { like } from 'drizzle-orm';
import { getDb } from '../../../db';
import { siteSettings } from '../../../db/schema';
import {
  parseVisualSettings,
  VISUAL_SECTIONS,
  type VisualSection,
} from '../../../lib/site-customization';

const textLimits = {
  promoTitle: 120,
  promoBody: 600,
  promoImage: 500,
  promoButtonLabel: 60,
  promoButtonUrl: 500,
} as const;

export const GET: APIRoute = async ({ locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });

  const rows = await getDb(d1).select().from(siteSettings);
  return Response.json({ ok: true, settings: Object.fromEntries(rows.map((row) => [row.key, row.value])) });
};

export const POST: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
  }

  const values: Record<string, string> = {};
  if (body.kind === 'visual') {
    if (!VISUAL_SECTIONS.includes(body.section as VisualSection)) {
      return Response.json({ ok: false, error: 'Selecciona una sección válida.' }, { status: 400 });
    }
    const visualSettings = parseVisualSettings(body.settings);
    if (!visualSettings) {
      return Response.json({ ok: false, error: 'Revisa los valores de color, opacidad y ruido.' }, { status: 400 });
    }
    values[`visual:${body.section}`] = JSON.stringify(visualSettings);
  } else if (body.kind === 'features') {
    if (typeof body.blogBannerEnabled !== 'boolean' || typeof body.promoEnabled !== 'boolean') {
      return Response.json({ ok: false, error: 'Los estados de las secciones deben ser booleanos.' }, { status: 400 });
    }
    values.blog_banner_enabled = String(body.blogBannerEnabled);
    values.promo_enabled = String(body.promoEnabled);

    for (const [field, limit] of Object.entries(textLimits)) {
      const value = body[field];
      if (typeof value !== 'string' || value.length > limit) {
        return Response.json({ ok: false, error: `El campo ${field} no es válido.` }, { status: 400 });
      }
      values[`promo_${field.replace('promo', '').replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`).replace(/^_/, '')}`] =
        value.trim();
    }

    const destination = values.promo_button_url;
    if (destination && !destination.startsWith('/') && !/^https:\/\//i.test(destination)) {
      return Response.json({ ok: false, error: 'El enlace promocional debe ser una ruta local o una URL HTTPS.' }, { status: 400 });
    }
    if (destination.startsWith('//')) {
      return Response.json({ ok: false, error: 'El enlace promocional no es válido.' }, { status: 400 });
    }
    const image = values.promo_image;
    if (image && !image.startsWith('/') && !/^https:\/\//i.test(image)) {
      return Response.json({ ok: false, error: 'La imagen promocional debe ser una ruta local o una URL HTTPS.' }, { status: 400 });
    }
    if (image.startsWith('//')) {
      return Response.json({ ok: false, error: 'La ruta de la imagen promocional no es válida.' }, { status: 400 });
    }
  } else {
    return Response.json({ ok: false, error: 'Tipo de ajuste no reconocido.' }, { status: 400 });
  }

  const db = getDb(d1);
  const now = new Date().toISOString();
  await Promise.all(
    Object.entries(values).map(([key, value]) =>
      db
        .insert(siteSettings)
        .values({ key, value, updatedAt: now })
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value, updatedAt: now },
        })
    )
  );
  return Response.json({ ok: true });
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });

  const kind = new URL(request.url).searchParams.get('kind');
  if (kind !== 'visual') {
    return Response.json({ ok: false, error: 'Tipo de ajuste no reconocido.' }, { status: 400 });
  }

  await getDb(d1).delete(siteSettings).where(like(siteSettings.key, 'visual:%'));
  return Response.json({ ok: true });
};
