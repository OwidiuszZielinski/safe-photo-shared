import { exec } from 'child_process';
import { promisify } from 'util';
import axios from 'axios';
import * as path from 'path';
import * as dotenv from 'dotenv';
import { Client } from 'minio';

const minioClient = new Client({
  endPoint:
    process.env.S3_ENDPOINT?.replace(/^https?:\/\//, '')?.split(':')[0] ||
    'localhost',
  port: Number(process.env.S3_ENDPOINT?.split(':')[2] || 9000),
  useSSL: false,
  accessKey: process.env.S3_ACCESS_KEY_ID,
  secretKey: process.env.S3_SECRET_ACCESS_KEY,
});

const execAsync = promisify(exec);

dotenv.config({ path: path.join(__dirname, '.env.test') });

const KEYCLOAK_HOST = process.env.KEYCLOAK_HOST || 'http://localhost:8081';
const KEYCLOAK_REALM = process.env.KEYCLOAK_REALM || 'strange-drive-prd';
const KEYCLOAK_CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'strange-drive';
const KEYCLOAK_ADMIN = process.env.KEYCLOAK_ADMIN || 'admin';
const KEYCLOAK_ADMIN_PASSWORD = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin';
const DB_URL =
  process.env.DB_URL || 'postgresql://appuser:secret@localhost:5433/appdb';

const BUCKET_NAME = process.env.S3_BUCKET || 'default';

export default async () => {
  console.log('Starting test containers...');

  await execAsync('docker-compose -f test/docker-compose.test.yml up -d');

  await waitForKeycloak();

  await initializeKeycloak();

  await createMinioBucket();

  process.env.DATABASE_URL = DB_URL;
  console.log('Test environment ready!');
};

async function waitForKeycloak(maxRetries = 30) {
  console.log('Waiting for Keycloak to be ready...');

  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await axios.get('http://localhost:8082/health/ready');
      if (response.status === 200) {
        console.log('Keycloak is ready!');
        return;
      }
    } catch (error) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  throw new Error('Keycloak failed to start');
}

async function initializeKeycloak() {
  console.log('Initializing Keycloak...');

  const tokenResponse = await axios.post(
    `${KEYCLOAK_HOST}/realms/master/protocol/openid-connect/token`,
    new URLSearchParams({
      grant_type: 'password',
      client_id: 'admin-cli',
      username: KEYCLOAK_ADMIN,
      password: KEYCLOAK_ADMIN_PASSWORD,
    }),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    },
  );

  const adminToken = tokenResponse.data.access_token;

  await axios
    .post(
      `${KEYCLOAK_HOST}/admin/realms`,
      {
        realm: KEYCLOAK_REALM,
        enabled: true,
        displayName: 'Strange Drive Test',
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    )
    .catch((err) => {
      if (err.response?.status !== 409) throw err;
    });

  await axios
    .post(
      `${KEYCLOAK_HOST}/admin/realms/${KEYCLOAK_REALM}/clients`,
      {
        clientId: KEYCLOAK_CLIENT_ID,
        enabled: true,
        publicClient: false,
        directAccessGrantsEnabled: true,
        serviceAccountsEnabled: true,
        secret: 'test-secret',
        redirectUris: ['*'],
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    )
    .catch((err) => {
      if (err.response?.status !== 409) throw err;
    });

  console.log(KEYCLOAK_REALM);

  await axios
    .post(
      `${KEYCLOAK_HOST}/admin/realms/${KEYCLOAK_REALM}/users`,
      {
        username: 'testuser',
        email: 'testuser@example.com',
        emailVerified: true,
        enabled: true,
        firstName: 'Test',
        lastName: 'Testowy',
        credentials: [
          {
            type: 'password',
            value: 'testpass',
            temporary: false,
          },
        ],
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    )
    .catch((err) => {
      if (err.response?.status !== 409) throw err;
    });

  console.log('Keycloak initialized!');
}

export async function createMinioBucket() {
  if (!(await minioClient.bucketExists(BUCKET_NAME))) {
    await minioClient.makeBucket(BUCKET_NAME, 'us-east-1');
    console.log(`Bucket "${BUCKET_NAME}" created`);
  } else {
    console.log(`Bucket "${BUCKET_NAME}" already exists`);
  }
}
