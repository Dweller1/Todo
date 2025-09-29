import React from "react";
import { render, screen } from "@testing-library/react";
import { TodoList } from "../TodoList";
import { Todo } from "../../types/Todo";

describe("TodoList", () => {
  const mockOnToggleTodo = jest.fn();
  const mockOnDeleteTodo = jest.fn();
  const mockOnEditTodo = jest.fn();

  const mockTodos: Todo[] = [
    {
      id: 1,
      title: "Todo 1",
      description: "Description 1",
      completed: false,
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    },
    {
      id: 2,
      title: "Todo 2",
      description: "Description 2",
      completed: true,
      createdAt: "2023-01-02T00:00:00.000Z",
      updatedAt: "2023-01-02T00:00:00.000Z",
    },
    {
      id: 3,
      title: "Todo 3",
      description: "Description 3",
      completed: false,
      createdAt: "2023-01-03T00:00:00.000Z",
      updatedAt: "2023-01-03T00:00:00.000Z",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Loading State", () => {
    it("should display loading message when loading", () => {
      render(
        <TodoList
          todos={[]}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
          loading={true}
        />
      );

      expect(screen.getByTestId("todo-list-loading")).toBeInTheDocument();
      expect(screen.getByText("Loading todos...")).toBeInTheDocument();
    });
  });

  describe("Error State", () => {
    it("should display error message when error occurs", () => {
      const errorMessage = "Failed to fetch todos";
      render(
        <TodoList
          todos={[]}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
          error={errorMessage}
        />
      );

      expect(screen.getByTestId("todo-list-error")).toBeInTheDocument();
      expect(screen.getByText("Error loading todos")).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });
  });

  describe("Empty State", () => {
    it("should display empty message when no todos", () => {
      render(
        <TodoList
          todos={[]}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      expect(screen.getByTestId("todo-list-empty")).toBeInTheDocument();
      expect(screen.getByText("No todos yet")).toBeInTheDocument();
      expect(
        screen.getByText("Create your first todo to get started!")
      ).toBeInTheDocument();
    });
  });

  describe("Todo List", () => {
    it("should render all todos", () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      expect(screen.getByTestId("todo-list")).toBeInTheDocument();
      expect(screen.getByTestId("todo-item-1")).toBeInTheDocument();
      expect(screen.getByTestId("todo-item-2")).toBeInTheDocument();
      expect(screen.getByTestId("todo-item-3")).toBeInTheDocument();
    });

    it("should display correct todo statistics", () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      expect(screen.getByTestId("total-todos")).toHaveTextContent("Total: 3");
      expect(screen.getByTestId("completed-todos")).toHaveTextContent(
        "Completed: 1"
      );
      expect(screen.getByTestId("pending-todos")).toHaveTextContent(
        "Pending: 2"
      );
    });

    it("should pass correct props to TodoItem components", () => {
      render(
        <TodoList
          todos={mockTodos}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      // Check that all todos are rendered with correct titles
      expect(screen.getByText("Todo 1")).toBeInTheDocument();
      expect(screen.getByText("Todo 2")).toBeInTheDocument();
      expect(screen.getByText("Todo 3")).toBeInTheDocument();
    });
  });

  describe("Statistics Calculation", () => {
    it("should calculate statistics correctly for all completed todos", () => {
      const allCompletedTodos: Todo[] = mockTodos.map((todo) => ({
        ...todo,
        completed: true,
      }));

      render(
        <TodoList
          todos={allCompletedTodos}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      expect(screen.getByTestId("total-todos")).toHaveTextContent("Total: 3");
      expect(screen.getByTestId("completed-todos")).toHaveTextContent(
        "Completed: 3"
      );
      expect(screen.getByTestId("pending-todos")).toHaveTextContent(
        "Pending: 0"
      );
    });

    it("should calculate statistics correctly for all pending todos", () => {
      const allPendingTodos: Todo[] = mockTodos.map((todo) => ({
        ...todo,
        completed: false,
      }));

      render(
        <TodoList
          todos={allPendingTodos}
          onToggleTodo={mockOnToggleTodo}
          onDeleteTodo={mockOnDeleteTodo}
          onEditTodo={mockOnEditTodo}
        />
      );

      expect(screen.getByTestId("total-todos")).toHaveTextContent("Total: 3");
      expect(screen.getByTestId("completed-todos")).toHaveTextContent(
        "Completed: 0"
      );
      expect(screen.getByTestId("pending-todos")).toHaveTextContent(
        "Pending: 3"
      );
    });
  });
});

