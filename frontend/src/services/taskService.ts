import axios from "axios";
import {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  PaginatedTasksResponse,
} from "../types/Task";
import { API_CONFIG } from "../config/api";

const API_BASE_URL = API_CONFIG.BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export class TaskService {
  /**
   * Get all tasks with pagination
   */
  static async getAllTasks(
    page: number = 1,
    limit: number = 5,
    search?: string
  ): Promise<PaginatedTasksResponse> {
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (search && search.trim()) {
        params.append("search", search.trim());
      }

      const url = `/tasks?${params.toString()}`;
      const response = await api.get(url);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch tasks: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Get a single task by ID
   */
  static async getTaskById(id: number): Promise<Task> {
    try {
      const response = await api.get(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to fetch task: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Create a new task
   */
  static async createTask(createTaskDto: CreateTaskDto): Promise<Task> {
    try {
      const response = await api.post("/tasks", createTaskDto);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to create task: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Update an existing task
   */
  static async updateTask(
    id: number,
    updateTaskDto: UpdateTaskDto
  ): Promise<Task> {
    try {
      const response = await api.patch(`/tasks/${id}`, updateTaskDto);
      return response.data;
    } catch (error) {
      throw new Error(
        `Failed to update task: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Delete a task
   */
  static async deleteTask(id: number): Promise<void> {
    try {
      await api.delete(`/tasks/${id}`);
    } catch (error) {
      throw new Error(
        `Failed to delete task: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }
}
