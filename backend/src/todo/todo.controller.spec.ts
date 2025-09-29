import { Test, TestingModule } from '@nestjs/testing';
import { TodoController } from './todo.controller';
import { TodoService } from './todo.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from '../todo.entity';
import { NotFoundException } from '@nestjs/common';

describe('TodoController', () => {
  let controller: TodoController;
  let service: TodoService;

  const mockTodoService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodoController],
      providers: [
        {
          provide: TodoService,
          useValue: mockTodoService,
        },
      ],
    }).compile();

    controller = module.get<TodoController>(TodoController);
    service = module.get<TodoService>(TodoService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new todo', async () => {
      const createTodoDto: CreateTodoDto = {
        title: 'Test Todo',
        description: 'Test Description',
      };

      const expectedTodo: Todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test Description',
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTodoService.create.mockResolvedValue(expectedTodo);

      const result = await controller.create(createTodoDto);

      expect(mockTodoService.create).toHaveBeenCalledWith(createTodoDto);
      expect(result).toEqual(expectedTodo);
    });
  });

  describe('findAll', () => {
    it('should return all todos', async () => {
      const expectedTodos: Todo[] = [
        {
          id: 1,
          title: 'Todo 1',
          description: 'Description 1',
          completed: false,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 2,
          title: 'Todo 2',
          description: 'Description 2',
          completed: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockTodoService.findAll.mockResolvedValue(expectedTodos);

      const result = await controller.findAll();

      expect(mockTodoService.findAll).toHaveBeenCalled();
      expect(result).toEqual(expectedTodos);
    });
  });

  describe('findOne', () => {
    it('should return a todo by id', async () => {
      const expectedTodo: Todo = {
        id: 1,
        title: 'Test Todo',
        description: 'Test Description',
        completed: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTodoService.findOne.mockResolvedValue(expectedTodo);

      const result = await controller.findOne(1);

      expect(mockTodoService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(expectedTodo);
    });

    it('should throw NotFoundException when todo not found', async () => {
      mockTodoService.findOne.mockRejectedValue(
        new NotFoundException('Todo with ID 999 not found'),
      );

      await expect(controller.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a todo', async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: 'Updated Title',
        completed: true,
      };

      const updatedTodo: Todo = {
        id: 1,
        title: 'Updated Title',
        description: 'Test Description',
        completed: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockTodoService.update.mockResolvedValue(updatedTodo);

      const result = await controller.update(1, updateTodoDto);

      expect(mockTodoService.update).toHaveBeenCalledWith(1, updateTodoDto);
      expect(result).toEqual(updatedTodo);
    });
  });

  describe('remove', () => {
    it('should remove a todo', async () => {
      mockTodoService.remove.mockResolvedValue(undefined);

      await controller.remove(1);

      expect(mockTodoService.remove).toHaveBeenCalledWith(1);
    });
  });
});

