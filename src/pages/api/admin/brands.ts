import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb } from '../../../db';
import { brands } from '../../../db/schema';
import { isBrandLogoAsset } from '../../../lib/brand-assets';

export const POST: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) {
    return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });
  }

  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return Response.json({ ok: false, error: 'El cuerpo debe ser JSON válido.' }, { status: 400 });
  }
  if (!parsedBody || typeof parsedBody !== 'object' || Array.isArray(parsedBody)) {
    return Response.json({ ok: false, error: 'Los datos de la marca no son válidos.' }, { status: 400 });
  }

  const body = parsedBody as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const logoSvgOrUrl = typeof body.logoSvgOrUrl === 'string' ? body.logoSvgOrUrl.trim() : null;
  const sortOrder = body.sortOrder;
  const isMonochrome = body.isMonochrome === undefined ? true : body.isMonochrome;
  const idValue = body.id;
  const id = idValue === undefined || idValue === null ? null : idValue;

  if (!name || name.length > 100) {
    return Response.json({ ok: false, error: 'El nombre debe tener entre 1 y 100 caracteres.' }, { status: 400 });
  }
  if (logoSvgOrUrl === null || (logoSvgOrUrl !== '' && !isBrandLogoAsset(logoSvgOrUrl))) {
    return Response.json({ ok: false, error: 'Selecciona una imagen válida del logofolio.' }, { status: 400 });
  }
  if (typeof sortOrder !== 'number' || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 10_000) {
    return Response.json({ ok: false, error: 'El orden debe ser un número entero válido.' }, { status: 400 });
  }
  if (typeof isMonochrome !== 'boolean') {
    return Response.json({ ok: false, error: 'El ajuste blanco y negro debe ser booleano.' }, { status: 400 });
  }
  if (id !== null && (typeof id !== 'number' || !Number.isInteger(id) || id < 1)) {
    return Response.json({ ok: false, error: 'El identificador de marca no es válido.' }, { status: 400 });
  }

  const values = { name, logoSvgOrUrl, sortOrder, isMonochrome };
  const db = getDb(d1);
  if (id === null) {
    const [created] = await db.insert(brands).values(values).returning({ id: brands.id });
    return Response.json({ ok: true, id: created.id });
  }

  const [updated] = await db
    .update(brands)
    .set(values)
    .where(eq(brands.id, id))
    .returning({ id: brands.id });
  if (!updated) {
    return Response.json({ ok: false, error: 'No se encontró la marca.' }, { status: 404 });
  }
  return Response.json({ ok: true, id: updated.id });
};

export const DELETE: APIRoute = async ({ request, locals }) => {
  const d1 = locals.runtime?.env?.DB;
  if (!d1) {
    return Response.json({ ok: false, error: 'Base de datos no disponible.' }, { status: 503 });
  }

  const id = Number(new URL(request.url).searchParams.get('id'));
  if (!Number.isInteger(id) || id < 1) {
    return Response.json({ ok: false, error: 'El identificador de marca no es válido.' }, { status: 400 });
  }

  const [deleted] = await getDb(d1)
    .delete(brands)
    .where(eq(brands.id, id))
    .returning({ id: brands.id });
  if (!deleted) {
    return Response.json({ ok: false, error: 'No se encontró la marca.' }, { status: 404 });
  }
  return Response.json({ ok: true });
};
