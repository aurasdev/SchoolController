# Publicar School Controller

Un solo servicio web (Render) entrega la página y la API desde la misma dirección. La base de
datos PostgreSQL vive en Neon.

## Antes de empezar

- El código debe estar en GitHub, en la rama que vayas a publicar.
- La página será pública. Usa contraseñas nuevas: las de `.env.example` están en el repositorio.

## 1. Base de datos (Neon)

1. Crea una cuenta y un proyecto en <https://neon.com>, en una región de Estados Unidos.
2. Copia las dos cadenas de conexión: la **pooled** (con `-pooler` en el nombre del servidor) para
   `DATABASE_URL` y la **directa** para `DATABASE_URL_UNPOOLED`.

Con la CLI (`npm i -g neon`, `neon link`) basta `neon env pull --file .env.neon.local`, que git
ignora. No dejes esas variables en `.env`: ahí está tu base local.

## 2. Datos iniciales (una sola vez, desde tu computadora)

Sustituye los valores entre `<>`. El segundo comando tarda varios minutos.

```bash
DATABASE_URL_UNPOOLED='<cadena directa>' npm run prisma:deploy -w @school-controller/api
```

```bash
DATABASE_URL='<cadena directa>' DATABASE_URL_UNPOOLED='<cadena directa>' NODE_ENV=production SEED_ADMIN_PASSWORD='<clave de admin>' SEED_DEMO_PASSWORD='<clave de maestros y alumnos>' npm run db:seed
```

`DATABASE_URL` en la línea de comandos tiene prioridad sobre tu archivo `.env`; tu base local no
se modifica.

## 3. Sitio web (Render)

1. Crea una cuenta en <https://render.com> y conecta GitHub.
2. Elige **New > Blueprint**, selecciona el repositorio y la rama. Render lee `render.yaml`.
3. Cuando pida `DATABASE_URL` y `DATABASE_URL_UNPOOLED`, pega las cadenas de Neon.
4. Al terminar, abre la dirección `https://….onrender.com`.

Cada push a esa rama vuelve a publicar; las migraciones nuevas se aplican al arrancar.

## Límites del plan gratuito

- El sitio se duerme tras 15 minutos sin visitas y tarda cerca de un minuto en despertar. Ábrelo
  antes de una presentación.
- Neon gratuito: 1 GB de almacenamiento por proyecto.

Revisa las condiciones vigentes en las páginas de precios de cada servicio.
