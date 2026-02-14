import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('/ (GET) health check', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ status: 'ok' });
  });

  describe('/todos', () => {
    it('GET /todos returns empty array', () => {
      return request(app.getHttpServer()).get('/todos').expect(200).expect([]);
    });

    it('POST /todos creates a todo', async () => {
      const response = await request(app.getHttpServer())
        .post('/todos')
        .send({ title: 'E2E Test Todo' })
        .expect(201);

      expect(response.body.title).toBe('E2E Test Todo');
      expect(response.body.completed).toBe(false);
      expect(response.body.id).toBeDefined();
    });

    it('PATCH /todos/:id updates a todo', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/todos')
        .send({ title: 'To Update' });

      const updateRes = await request(app.getHttpServer())
        .patch(`/todos/${createRes.body.id}`)
        .send({ completed: true })
        .expect(200);

      expect(updateRes.body.completed).toBe(true);
    });

    it('DELETE /todos/:id removes a todo', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/todos')
        .send({ title: 'To Delete' });

      await request(app.getHttpServer())
        .delete(`/todos/${createRes.body.id}`)
        .expect(204);
    });

    it('POST /todos with empty title returns 400', () => {
      return request(app.getHttpServer())
        .post('/todos')
        .send({ title: '' })
        .expect(400);
    });
  });
});
