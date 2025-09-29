import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { TaskService } from "../services/taskService";
import { Task } from "../types/Task";

// Mock the TaskService
jest.mock("../services/taskService");
const mockedTaskService = TaskService as jest.Mocked<typeof TaskService>;

describe("End-to-End Integration Tests", () => {
  const mockTasks: Task[] = [
    {
      id: 1,
      title: "Learn React",
      description: "Complete React tutorial",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      title: "Build Todo App",
      description: "Create a full-stack todo application",
      createdAt: "2023-01-02T00:00:00.000Z",
      updatedAt: "2023-01-02T00:00:00.000Z",
    },
    {
      id: 3,
      title: "Write Tests",
      description: "Add comprehensive test coverage",
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-03T00:00:00.000Z",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Complete User Workflow", () => {
    it("should handle complete CRUD workflow: create → read → update → delete", async () => {
      const user = userEvent.setup();

      // Initial load with empty state
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 5,
        totalPages: 0,
      });

      render(<App />);

      // Verify empty state
      await waitFor(() => {
        expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
      });

      // Create a new task
      const newTask: Task = {
        id: 1,
        title: "New Task",
        description: "New Description",
        createdAt: "2023-01-01T00:00:00.000Z",
        updatedAt: "2023-01-01T00:00:00.000Z",
      };

      mockedTaskService.createTask.mockResolvedValue(newTask);
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [newTask],
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      // Click Add Task button
      const addButton = screen.getByRole("button", { name: /add task/i });
      await user.click(addButton);

      // Fill and submit form
      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const submitButton = screen.getByRole("button", { name: /add task/i });

      await user.type(titleInput, "New Task");
      await user.type(descriptionInput, "New Description");
      await user.click(submitButton);

      // Verify task was created and appears in list
      await waitFor(() => {
        expect(mockedTaskService.createTask).toHaveBeenCalledWith({
          title: "New Task",
          description: "New Description",
        });
      });

      // The original code was correct for a single waitFor, but to be more robust and avoid false positives,
      // split into two separate waitFor calls, one for each assertion.
      await waitFor(() => {
        expect(screen.getByText("New Task")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("New Description")).toBeInTheDocument();
      });

      // Update the task
      const updatedTask: Task = {
        ...newTask,
        title: "Updated Task",
        description: "Updated Description",
        updatedAt: "2023-01-02T00:00:00.000Z",
      };

      mockedTaskService.updateTask.mockResolvedValue(updatedTask);
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [updatedTask],
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      // Click Edit button
      const editButton = screen.getByRole("button", { name: /edit/i });
      await user.click(editButton);

      // Update form
      const editTitleInput = screen.getByDisplayValue("New Task");
      const editSubmitButton = screen.getByRole("button", {
        name: /update task/i,
      });

      await user.clear(editTitleInput);
      await user.type(editTitleInput, "Updated Task");
      await user.click(editSubmitButton);

      // Verify task was updated
      await waitFor(() => {
        expect(mockedTaskService.updateTask).toHaveBeenCalledWith(1, {
          title: "Updated Task",
          description: "New Description",
        });
      });

      await waitFor(() => {
        expect(screen.getByText("Updated Task")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("New Task")).not.toBeInTheDocument();
      });

      // Delete the task
      mockedTaskService.deleteTask.mockResolvedValue();
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 5,
        totalPages: 0,
      });

      // Click Delete button
      const deleteButton = screen.getByRole("button", { name: /delete/i });
      await user.click(deleteButton);

      // Verify task was deleted
      await waitFor(() => {
        expect(mockedTaskService.deleteTask).toHaveBeenCalledWith(1);
      });

      await waitFor(() => {
        expect(screen.queryByText("Updated Task")).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
      });
    });

    it("should handle pagination workflow with multiple tasks", async () => {
      const user = userEvent.setup();

      // Mock 12 tasks for pagination testing
      const allTasks = Array.from({ length: 12 }, (_, i) => ({
        id: i + 1,
        title: `Task ${i + 1}`,
        description: `Description ${i + 1}`,
        createdAt: `2023-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
        updatedAt: `2023-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
      }));

      // Initial load - page 1
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: allTasks.slice(0, 5), // First 5 tasks
        total: 12,
        page: 1,
        limit: 5,
        totalPages: 3,
      });

      render(<App />);

      // Verify pagination controls appear
      await waitFor(() => {
        expect(screen.getByTestId("pagination")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
      });

      // Verify first 5 tasks are displayed
      await waitFor(() => {
        expect(screen.getByText("Task 1")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 5")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("Task 6")).not.toBeInTheDocument();
      });

      // Navigate to page 2
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: allTasks.slice(5, 10), // Next 5 tasks
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
      });

      const nextButton = screen.getByRole("button", { name: /next/i });
      await user.click(nextButton);

      // Verify page 2 content
      await waitFor(() => {
        expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 6")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 10")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("Task 1")).not.toBeInTheDocument();
      });

      // Navigate to page 3
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: allTasks.slice(10, 12), // Last 2 tasks
        total: 12,
        page: 3,
        limit: 5,
        totalPages: 3,
      });

      const nextButton2 = screen.getByRole("button", { name: /next/i });
      await user.click(nextButton2);

      // Verify page 3 content
      await waitFor(() => {
        expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 11")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 12")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("Task 6")).not.toBeInTheDocument();
      });

      // Navigate back to page 2
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: allTasks.slice(5, 10),
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
      });

      const prevButton = screen.getByRole("button", { name: /previous/i });
      await user.click(prevButton);

      // Verify back to page 2
      await waitFor(() => {
        expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Task 6")).toBeInTheDocument();
      });
    });

    it("should handle search functionality with real-time filtering", async () => {
      const user = userEvent.setup();

      // Initial load with all tasks
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 3,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      render(<App />);

      // Verify all tasks are displayed
      await waitFor(() => {
        expect(screen.getByText("Learn React")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Build Todo App")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Write Tests")).toBeInTheDocument();
      });

      // Search for "React"
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [mockTasks[0]], // Only "Learn React"
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      const searchInput = screen.getByPlaceholderText(/search tasks/i);
      await user.type(searchInput, "React");

      // Verify filtered results
      await waitFor(() => {
        expect(screen.getByText("Learn React")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("Build Todo App")).not.toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.queryByText("Write Tests")).not.toBeInTheDocument();
      });

      // Clear search
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 3,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      await user.clear(searchInput);

      // Verify all tasks are displayed again
      await waitFor(() => {
        expect(screen.getByText("Learn React")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Build Todo App")).toBeInTheDocument();
      });
      await waitFor(() => {
        expect(screen.getByText("Write Tests")).toBeInTheDocument();
      });
    });

    it("should handle error states gracefully", async () => {
      // Mock API error
      mockedTaskService.getAllTasks.mockRejectedValue(
        new Error("Network error")
      );

      render(<App />);

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed to load tasks/i)).toBeInTheDocument();
      });

      // Verify loading state is cleared
      expect(screen.queryByText(/loading tasks/i)).not.toBeInTheDocument();
    });

    it("should handle form validation errors", async () => {
      const user = userEvent.setup();

      // Initial load
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 5,
        totalPages: 0,
      });

      render(<App />);

      // Open modal
      const addButton = screen.getByRole("button", { name: /add task/i });
      await user.click(addButton);

      // Try to submit empty form
      const submitButton = screen.getByRole("button", { name: /add task/i });
      await user.click(submitButton);

      // Verify validation error
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      expect(mockedTaskService.createTask).not.toHaveBeenCalled();

      // Try to submit with title too long
      const titleInput = screen.getByLabelText(/title/i);
      await user.type(titleInput, "a".repeat(256));
      await user.click(submitButton);

      // Verify validation error
      expect(
        screen.getByText(/title must be less than 255 characters/i)
      ).toBeInTheDocument();
      expect(mockedTaskService.createTask).not.toHaveBeenCalled();
    });
  });
});
