import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { TaskService } from './task.service';
import { Task } from '../task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PaginatedTasksDto } from './dto/paginated-tasks.dto';

describe('TaskService', () => {
  let service: TaskService;
  let repository: Repository<Task>;

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    count: jest.fn(),
    findAndCount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TaskService,
        {
          provide: getRepositoryToken(Task),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TaskService>(TaskService);
    repository = module.get<Repository<Task>>(getRepositoryToken(Task));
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

      mockRepository.create.mockReturnValue(expectedTask);
      mockRepository.save.mockResolvedValue(expectedTask);

      const result = await service.create(createTaskDto);

      expect(mockRepository.create).toHaveBeenCalledWith(createTaskDto);
      expect(mockRepository.save).toHaveBeenCalledWith(expectedTask);
      expect(result).toEqual(expectedTask);
    });

    it('should throw error when creation fails', async () => {
      const createTaskDto: CreateTaskDto = {
        title: 'Test Task',
        description: 'Test Description',
      };

      mockRepository.create.mockReturnValue({});
      mockRepository.save.mockRejectedValue(new Error('Database error'));

      await expect(service.create(createTaskDto)).rejects.toThrow(
        'Failed to create task: Database error',
      );
    });
  });

  describe('findAllPaginated', () => {
    it('should return paginated tasks with default pagination', async () => {
      const paginationDto: PaginatedTasksDto = {};
      const mockTasks: Task[] = [
        {
          id: 1,
          title: 'Task 1',
          description: 'Description 1',
          createdAt: new Date('2023-01-01'),
          updatedAt: new Date('2023-01-01'),
        },
        {
          id: 2,
          title: 'Task 2',
          description: 'Description 2',
          createdAt: new Date('2023-01-02'),
          updatedAt: new Date('2023-01-02'),
        },
      ];

      mockRepository.findAndCount.mockResolvedValue([mockTasks, 2]);

      const result = await service.findAllPaginated(paginationDto);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        skip: 0,
        take: 5,
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
    });

    it('should return paginated tasks with custom pagination', async () => {
      const paginationDto: PaginatedTasksDto = {
        page: 2,
        limit: 3,
      };
      const mockTasks: Task[] = [
        {
          id: 4,
          title: 'Task 4',
          description: 'Description 4',
          createdAt: new Date('2023-01-04'),
          updatedAt: new Date('2023-01-04'),
        },
      ];

      mockRepository.findAndCount.mockResolvedValue([mockTasks, 7]);

      const result = await service.findAllPaginated(paginationDto);

      expect(mockRepository.findAndCount).toHaveBeenCalledWith({
        skip: 3, // (page - 1) * limit = (2 - 1) * 3 = 3
        take: 3,
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual({
        data: mockTasks,
        total: 7,
        page: 2,
        limit: 3,
        totalPages: 3, // Math.ceil(7 / 3) = 3
      });
    });

    it('should throw error when fetch fails', async () => {
      const paginationDto: PaginatedTasksDto = {};
      mockRepository.findAndCount.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(service.findAllPaginated(paginationDto)).rejects.toThrow(
        'Failed to fetch tasks: Database error',
      );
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

      mockRepository.findOne.mockResolvedValue(expectedTask);

      const result = await service.findOne(1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(expectedTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
      await expect(service.findOne(999)).rejects.toThrow(
        'Task with ID 999 not found',
      );
    });

    it('should throw error when fetch fails', async () => {
      mockRepository.findOne.mockRejectedValue(new Error('Database error'));

      await expect(service.findOne(1)).rejects.toThrow(
        'Failed to fetch task: Database error',
      );
    });
  });

  describe('update', () => {
    it('should update a task', async () => {
      const existingTask: Task = {
        id: 1,
        title: 'Original Title',
        description: 'Original Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Title',
        description: 'Updated Description',
      };

      const updatedTask: Task = {
        ...existingTask,
        title: 'Updated Title',
        description: 'Updated Description',
      };

      mockRepository.findOne.mockResolvedValue(existingTask);
      mockRepository.save.mockResolvedValue(updatedTask);

      const result = await service.update(1, updateTaskDto);

      expect(mockRepository.save).toHaveBeenCalledWith(updatedTask);
      expect(result).toEqual(updatedTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      const updateTaskDto: UpdateTaskDto = {
        title: 'Updated Title',
      };

      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.update(999, updateTaskDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should remove a task', async () => {
      const existingTask: Task = {
        id: 1,
        title: 'Test Task',
        description: 'Test Description',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockRepository.findOne.mockResolvedValue(existingTask);
      mockRepository.remove.mockResolvedValue(existingTask);

      await service.remove(1);

      expect(mockRepository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(mockRepository.remove).toHaveBeenCalledWith(existingTask);
    });

    it('should throw NotFoundException when task not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(999)).rejects.toThrow(NotFoundException);
    });
  });
});
