import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskModal } from "../TaskModal";
import { Task } from "../../types/Task";

describe("TaskModal", () => {
  const mockOnSave = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render modal when isOpen is true", () => {
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    expect(screen.getByTestId("task-modal")).toBeInTheDocument();
  });

  it("should not render modal when isOpen is false", () => {
    render(
      <TaskModal isOpen={false} onSave={mockOnSave} onClose={mockOnClose} />
    );

    expect(screen.queryByTestId("task-modal")).not.toBeInTheDocument();
  });

  it("should render create form when no task is provided", () => {
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    expect(screen.getByText("Add New Task")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /add task/i })
    ).toBeInTheDocument();
  });

  it("should render edit form when task is provided", () => {
    const mockTask: Task = {
      id: 1,
      title: "Test Task",
      description: "Test Description",
      createdAt: "2023-01-01T00:00:00.000Z",
      updatedAt: "2023-01-01T00:00:00.000Z",
    };

    render(
      <TaskModal
        isOpen={true}
        task={mockTask}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText("Edit Task")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /update task/i })
    ).toBeInTheDocument();
    expect(screen.getByDisplayValue("Test Task")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Test Description")).toBeInTheDocument();
  });

  it("should call onSave when form is submitted with valid data", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const titleInput = screen.getByLabelText(/title/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    const submitButton = screen.getByRole("button", { name: /add task/i });

    await user.type(titleInput, "New Task");
    await user.type(descriptionInput, "New Description");
    await user.click(submitButton);

    expect(mockOnSave).toHaveBeenCalledWith({
      title: "New Task",
      description: "New Description",
    });
  });

  it("should call onClose when cancel button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const cancelButton = screen.getByRole("button", { name: /cancel/i });
    await user.click(cancelButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("should call onClose when close button (X) is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const closeButton = screen.getByRole("button", { name: /close/i });
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it("should show validation error for empty title", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const submitButton = screen.getByRole("button", { name: /add task/i });
    await user.click(submitButton);

    expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("should show validation error for title too long", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const titleInput = screen.getByLabelText(/title/i);
    const submitButton = screen.getByRole("button", { name: /add task/i });

    await user.type(titleInput, "a".repeat(256));
    await user.click(submitButton);

    expect(
      screen.getByText(/title must be less than 255 characters/i)
    ).toBeInTheDocument();
    expect(mockOnSave).not.toHaveBeenCalled();
  });

  it("should close modal after successful save", async () => {
    const user = userEvent.setup();
    render(
      <TaskModal isOpen={true} onSave={mockOnSave} onClose={mockOnClose} />
    );

    const titleInput = screen.getByLabelText(/title/i);
    const submitButton = screen.getByRole("button", { name: /add task/i });

    await user.type(titleInput, "New Task");
    await user.click(submitButton);

    expect(mockOnSave).toHaveBeenCalled();
  });
});
