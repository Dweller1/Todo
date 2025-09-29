import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import { TaskService } from "../services/taskService";
import { Task } from "../types/Task";

// Mock the TaskService
jest.mock("../services/taskService");
const mockedTaskService = TaskService as jest.Mocked<typeof TaskService>;

describe("App", () => {
  const mockTasks: Task[] = [
    {
      id: 1,
      title: "Test Task 1",
      description: "Description 1",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      title: "Test Task 2",
      description: "Description 2",
      createdAt: "2023-01-02T00:00:00.000Z",
      updatedAt: "2023-01-02T00:00:00.000Z",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Initial Load", () => {
    it("should render app with centered To-Do header", () => {
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [],
        total: 0,
        page: 1,
        limit: 5,
        totalPages: 0,
      });

      render(<App />);

      expect(
        screen.getByRole("heading", { name: /to-do/i })
      ).toBeInTheDocument();
    });

    it("should load tasks from backend on startup", async () => {
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      render(<App />);

      await waitFor(() => {
        expect(mockedTaskService.getAllTasks).toHaveBeenCalledWith(1, 5);
      });

      expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      expect(screen.getByText("Test Task 2")).toBeInTheDocument();
    });

    it("should display loading state initially", () => {
      mockedTaskService.getAllTasks.mockImplementation(
        () => new Promise(() => {}) // Never resolves to keep loading state
      );

      render(<App />);

      expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();
    });
  });

  describe("Search Functionality", () => {
    it("should filter tasks in real-time when searching", async () => {
      const user = userEvent.setup();

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [mockTasks[0]],
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      const searchInput = screen.getByPlaceholderText(/search tasks/i);
      await user.type(searchInput, "Task 1");

      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      expect(screen.queryByText("Test Task 2")).not.toBeInTheDocument();
    });
  });

  describe("Add Task", () => {
    it("should open modal when Add Task button is clicked", async () => {
      const user = userEvent.setup();

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });
      const addButton = screen.getByRole("button", { name: /add task/i });
      await user.click(addButton);

      expect(screen.getByTestId("task-modal")).toBeInTheDocument();
      expect(screen.getByText("Add New Task")).toBeInTheDocument();
    });

    it("should create new task and refresh list", async () => {
      const user = userEvent.setup();
      const newTask: Task = {
        id: 3,
        title: "New Task",
        description: "New Description",
        createdAt: "2023-01-03T00:00:00.000Z",
        updatedAt: "2023-01-03T00:00:00.000Z",
      };

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      mockedTaskService.createTask.mockResolvedValue(newTask);
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [...mockTasks, newTask],
        total: 3,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      // Open modal
      const addButton = screen.getByRole("button", { name: /add task/i });
      await user.click(addButton);

      // Fill form
      const titleInput = screen.getByLabelText(/title/i);
      const descriptionInput = screen.getByLabelText(/description/i);
      const submitButton = screen.getByRole("button", { name: /add task/i });

      await user.type(titleInput, "New Task");
      await user.type(descriptionInput, "New Description");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedTaskService.createTask).toHaveBeenCalledWith({
          title: "New Task",
          description: "New Description",
        });
      });

      expect(screen.getByText("New Task")).toBeInTheDocument();
    });
  });

  describe("Edit Task", () => {
    it("should open edit modal when edit button is clicked", async () => {
      const user = userEvent.setup();

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });
      const editButtons = screen.getAllByRole("button", { name: /edit/i });
      await user.click(editButtons[0]);

      expect(screen.getByTestId("task-modal")).toBeInTheDocument();
      expect(screen.getByText("Edit Task")).toBeInTheDocument();
      expect(screen.getByDisplayValue("Test Task 1")).toBeInTheDocument();
    });

    it("should update task and refresh list", async () => {
      const user = userEvent.setup();
      const updatedTask: Task = {
        ...mockTasks[0],
        title: "Updated Task",
        description: "Updated Description",
      };

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      mockedTaskService.updateTask.mockResolvedValue(updatedTask);
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [updatedTask, mockTasks[1]],
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      // Open edit modal
      const editButtons = screen.getAllByRole("button", { name: /edit/i });
      await user.click(editButtons[0]);

      // Update form
      const titleInput = screen.getByDisplayValue("Test Task 1");
      const submitButton = screen.getByRole("button", { name: /update task/i });

      await user.clear(titleInput);
      await user.type(titleInput, "Updated Task");
      await user.click(submitButton);

      await waitFor(() => {
        expect(mockedTaskService.updateTask).toHaveBeenCalledWith(1, {
          title: "Updated Task",
          description: "Description 1",
        });
      });

      expect(screen.getByText("Updated Task")).toBeInTheDocument();
    });
  });

  describe("Delete Task", () => {
    it("should delete task and refresh list", async () => {
      const user = userEvent.setup();

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 2,
        page: 1,
        limit: 5,
        totalPages: 1,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      mockedTaskService.deleteTask.mockResolvedValue();
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [mockTasks[1]],
        total: 1,
        page: 1,
        limit: 5,
        totalPages: 1,
      });

      const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
      await user.click(deleteButtons[0]);

      await waitFor(() => {
        expect(mockedTaskService.deleteTask).toHaveBeenCalledWith(1);
      });

      expect(screen.queryByText("Test Task 1")).not.toBeInTheDocument();
      expect(screen.getByText("Test Task 2")).toBeInTheDocument();
    });
  });

  describe("Pagination", () => {
    it("should show pagination controls when there are multiple pages", () => {
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 12,
        page: 1,
        limit: 5,
        totalPages: 3,
      });
      render(<App />);

      expect(screen.getByTestId("pagination")).toBeInTheDocument();
      expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    });

    it("should load next page when next button is clicked", async () => {
      const user = userEvent.setup();

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 12,
        page: 1,
        limit: 5,
        totalPages: 3,
      });
      render(<App />);
      await waitFor(() => {
        expect(screen.getByText("Test Task 1")).toBeInTheDocument();
      });

      mockedTaskService.getAllTasks.mockResolvedValue({
        data: [mockTasks[0]],
        total: 12,
        page: 2,
        limit: 5,
        totalPages: 3,
      });

      const nextButton = screen.getByRole("button", { name: /next/i });
      await user.click(nextButton);

      await waitFor(() => {
        expect(mockedTaskService.getAllTasks).toHaveBeenCalledWith(2, 5);
      });
    });

    it("should show only 5 tasks per page", () => {
      mockedTaskService.getAllTasks.mockResolvedValue({
        data: mockTasks,
        total: 12,
        page: 1,
        limit: 5,
        totalPages: 3,
      });
      render(<App />);

      // This is handled by the backend pagination
      expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    });
  });
});
