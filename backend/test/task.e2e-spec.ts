import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { Task } from '../src/task.entity';

describe('Task (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [Task],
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

  describe('/tasks (POST)', () => {
    it('should create a new task', () => {
      const createTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/tasks')
        .send(createTaskDto)
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('id');
          expect(res.body.title).toBe(createTaskDto.title);
          expect(res.body.description).toBe(createTaskDto.description);
          expect(res.body).toHaveProperty('createdAt');
          expect(res.body).toHaveProperty('updatedAt');
        });
    });

    it('should fail to create task with empty title', () => {
      const createTaskDto = {
        title: '',
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/tasks')
        .send(createTaskDto)
        .expect(400);
    });

    it('should fail to create task without title', () => {
      const createTaskDto = {
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/tasks')
        .send(createTaskDto)
        .expect(400);
    });

    it('should fail to create task with title too long', () => {
      const createTaskDto = {
        title: 'a'.repeat(256),
        description: 'Test Description',
      };

      return request(app.getHttpServer())
        .post('/tasks')
        .send(createTaskDto)
        .expect(400);
    });
  });

  describe('/tasks (GET)', () => {
    it('should return empty paginated response initially', () => {
      return request(app.getHttpServer())
        .get('/tasks')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('data');
          expect(res.body).toHaveProperty('total');
          expect(res.body).toHaveProperty('page');
          expect(res.body).toHaveProperty('limit');
          expect(res.body).toHaveProperty('totalPages');
          expect(res.body.data).toEqual([]);
          expect(res.body.total).toBe(0);
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(5);
          expect(res.body.totalPages).toBe(0);
        });
    });

    it('should return paginated tasks with default pagination', async () => {
      // Create some tasks first
      const tasks = [];
      for (let i = 1; i <= 7; i++) {
        const response = await request(app.getHttpServer())
          .post('/tasks')
          .send({
            title: `Task ${i}`,
            description: `Description ${i}`,
          })
          .expect(201);
        tasks.push(response.body);
      }

      return request(app.getHttpServer())
        .get('/tasks')
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toHaveLength(5); // default limit
          expect(res.body.total).toBe(7);
          expect(res.body.page).toBe(1);
          expect(res.body.limit).toBe(5);
          expect(res.body.totalPages).toBe(2);
        });
    });

    it('should return paginated tasks with custom pagination', async () => {
      return request(app.getHttpServer())
        .get('/tasks?page=2&limit=3')
        .expect(200)
        .expect((res) => {
          expect(res.body.data).toHaveLength(3);
          expect(res.body.total).toBe(7);
          expect(res.body.page).toBe(2);
          expect(res.body.limit).toBe(3);
          expect(res.body.totalPages).toBe(3);
        });
    });

    it('should enforce maximum limit of 5', async () => {
      return request(app.getHttpServer())
        .get('/tasks?limit=10')
        .expect(200)
        .expect((res) => {
          expect(res.body.limit).toBe(5); // Should be capped at 5
        });
    });

    it('should handle invalid pagination parameters', () => {
      return request(app.getHttpServer())
        .get('/tasks?page=0&limit=0')
        .expect(400);
    });
  });

  describe('/tasks/:id (GET)', () => {
    let createdTaskId: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Test Task for Get',
          description: 'Test Description',
        })
        .expect(201);

      createdTaskId = response.body.id;
    });

    it('should return a task by id', () => {
      return request(app.getHttpServer())
        .get(`/tasks/${createdTaskId}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTaskId);
          expect(res.body.title).toBe('Test Task for Get');
          expect(res.body.description).toBe('Test Description');
        });
    });

    it('should return 404 for non-existent task', () => {
      return request(app.getHttpServer()).get('/tasks/99999').expect(404);
    });
  });

  describe('/tasks/:id (PATCH)', () => {
    let createdTaskId: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Test Task for Update',
          description: 'Test Description',
        })
        .expect(201);

      createdTaskId = response.body.id;
    });

    it('should update a task', () => {
      const updateTaskDto = {
        title: 'Updated Task Title',
        description: 'Updated Description',
      };

      return request(app.getHttpServer())
        .patch(`/tasks/${createdTaskId}`)
        .send(updateTaskDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTaskId);
          expect(res.body.title).toBe(updateTaskDto.title);
          expect(res.body.description).toBe(updateTaskDto.description);
        });
    });

    it('should update only provided fields', () => {
      const updateTaskDto = {
        title: 'Only Title Updated',
      };

      return request(app.getHttpServer())
        .patch(`/tasks/${createdTaskId}`)
        .send(updateTaskDto)
        .expect(200)
        .expect((res) => {
          expect(res.body.id).toBe(createdTaskId);
          expect(res.body.title).toBe(updateTaskDto.title);
          expect(res.body.description).toBe('Updated Description'); // Should remain unchanged
        });
    });

    it('should return 404 for non-existent task', () => {
      const updateTaskDto = {
        title: 'Updated Title',
      };

      return request(app.getHttpServer())
        .patch('/tasks/99999')
        .send(updateTaskDto)
        .expect(404);
    });
  });

  describe('/tasks/:id (DELETE)', () => {
    let createdTaskId: number;

    beforeAll(async () => {
      const response = await request(app.getHttpServer())
        .post('/tasks')
        .send({
          title: 'Test Task for Delete',
          description: 'Test Description',
        })
        .expect(201);

      createdTaskId = response.body.id;
    });

    it('should delete a task', () => {
      return request(app.getHttpServer())
        .delete(`/tasks/${createdTaskId}`)
        .expect(204);
    });

    it('should return 404 for non-existent task', () => {
      return request(app.getHttpServer()).delete('/tasks/99999').expect(404);
    });
  });
});
