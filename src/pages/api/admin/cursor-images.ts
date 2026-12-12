import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb } from '../../../db';
import { siteSettings } from '../../../db/schema';
import { DEFAULT_CURSOR_IMAGES } from '../../../lib/site-customization';

type TrailSection = 'hero' | 'cta';

const settingKey = (section: TrailSection) =>
  section === 'hero' ? 'hero_cursor_images' : 'cta_cursor_images';

function isTrailSection(value: string | null): value is TrailSection {
  return value === 'hero' || value === 'cta';
}

function validImageUrl(value: unknown, section: TrailSection): value is string {
  if (typeof value !== 'string') return false;
  if (value.startsWith('/assets-general/')) return true;
  return new RegExp(`^/api/media/cursor-trails/${section}/[a-f0-9-]+\\.(webp|png|jpg|gif|avif)$`, 'i').test(value);
}

async function saveImageList(d1: D1Database, section: TrailSection, images: string[]) {
  const key = settingKey(section);
  const now = new Date().toISOString();
  await getDb(d1)
    .insert(siteSettings)
    .values({ key, value: JSON.stringify(images), updatedAt: now })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value: JSON.stringify(images), updatedAt: now },
    });
}

async function readImageList(d1: D1Database, section: TrailSection): Promise<string[]> {
  const rows = await getDb(d1)
    .select({ value: siteSettings.value })
    .from(siteSettings)
    .where(eq(siteSettings.key, settingKey(section)))
    .limit(1);
  try {
    if (!rows[0]) return DEFAULT_CURSOR_IMAGES;
    const value: unknown = JSON.parse(rows[0].value);
    return Array.isArray(value) ? value.filter((item): item is string => validImageUrl(item, section)) : [];
  } catch {
    return [];
  }
}

export const POST: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });

  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    let body: { section?: unknown; action?: unknown; images?: unknown };
    try {
      body = await request.json();
    } catch {
      return Response.json({ ok: false, error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
    }
    const section = typeof body.section === 'string' ? body.section : null;
    if (!isTrailSection(section) || body.action !== 'reorder' || !Array.isArray(body.images)) {
      return Response.json({ ok: false, error: 'Solicitud de orden no válida.' }, { status: 400 });
    }
    const images = body.images;
    if (
      images.length > 30 ||
      !images.every((image) => validImageUrl(image, section)) ||
      new Set(images).size !== images.length
    ) {
      return Response.json({ ok: false, error: 'La lista contiene imágenes no válidas.' }, { status: 400 });
    }
    await saveImageList(d1, section, images);
    return Response.json({ ok: true, images });
  }

  const media = locals.runtime?.env?.MEDIA;
  if (!media) return Response.json({ ok: false, error: 'El almacenamiento de medios no está disponible.' }, { status: 503 });

  const formData = await request.formData();
  const sectionValue = formData.get('section');
  const section = typeof sectionValue === 'string' ? sectionValue : null;
  if (!isTrailSection(section)) {
    return Response.json({ ok: false, error: 'Selecciona Hero o CTA.' }, { status: 400 });
  }

  const files = formData.getAll('images').filter((value): value is File => value instanceof File && value.size > 0);
  if (files.length === 0 || files.length > 10) {
    return Response.json({ ok: false, error: 'Selecciona entre 1 y 10 imágenes.' }, { status: 400 });
  }

  const currentImages = await readImageList(d1, section);
  if (currentImages.length + files.length > 30) {
    return Response.json({ ok: false, error: 'El rastro admite un máximo de 30 imágenes.' }, { status: 400 });
  }

  const extensions: Record<string, string> = {
    'image/webp': 'webp',
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/gif': 'gif',
    'image/avif': 'avif',
  };
  const uploaded: string[] = [];

  for (const file of files) {
    const extension = extensions[file.type];
    if (!extension || file.size > 8 * 1024 * 1024) {
      return Response.json({ ok: false, error: 'Usa imágenes WebP, PNG, JPG, GIF o AVIF de hasta 8 MB.' }, { status: 400 });
    }
  }

  try {
    for (const file of files) {
      const key = `cursor-trails/${section}/${crypto.randomUUID()}.${extensions[file.type]}`;
      await media.put(key, await file.arrayBuffer(), {
        httpMetadata: { contentType: file.type },
      });
      uploaded.push(`/api/media/${key}`);
    }
    const images = [...currentImages, ...uploaded];
    await saveImageList(d1, section, images);
    return Response.json({ ok: true, images });
  } catch (error) {
    await Promise.all(
      uploaded.map((url) => media.delete(url.replace('/api/media/', '')))
    );
    console.error('Error guardando imágenes del rastro:', error);
    return Response.json({ ok: false, error: 'No se pudieron guardar las imágenes.' }, { status: 500 });
  }
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  const media = locals.runtime?.env?.MEDIA;
  if (!d1) {
    return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });
  }

  const url = new URL(request.url);
  const section = url.searchParams.get('section');
  const image = url.searchParams.get('image');
  if (!isTrailSection(section) || !image || !validImageUrl(image, section)) {
    return Response.json({ ok: false, error: 'La imagen seleccionada no es válida.' }, { status: 400 });
  }

  const images = await readImageList(d1, section);
  if (!images.includes(image)) {
    return Response.json({ ok: false, error: 'La imagen no pertenece a esta lista.' }, { status: 404 });
  }
  if (image.startsWith('/api/media/') && !media) {
    return Response.json({ ok: false, error: 'El almacenamiento de medios no está disponible.' }, { status: 503 });
  }
  const remaining = images.filter((item) => item !== image);
  await saveImageList(d1, section, remaining);

  if (image.startsWith('/api/media/') && media) {
    await media.delete(image.replace('/api/media/', ''));
  }
  return Response.json({ ok: true, images: remaining });
};
