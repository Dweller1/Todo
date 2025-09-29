import { Test, TestingModule } from '@nestjs/testing';
import { TaskController } from './task.controller';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PaginatedTasksDto } from './dto/paginated-tasks.dto';
import { Task } from '../task.entity';
import { NotFoundException } from '@nestjs/common';

describe('TaskController', () => {
  let controller: TaskController;
  let service: TaskService;

  const mockTaskService = {
    create: jest.fn(),
    findAllPaginated: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TaskController],
      providers: [
        {
          provide: TaskService,
          useValue: mockTaskService,
        },
      ],
    }).compile();

    controller = module.get<TaskController>(TaskController);
    service = module.get<TaskService>(TaskService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new task', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
      };

      const expectedTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.create.mockResolvedValue(expectedTask);

      const result = await controller.create(createTaskDto);

      expect(mockTaskService.create).toHaveBeenCalledWith(createTaskDto);
      expect(result).toEqual(expectedTask);
    });
  });

  describe('findAll', () => {
    it('should return paginated tasks with default pagination', async () => {
      const query: PaginatedTasksDto = {};
      const expectedResponse = {
        data: [
          {
            id: 1,
            title: 'Task 1',
            description: 'Description 1',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      };

      mockTaskService.findAllPaginated.mockResolvedValue(expectedResponse);

      const result = await controller.findAll(query);

      expect(mockTaskService.findAllPaginated).toHaveBeenCalledWith(query);
      expect(result).toEqual(expectedResponse);
    });

    it('should return paginated tasks with custom pagination', async () => {
      const query: PaginatedTasksDto = {
        page: 2,
        limit: 3,
      };
      const expectedResponse = {
        data: [
          {
            id: 4,
            title: 'Task 4',
            description: 'Description 4',
            createdAt: new Date(),
            updatedAt: new Date(),
          },
        ],
        total: 7,
        page: 2,
        limit: 3,
        totalPages: 3,
      };

      mockTaskService.findAllPaginated.mockResolvedValue(expectedResponse);

      const result = await controller.findAll(query);

      expect(mockTaskService.findAllPaginated).toHaveBeenCalledWith(query);
      expect(result).toEqual(expectedResponse);
    });
  });

  describe('findOne', () => {
    it('should return a task by id', async () => {
      const expectedTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.findOne.mockResolvedValue(expectedTask);

      const result = await controller.findOne(1);

      expect(mockTaskService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      mockTaskService.findOne.mockRejectedValue(
        new NotFoundException('Task with ID 999 not found'),
      );

      await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      };

      const updatedTask: Task = {
        id: 1,
        title: 'Updated Title',
        description: 'Updated Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTaskService.update.mockResolvedValue(updatedTask);

      const result = await controller.update(1, updateTaskDto);

      expect(mockTaskService.update).toHaveBeenCalledWith(1, updateTaskDto);
      expect(result).toEqual(updatedTask);
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      mockTaskService.remove.mockResolvedValue(undefined);

      await controller.remove(1);

      expect(mockTaskService.remove).toHaveBeenCalledWith(1);
    });
  });
});

