import axios from "axios";
import { Todo, CreateTodoDto, UpdateTodoDto } from "../types/Todo";
import { API_CONFIG } from "../config/api";

const API_BASE_URL = API_CONFIG.BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export class TodoService {
  /**
   * Fetch all todos from the API
   * @returns Promise<Todo[]> - Array of todos
   */
  static async getAllTodos(): Promise<Todo[]> {
    try {
      const response = await api.get<Todo[]>("/todos");
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch todos: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Fetch a single todo by ID
   * @param id - Todo ID
   * @returns Promise<Todo> - The todo
   */
  static async getTodoById(id: number): Promise<Todo> {
    try {
      const response = await api.get<Todo>(`/todos/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch todo: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Create a new todo
   * @param todoData - Todo creation data
   * @returns Promise<Todo> - The created todo
   */
  static async createTodo(todoData: CreateTodoDto): Promise<Todo> {
    try {
      const response = await api.post<Todo>("/todos", todoData);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create todo: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Update an existing todo
   * @param id - Todo ID
   * @param todoData - Todo update data
   * @returns Promise<Todo> - The updated todo
   */
  static async updateTodo(id: number, todoData: UpdateTodoDto): Promise<Todo> {
    try {
      const response = await api.patch<Todo>(`/todos/${id}`, todoData);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to update todo: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete a todo
   * @param id - Todo ID
   * @returns Promise<void>
   */
  static async deleteTodo(id: number): Promise<void> {
    try {
      await api.delete(`/todos/${id}`);
    } catch (error) {
      throw new Error(
        `Failed to delete todo: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }
}
