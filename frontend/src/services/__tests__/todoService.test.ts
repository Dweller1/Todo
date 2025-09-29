import axios from "axios";
import { TodoService } from "../todoService";
import { Todo, CreateTodoDto, UpdateTodoDto } from "../../types/Todo";

// Mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("TodoService", () => {
  const mockApi = {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockedAxios.create.mockReturnValue(mockApi as any);
  });

  describe("getAllTodos", () => {
    it("should fetch all todos successfully", async () => {
      const mockTodos: Todo[] = [
        {
          id: 1,
          title: "Test Todo 1",
          description: "Description 1",
          completed: false,
          createdAt: "2023-01-01T00:00:00.000Z",
          updatedAt: "2023-01-01T00:00:00.000Z",
        },
        {
          id: 2,
          title: "Test Todo 2",
          description: "Description 2",
          completed: true,
          createdAt: "2023-01-02T00:00:00.000Z",
          updatedAt: "2023-01-02T00:00:00.000Z",
        },
      ];

      mockApi.get.mockResolvedValue({ data: mockTodos });

      const result = await TodoService.getAllTodos();

      expect(mockApi.get).toHaveBeenCalledWith("/todos");
      expect(result).toEqual(mockTodos);
    });

    it("should throw error when fetch fails", async () => {
      const errorMessage = "Network error";
      mockApi.get.mockRejectedValue(new Error(errorMessage));

      await expect(TodoService.getAllTodos()).rejects.toThrow(
        `Failed to fetch todos: ${errorMessage}`
      );
    });
  });

  describe("getTodoById", () => {
    it("should fetch a todo by id successfully", async () => {
      const mockTodo: Todo = {
        id: 1,
        title: "Test Todo",
        description: "Test Description",
        completed: false,
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      };

      mockApi.get.mockResolvedValue({ data: mockTodo });

      const result = await TodoService.getTodoById(1);

      expect(mockApi.get).toHaveBeenCalledWith("/todos/1");
      expect(result).toEqual(mockTodo);
    });

    it("should throw error when fetch fails", async () => {
      const errorMessage = "Todo not found";
      mockApi.get.mockRejectedValue(new Error(errorMessage));

      await expect(TodoService.getTodoById(1)).rejects.toThrow(
        `Failed to fetch todo: ${errorMessage}`
      );
    });
  });

  describe("createTodo", () => {
    it("should create a todo successfully", async () => {
      const createTodoDto: CreateTodoDto = {
        title: "New Todo",
        description: "New Description",
      };

      const createdTodo: Todo = {
        id: 1,
        title: "New Todo",
        description: "New Description",
        completed: false,
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      };

      mockApi.post.mockResolvedValue({ data: createdTodo });

      const result = await TodoService.createTodo(createTodoDto);

      expect(mockApi.post).toHaveBeenCalledWith("/todos", createTodoDto);
      expect(result).toEqual(createdTodo);
    });

    it("should throw error when creation fails", async () => {
      const createTodoDto: CreateTodoDto = {
        title: "New Todo",
        description: "New Description",
      };

      const errorMessage = "Validation error";
      mockApi.post.mockRejectedValue(new Error(errorMessage));

      await expect(TodoService.createTodo(createTodoDto)).rejects.toThrow(
        `Failed to create todo: ${errorMessage}`
      );
    });
  });

  describe("updateTodo", () => {
    it("should update a todo successfully", async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: "Updated Todo",
        completed: true,
      };

      const updatedTodo: Todo = {
        id: 1,
        title: "Updated Todo",
        description: "Test Description",
        completed: true,
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      };

      mockApi.patch.mockResolvedValue({ data: updatedTodo });

      const result = await TodoService.updateTodo(1, updateTodoDto);

      expect(mockApi.patch).toHaveBeenCalledWith("/todos/1", updateTodoDto);
      expect(result).toEqual(updatedTodo);
    });

    it("should throw error when update fails", async () => {
      const updateTodoDto: UpdateTodoDto = {
        title: "Updated Todo",
      };

      const errorMessage = "Todo not found";
      mockApi.patch.mockRejectedValue(new Error(errorMessage));

      await expect(TodoService.updateTodo(1, updateTodoDto)).rejects.toThrow(
        `Failed to update todo: ${errorMessage}`
      );
    });
  });

  describe("deleteTodo", () => {
    it("should delete a todo successfully", async () => {
      mockApi.delete.mockResolvedValue({});

      await TodoService.deleteTodo(1);

      expect(mockApi.delete).toHaveBeenCalledWith("/todos/1");
    });

    it("should throw error when deletion fails", async () => {
      const errorMessage = "Todo not found";
      mockApi.delete.mockRejectedValue(new Error(errorMessage));

      await expect(TodoService.deleteTodo(1)).rejects.toThrow(
        `Failed to delete todo: ${errorMessage}`
      );
    });
  });
});

