import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { Todo } from '../src/todo.entity';

describe('Todo (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Todo],
          synchronize: true,
        }),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/todos (POST)', () => {
    it('should create a new todo', () => {
      const createTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe(createTodoDto.title);
          expect(res.body.description).toBe(createTodoDto.description);
          expect(res.body.completed).toBe(false);
          expect(res.body).toHaveProperty('createdAt');
          expect(res.body).toHaveProperty('updatedAt');
        });
    });

    it('should fail to create todo with empty title', () => {
      const createTodoDto = {
        title: '',
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(400);
    });

    it('should fail to create todo without title', () => {
      const createTodoDto = {
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(400);
    });
  });

  describe('/todos (GET)', () => {
    it('should return empty array initially', () => {
      return request(app.getHttpServer()).get('/todos').expect(200).expect([]);
    });

    it('should return all todos', async () => {
      // Create a todo first
      const createTodoDto = {
        title: 'Test Todo for List',
        description: 'Test Description',
      };

      await request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(201);

      return request(app.getHttpServer())
        .get('/todos')
        .expect(200)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
          expect(res.body.length).toBeGreaterThan(0);
          expect(res.body[0]).toHaveProperty('id');
          expect(res.body[0]).toHaveProperty('title');
        });
    });
  });

  describe('/todos/:id (GET)', () => {
    let createdTodoId: number;

    beforeAll(async () => {
      const createTodoDto = {
        title: 'Test Todo for Get',
        description: 'Test Description',
      };

      const response = await request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(201);

      createdTodoId = response.body.id;
    });

    it('should return a todo by id', () => {
      return request(app.getHttpServer())
        .get(`/todos/${createdTodoId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTodoId);
          expect(res.body.title).toBe('Test Todo for Get');
          expect(res.body.description).toBe('Test Description');
        });
    });

    it('should return 404 for non-existent todo', () => {
      return request(app.getHttpServer()).get('/todos/99999').expect(404);
    });
  });

  describe('/todos/:id (PATCH)', () => {
    let createdTodoId: number;

    beforeAll(async () => {
      const createTodoDto = {
        title: 'Test Todo for Update',
        description: 'Test Description',
      };

      const response = await request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(201);

      createdTodoId = response.body.id;
    });

    it('should update a todo', () => {
      const updateTodoDto = {
        title: 'Updated Todo Title',
        completed: true,
      };

      return request(app.getHttpServer())
        .patch(`/todos/${createdTodoId}`)
        .send(updateTodoDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTodoId);
          expect(res.body.title).toBe(updateTodoDto.title);
          expect(res.body.completed).toBe(updateTodoDto.completed);
        });
    });

    it('should return 404 for non-existent todo', () => {
      const updateTodoDto = {
        title: 'Updated Title',
      };

      return request(app.getHttpServer())
        .patch('/todos/99999')
        .send(updateTodoDto)
        .expect(404);
    });
  });

  describe('/todos/:id (DELETE)', () => {
    let createdTodoId: number;

    beforeAll(async () => {
      const createTodoDto = {
        title: 'Test Todo for Delete',
        description: 'Test Description',
      };

      const response = await request(app.getHttpServer())
        .post('/todos')
        .send(createTodoDto)
        .expect(201);

      createdTodoId = response.body.id;
    });

    it('should delete a todo', () => {
      return request(app.getHttpServer())
        .delete(`/todos/${createdTodoId}`)
        .expect(204);
    });

    it('should return 404 for non-existent todo', () => {
      return request(app.getHttpServer()).delete('/todos/99999').expect(404);
    });
  });
});
