import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';
import { join } from 'path';

dotenv.config();

export default new DataSource({
  type: 'postgres',
  url: process.env.DB_URL,
  logging: true,
  migrations: [join(__dirname, 'migrations', '*.{ts,js}')],
  entities: ['src/**/postgres/entities/*.{ts,js}'],
});
