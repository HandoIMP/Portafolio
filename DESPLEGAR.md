# Publicar el proyecto en línea

El proyecto usa Astro con el adaptador de Cloudflare Workers y una base D1.

## Primera publicación

1. Instala las dependencias:

   ```powershell
   npm install
   ```

2. Inicia sesión en Cloudflare:

   ```powershell
   npx wrangler login
   ```

3. Crea la base D1 si todavía no existe:

   ```powershell
   npx wrangler d1 create imprudente-db
   ```

   Copia el `database_id` que devuelve Cloudflare en `wrangler.toml`.

4. Aplica las migraciones y carga los datos iniciales:

   ```powershell
   npx wrangler d1 migrations apply DB --remote
   node scripts/seed.mjs --remote
   ```

5. Compila y publica:

   ```powershell
   npm run deploy
   ```

6. Al terminar, Wrangler muestra la URL `workers.dev` del proyecto. También puedes consultarla con:

   ```powershell
   npx wrangler deployments list
   ```

   URL actual: https://imprudente-portfolio.imprudente-sw.workers.dev

## Actualizaciones posteriores

Después de guardar los cambios:

```powershell
git add .
git commit -m "Actualiza proyecto"
git push origin redesign-v2
npm run deploy
```

## Notas

- `npm run build` prepara automáticamente `dist/.assetsignore` para que el código interno del Worker no se publique como recurso.
- `wrangler.toml` contiene el binding de D1 y el nombre del Worker.
- La cuenta autenticada debe tener permisos de Workers y D1.
- El binding R2 se omite en esta publicación. Para habilitar archivos multimedia, activa R2 en el panel de Cloudflare y vuelve a agregar el bucket `imprudente-media`.
