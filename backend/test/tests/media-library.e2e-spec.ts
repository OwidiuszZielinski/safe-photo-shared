import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from 'src/app.module';
import { createTestUser, getKeycloakToken } from '../helpers/keycloak.helper';
import { uuidv4 } from 'uuidv7';

jest.mock('uuid', () => ({
  v4: jest.fn(() => uuidv4()),
}));

describe('MediaLibraryController (e2e)', () => {
  let app: INestApplication;
  let authToken: string;
  let secondUserToken: string;
  let uploadedMediaId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    authToken = await getKeycloakToken('testuser', 'testpass');

    await createTestUser('testuser2', 'testuser2@example.com', 'testpass2');
    secondUserToken = await getKeycloakToken('testuser2', 'testpass2');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /media-library', () => {
    it('should upload a single file', async () => {
      const testFile = Buffer.from([0x89, 0x50, 0x4e, 0x47]); // minimal PNG header

      const response = await request(app.getHttpServer())
        .post('/media-library')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('files', testFile, 'test.png') // <-- changed to PNG
        .expect(201);

      expect(response.body).toHaveLength(1);
      expect(response.body[0].title).toBe('test.png');
      uploadedMediaId = response.body[0].id;
    });

    it('should upload multiple files', async () => {
      const file1 = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
      const file2 = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

      const response = await request(app.getHttpServer())
        .post('/media-library')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('files', file1, 'file1.png')
        .attach('files', file2, 'file2.png')
        .expect(201);

      expect(response.body[0].title).toBe('file1.png');
      expect(response.body[1].title).toBe('file2.png');
    });

    it('should reject files larger than 10MB', async () => {
      const largeFile = Buffer.alloc(11 * 1024 * 1024); // 11MB

      await request(app.getHttpServer())
        .post('/media-library')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('files', largeFile, 'large.png') // <-- PNG extension
        .expect(413);
    });
  });

  describe('GET /media-library/items/:id', () => {
    it('should get media item by id', async () => {
      const response = await request(app.getHttpServer())
        .get(`/media-library/items/${uploadedMediaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('id', uploadedMediaId);
      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('status');
    });

    it('should return 404 for non-existent media item', async () => {
      await request(app.getHttpServer())
        .get('/media-library/items/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 401 without auth token', async () => {
      await request(app.getHttpServer())
        .get(`/media-library/items/${uploadedMediaId}`)
        .expect(401);
    });

    it('should not allow access to other users media', async () => {
      await request(app.getHttpServer())
        .get(`/media-library/items/${uploadedMediaId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(403);
    });
  });

  describe('PATCH /media-library/items/:id', () => {
    it('should update media item title', async () => {
      const response = await request(app.getHttpServer())
        .patch(`/media-library/items/${uploadedMediaId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated Title' })
        .expect(200);

      expect(response.body.title).toBe('Updated Title');
    });

    it('should return 404 for non-existent media item', async () => {
      await request(app.getHttpServer())
        .patch('/media-library/items/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ title: 'Updated' })
        .expect(404);
    });

    it('should not allow other users to update media', async () => {
      await request(app.getHttpServer())
        .patch(`/media-library/items/${uploadedMediaId}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({ title: 'Hacked' })
        .expect(403);
    });
  });

  describe('POST /media-library/items/:id/share', () => {
    let sharedMediaId: string;

    beforeAll(async () => {
      const testFile = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

      const response = await request(app.getHttpServer())
        .post('/media-library')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('files', testFile, 'shared.png')
        .expect(201);
      sharedMediaId = response.body[0].id;
    });

    it('should share media item with another user', async () => {
      const response = await request(app.getHttpServer())
        .post(`/media-library/items/${sharedMediaId}/share`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ sharedWithUserEmail: 'testuser2@example.com' })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('sharedWithUserId');
      expect(response.body).toHaveProperty('mediaItemId', sharedMediaId);
    });

    it('should return 400 when sharing already shared item', async () => {
      await request(app.getHttpServer())
        .post(`/media-library/items/${sharedMediaId}/share`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({ sharedWithUserEmail: 'testuser2@example.com' })
        .expect(400);
    });

    it('should return 404 for non-existent media item', async () => {
      await request(app.getHttpServer())
        .post('/media-library/items/00000000-0000-0000-0000-000000000000/share')
        .set('Authorization', `Bearer ${authToken}`)
        .send({ sharedWithUserEmail: 'testuser2@example.com' })
        .expect(404);
    });

    it('should not allow sharing other users media', async () => {
      await request(app.getHttpServer())
        .post(`/media-library/items/${sharedMediaId}/share`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .send({ sharedWithUserEmail: 'someone@example.com' })
        .expect(403);
    });
  });

  describe('DELETE /media-library/items/:id', () => {
    let mediaToDelete: string;

    beforeEach(async () => {
      const testFile = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
      const response = await request(app.getHttpServer())
        .post('/media-library')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('files', testFile, 'delete-me.png')
        .expect(201);

      mediaToDelete = response.body[0].id;
    });

    it('should soft delete media item', async () => {
      await request(app.getHttpServer())
        .delete(`/media-library/items/${mediaToDelete}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(204);

      await request(app.getHttpServer())
        .get(`/media-library/items/${mediaToDelete}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should return 404 for non-existent media item', async () => {
      await request(app.getHttpServer())
        .delete('/media-library/items/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(404);
    });

    it('should not allow deleting other users media', async () => {
      await request(app.getHttpServer())
        .delete(`/media-library/items/${mediaToDelete}`)
        .set('Authorization', `Bearer ${secondUserToken}`)
        .expect(403);
    });
  });
});
