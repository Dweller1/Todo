import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoItem } from "../TodoItem";
import { Todo } from "../../types/Todo";

describe("TodoItem", () => {
  const mockOnToggle = jest.fn();
  const mockOnDelete = jest.fn();
  const mockOnEdit = jest.fn();

  const mockTodo: Todo = {
    id: 1,
    title: "Test Todo",
    description: "Test Description",
    completed: false,
    createdAt: "2023-01-01T00:00:00.000Z",
    updatedAt: "2023-01-01T00:00:00.000Z",
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render todo item with all information", () => {
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByTestId("todo-item-1")).toBeInTheDocument();
    expect(screen.getByText("Test Todo")).toBeInTheDocument();
    expect(screen.getByText("Test Description")).toBeInTheDocument();
    expect(screen.getByTestId("todo-checkbox-1")).not.toBeChecked();
    expect(screen.getByTestId("edit-button-1")).toBeInTheDocument();
    expect(screen.getByTestId("delete-button-1")).toBeInTheDocument();
  });

  it("should render completed todo with strikethrough styling", () => {
    const completedTodo: Todo = {
      ...mockTodo,
      completed: true,
    };

    render(
      <TodoItem
        todo={completedTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByTestId("todo-checkbox-1")).toBeChecked();
    expect(screen.getByTestId("todo-item-1")).toHaveClass("completed");
  });

  it("should render todo without description", () => {
    const todoWithoutDescription: Todo = {
      ...mockTodo,
      description: undefined,
    };

    render(
      <TodoItem
        todo={todoWithoutDescription}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText("Test Todo")).toBeInTheDocument();
    expect(screen.queryByText("Test Description")).not.toBeInTheDocument();
  });

  it("should call onToggle when checkbox is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    const checkbox = screen.getByTestId("todo-checkbox-1");
    await user.click(checkbox);

    expect(mockOnToggle).toHaveBeenCalledWith(1);
  });

  it("should call onDelete when delete button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    const deleteButton = screen.getByTestId("delete-button-1");
    await user.click(deleteButton);

    expect(mockOnDelete).toHaveBeenCalledWith(1);
  });

  it("should call onEdit when edit button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    const editButton = screen.getByTestId("edit-button-1");
    await user.click(editButton);

    expect(mockOnEdit).toHaveBeenCalledWith(mockTodo);
  });

  it("should display formatted creation date", () => {
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText("Created: 1/1/2023")).toBeInTheDocument();
  });

  it("should display updated date when different from creation date", () => {
    const updatedTodo: Todo = {
      ...mockTodo,
      updatedAt: "2023-01-02T00:00:00.000Z",
    };

    render(
      <TodoItem
        todo={updatedTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText("Created: 1/1/2023")).toBeInTheDocument();
    expect(screen.getByText("Updated: 1/2/2023")).toBeInTheDocument();
  });

  it("should not display updated date when same as creation date", () => {
    render(
      <TodoItem
        todo={mockTodo}
        onToggle={mockOnToggle}
        onDelete={mockOnDelete}
        onEdit={mockOnEdit}
      />
    );

    expect(screen.getByText("Created: 1/1/2023")).toBeInTheDocument();
    expect(screen.queryByText(/Updated:/)).not.toBeInTheDocument();
  });

  describe("Accessibility", () => {
    it("should have proper aria labels for checkbox", () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      );

      const checkbox = screen.getByTestId("todo-checkbox-1");
      expect(checkbox).toHaveAttribute(
        "aria-label",
        'Mark todo "Test Todo" as incomplete'
      );
    });

    it("should have proper aria labels for completed todo checkbox", () => {
      const completedTodo: Todo = {
        ...mockTodo,
        completed: true,
      };

      render(
        <TodoItem
          todo={completedTodo}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      );

      const checkbox = screen.getByTestId("todo-checkbox-1");
      expect(checkbox).toHaveAttribute(
        "aria-label",
        'Mark todo "Test Todo" as complete'
      );
    });

    it("should have proper aria labels for buttons", () => {
      render(
        <TodoItem
          todo={mockTodo}
          onToggle={mockOnToggle}
          onDelete={mockOnDelete}
          onEdit={mockOnEdit}
        />
      );

      const editButton = screen.getByTestId("edit-button-1");
      const deleteButton = screen.getByTestId("delete-button-1");

      expect(editButton).toHaveAttribute("aria-label", 'Edit todo "Test Todo"');
      expect(deleteButton).toHaveAttribute(
        "aria-label",
        'Delete todo "Test Todo"'
      );
    });
  });
});

