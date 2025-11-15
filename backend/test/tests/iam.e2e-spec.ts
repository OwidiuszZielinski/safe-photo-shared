import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from 'src/app.module';
import { getKeycloakToken } from '../helpers/keycloak.helper';
import { uuidv4 } from 'uuidv7';

jest.mock('uuid', () => ({
  v4: jest.fn(() => uuidv4()),
}));

describe('IamController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    authToken = await getKeycloakToken('testuser', 'testpass');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /@me', () => {
    it('should return current user profile', async () => {
      const response = await request(app.getHttpServer())
        .get('/@me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('email');
      expect(response.body.email).toBe('testuser@example.com');
    });

    it('should return 401 without auth token', async () => {
      await request(app.getHttpServer()).get('/@me').expect(401);
    });

    it('should return 401 with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/@me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});
