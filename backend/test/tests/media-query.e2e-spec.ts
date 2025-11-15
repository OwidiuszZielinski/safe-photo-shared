import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestUser, getKeycloakToken } from '../helpers/keycloak.helper';
import { AppModule } from 'src/app.module';
import { uuidv4 } from 'uuidv7';

jest.mock('uuid', () => ({
  v4: jest.fn(() => uuidv4()),
}));

describe('MediaQueryController (e2e)', () => {
  let app: INestApplication;
  let user1Token: string;
  let user2Token: string;
  let user1MediaId: string;
  let user2MediaId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    user1Token = await getKeycloakToken('testuser', 'testpass');
    await createTestUser('queryuser', 'queryuser@example.com', 'testpass');
    user2Token = await getKeycloakToken('queryuser', 'testpass');

    const file1 = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const resp1 = await request(app.getHttpServer())
      .post('/media-library')
      .set('Authorization', `Bearer ${user1Token}`)
      .attach('files', file1, 'user1-file.png')
      .expect(201);
    user1MediaId = resp1.body[0].id;

    const file2 = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
    const resp2 = await request(app.getHttpServer())
      .post('/media-library')
      .set('Authorization', `Bearer ${user2Token}`)
      .attach('files', file2, 'user2-file.png')
      .expect(201);
    user2MediaId = resp2.body[0].id;

    await request(app.getHttpServer())
      .post(`/media-library/items/${user2MediaId}/share`)
      .set('Authorization', `Bearer ${user2Token}`)
      .send({ sharedWithUserEmail: 'testuser@example.com' })
      .expect(201);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /media-query', () => {
    it('should return all accessible media (owned + shared)', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThanOrEqual(2); // At least owned + shared

      response.body.forEach((item) => {
        expect(item).toHaveProperty('id');
        expect(item).toHaveProperty('title');
        expect(item).toHaveProperty('file');
        expect(item.file).toHaveProperty('presignedUrl');
      });
    });

    it('should return 401 without auth token', async () => {
      await request(app.getHttpServer()).get('/media-query').expect(401);
    });
  });

  describe('GET /media-query/my-media', () => {
    it('should return only owned media', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/my-media')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      const ownedIds = response.body.map((item) => item.id);
      expect(ownedIds).toContain(user1MediaId);
      expect(ownedIds).not.toContain(user2MediaId);
    });

    it('should return empty array if user has no media', async () => {
      await createTestUser('emptyuser', 'empty@example.com', 'testpass');
      const emptyToken = await getKeycloakToken('emptyuser', 'testpass');

      const response = await request(app.getHttpServer())
        .get('/media-query/my-media')
        .set('Authorization', `Bearer ${emptyToken}`)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /media-query/shared-with-me', () => {
    it('should return only media shared with user', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/shared-with-me')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      const sharedIds = response.body.map((item) => item.id);
      expect(sharedIds).toContain(user2MediaId);
      expect(sharedIds).not.toContain(user1MediaId);
    });

    it('should return empty array if nothing shared', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/shared-with-me')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('GET /media-query/shared-by-me', () => {
    it('should return only media user has shared', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/shared-by-me')
        .set('Authorization', `Bearer ${user2Token}`)
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      const sharedIds = response.body.map((item) => item.id);
      expect(sharedIds).toContain(user2MediaId);
    });

    it('should return empty array if user has not shared anything', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/shared-by-me')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });

  describe('Presigned URLs', () => {
    it('should include valid presigned URLs in response', async () => {
      const response = await request(app.getHttpServer())
        .get('/media-query/my-media')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      expect(response.body.length).toBeGreaterThan(0);

      const firstItem = response.body[0];
      expect(firstItem.file.presignedUrl).toBeDefined();
      expect(firstItem.file.presignedUrl).toMatch(/^https?:\/\//);
    });
  });
});
