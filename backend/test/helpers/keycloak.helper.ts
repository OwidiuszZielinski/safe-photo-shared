import axios from 'axios';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env.test') });

const KEYCLOAK_URL = process.env.KEYCLOAK_HOST || 'http://localhost:8081';
const REALM = process.env.KEYCLOAK_REALM || 'strange-drive-prd';
const CLIENT_ID = process.env.KEYCLOAK_CLIENT_ID || 'strange-drive';
const CLIENT_SECRET = 'test-secret';

export async function getKeycloakToken(
  username: string,
  password: string,
): Promise<string> {
  try {
    const response = await axios.post(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
      new URLSearchParams({
        grant_type: 'password',
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        username,
        password,
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    );

    return response.data.access_token;
  } catch (error) {
    console.error('Failed to get Keycloak token for', username, password);
    console.error(
      'URL:',
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
    );
    console.error('Status:', error.response?.status);
    console.error('Response:', error.response?.data);
    throw error;
  }
}

export async function createTestUser(
  username: string,
  email: string,
  password: string,
): Promise<void> {
  const adminUser = process.env.KEYCLOAK_ADMIN || 'admin';
  const adminPassword = process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin';

  try {
    const adminTokenResponse = await axios.post(
      `${KEYCLOAK_URL}/realms/master/protocol/openid-connect/token`,
      new URLSearchParams({
        grant_type: 'password',
        client_id: 'admin-cli',
        username: adminUser,
        password: adminPassword,
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    );

    const adminToken = adminTokenResponse.data.access_token;

    await axios.post(
      `${KEYCLOAK_URL}/admin/realms/${REALM}/users`,
      {
        username,
        email,
        enabled: true,
        emailVerified: true,
        firstName: 'Test',
        lastName: 'test',
        credentials: [
          {
            type: 'password',
            value: password,
            temporary: false,
          },
        ],
      },
      {
        headers: { Authorization: `Bearer ${adminToken}` },
      },
    );

    console.log(`✓ Created test user: ${username}`);
  } catch (error) {
    if (error.response?.status === 409) {
      console.log(`✓ Test user already exists: ${username}`);
    } else {
      console.error(
        'Failed to create test user:',
        error.response?.data || error.message,
      );
      throw error;
    }
  }
}
