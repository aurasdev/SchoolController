import { config } from 'dotenv';

import { defineConfig } from 'prisma/config';

config({ path: '../../.env' });

// Migrations need a direct connection; hosted databases such as Neon also give a pooled one, which
// the app uses and DATABASE_URL_UNPOOLED bypasses here.
const databaseUrl =
  process.env.DATABASE_URL_UNPOOLED ??
  process.env.DATABASE_URL ??
  'postgresql://school_controller:school_controller_dev@localhost:5433/school_controller?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts'
  },
  datasource: {
    url: databaseUrl
  }
});
