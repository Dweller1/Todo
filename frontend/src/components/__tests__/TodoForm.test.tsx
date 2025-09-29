import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoForm } from "../TodoForm";
import { Todo } from "../../types/Todo";

describe("TodoForm", () => {
  const mockOnSubmit = jest.fn();
  const mockOnCancel = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Create Mode", () => {
    it("should render form with empty fields", () => {
      render(<TodoForm onSubmit={mockOnSubmit} />);

      expect(screen.getByTestId("todo-form")).toBeInTheDocument();
      expect(screen.getByTestId("title-input")).toHaveValue("");
      expect(screen.getByTestId("description-input")).toHaveValue("");
      expect(screen.getByTestId("submit-button")).toHaveTextContent("Add Todo");
      expect(screen.queryByTestId("cancel-button")).not.toBeInTheDocument();
    });

    it("should submit form with valid data", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const titleInput = screen.getByTestId("title-input");
      const descriptionInput = screen.getByTestId("description-input");
      const submitButton = screen.getByTestId("submit-button");

      await user.type(titleInput, "Test Todo");
      await user.type(descriptionInput, "Test Description");
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: "Test Todo",
        description: "Test Description",
      });
    });

    it("should submit form with only title", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const titleInput = screen.getByTestId("title-input");
      const submitButton = screen.getByTestId("submit-button");

      await user.type(titleInput, "Test Todo");
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: "Test Todo",
        description: undefined,
      });
    });

    it("should show validation error for empty title", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const submitButton = screen.getByTestId("submit-button");
      await user.click(submitButton);

      expect(screen.getByTestId("title-error")).toHaveTextContent(
        "Title is required"
      );
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it("should show validation error for title too long", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const titleInput = screen.getByTestId("title-input");
      const submitButton = screen.getByTestId("submit-button");

      const longTitle = "a".repeat(256);
      await user.type(titleInput, longTitle);
      await user.click(submitButton);

      expect(screen.getByTestId("title-error")).toHaveTextContent(
        "Title must be less than 255 characters"
      );
      expect(mockOnSubmit).not.toHaveBeenCalled();
    });

    it("should clear validation error when user starts typing", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const submitButton = screen.getByTestId("submit-button");
      await user.click(submitButton);

      expect(screen.getByTestId("title-error")).toBeInTheDocument();

      const titleInput = screen.getByTestId("title-input");
      await user.type(titleInput, "Test");

      await waitFor(() => {
        expect(screen.queryByTestId("title-error")).not.toBeInTheDocument();
      });
    });

    it("should reset form after successful submission", async () => {
      const user = userEvent.setup();
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const titleInput = screen.getByTestId("title-input");
      const descriptionInput = screen.getByTestId("description-input");
      const submitButton = screen.getByTestId("submit-button");

      await user.type(titleInput, "Test Todo");
      await user.type(descriptionInput, "Test Description");
      await user.click(submitButton);

      expect(titleInput).toHaveValue("");
      expect(descriptionInput).toHaveValue("");
    });
  });

  describe("Edit Mode", () => {
    const mockTodo: Todo = {
      id: 1,
      title: "Existing Todo",
      description: "Existing Description",
      completed: false,
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    };

    it("should render form with initial data", () => {
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          initialData={mockTodo}
          isEditing={true}
        />
      );

      expect(screen.getByTestId("title-input")).toHaveValue("Existing Todo");
      expect(screen.getByTestId("description-input")).toHaveValue(
        "Existing Description"
      );
      expect(screen.getByTestId("submit-button")).toHaveTextContent(
        "Update Todo"
      );
      expect(screen.getByTestId("cancel-button")).toBeInTheDocument();
    });

    it("should submit updated data", async () => {
      const user = userEvent.setup();
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          initialData={mockTodo}
          isEditing={true}
        />
      );

      const titleInput = screen.getByTestId("title-input");
      const submitButton = screen.getByTestId("submit-button");

      await user.clear(titleInput);
      await user.type(titleInput, "Updated Todo");
      await user.click(submitButton);

      expect(mockOnSubmit).toHaveBeenCalledWith({
        title: "Updated Todo",
        description: "Existing Description",
      });
    });

    it("should call onCancel when cancel button is clicked", async () => {
      const user = userEvent.setup();
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          initialData={mockTodo}
          isEditing={true}
        />
      );

      const cancelButton = screen.getByTestId("cancel-button");
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalled();
    });

    it("should not reset form after submission in edit mode", async () => {
      const user = userEvent.setup();
      render(
        <TodoForm
          onSubmit={mockOnSubmit}
          onCancel={mockOnCancel}
          initialData={mockTodo}
          isEditing={true}
        />
      );

      const titleInput = screen.getByTestId("title-input");
      const submitButton = screen.getByTestId("submit-button");

      await user.click(submitButton);

      expect(titleInput).toHaveValue("Existing Todo");
    });
  });

  describe("Accessibility", () => {
    it("should have proper labels and placeholders", () => {
      render(<TodoForm onSubmit={mockOnSubmit} />);

      expect(screen.getByLabelText("Title *")).toBeInTheDocument();
      expect(screen.getByLabelText("Description")).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("Enter todo title")
      ).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText("Enter todo description (optional)")
      ).toBeInTheDocument();
    });

    it("should have proper form structure", () => {
      render(<TodoForm onSubmit={mockOnSubmit} />);

      const form = screen.getByTestId("todo-form");
      expect(form.tagName).toBe("FORM");
    });
  });
});
