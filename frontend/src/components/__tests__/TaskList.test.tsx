import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskList } from "../TaskList";
import { Task } from "../../types/Task";

describe("TaskList", () => {
  const mockOnEdit = jest.fn();
  const mockOnDelete = jest.fn();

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

  it("should render tasks in a single centered column", () => {
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const taskList = screen.getByTestId("task-list");
    expect(taskList).toBeInTheDocument();
    expect(taskList).toHaveClass("task-list");
  });

  it("should display task title and description", () => {
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    expect(screen.getByText("Test Task 1")).toBeInTheDocument();
    expect(screen.getByText("Description 1")).toBeInTheDocument();
    expect(screen.getByText("Test Task 2")).toBeInTheDocument();
    expect(screen.getByText("Description 2")).toBeInTheDocument();
  });

  it("should display created timestamp", () => {
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    expect(screen.getByText(/created:/i)).toBeInTheDocument();
  });

  it("should display updated timestamp when different from created", () => {
    const taskWithUpdate: Task = {
      ...mockTasks[0],
      updatedAt: "2023-01-02T00:00:00.000Z",
    };

    render(
      <TaskList
        tasks={[taskWithUpdate]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
      />
    );

    expect(screen.getByText(/updated:/i)).toBeInTheDocument();
  });

  it("should render edit and delete buttons for each task", () => {
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });

    expect(editButtons).toHaveLength(2);
    expect(deleteButtons).toHaveLength(2);
  });

  it("should call onEdit when edit button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const editButtons = screen.getAllByRole("button", { name: /edit/i });
    await user.click(editButtons[0]);

    expect(mockOnEdit).toHaveBeenCalledWith(mockTasks[0]);
  });

  it("should call onDelete when delete button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskList tasks={mockTasks} onEdit={mockOnEdit} onDelete={mockOnDelete} />
    );

    const deleteButtons = screen.getAllByRole("button", { name: /delete/i });
    await user.click(deleteButtons[0]);

    expect(mockOnDelete).toHaveBeenCalledWith(mockTasks[0].id);
  });

  it("should display empty state when no tasks", () => {
    render(<TaskList tasks={[]} onEdit={mockOnEdit} onDelete={mockOnDelete} />);

    expect(screen.getByText(/no tasks found/i)).toBeInTheDocument();
  });

  it("should display loading state", () => {
    render(
      <TaskList
        tasks={[]}
        onEdit={mockOnEdit}
        onDelete={mockOnDelete}
        loading={true}
      />
    );

    expect(screen.getByText(/loading tasks/i)).toBeInTheDocument();
  });
});
