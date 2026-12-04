# Nablash · Cola de reels

Web para saber qué reel editar en Premiere, en qué orden y qué clips reemplazar.
Los clips se agrupan en **SF** (sacacorchos fallido), **G** (ganchos y planos detalle),
**SE** (sacacorchos eléctrico) y **CTA** (cierre). Los reels se editan en rondas de 12:
cada reel cambia todos sus clips respecto del anterior y las rondas rotan entre las 6 estructuras.

## Variables de entorno

| Variable | Para qué |
|---|---|
| `DATABASE_URL` | Postgres (Neon). Vercel la carga sola al conectar Neon desde Storage. |
| `APP_PASSWORD` | Contraseña para entrar a la web. |
| `SESSION_SECRET` | Opcional. Texto aleatorio para firmar la sesión (si no está, usa uno derivado de la base). |

Las tablas (`nr_config` y `nr_reels`) se crean solas la primera vez.

## Desarrollo

```bash
npm install
npm run dev
```

Sin `DATABASE_URL` guarda todo en memoria; sin `APP_PASSWORD` no pide contraseña.
