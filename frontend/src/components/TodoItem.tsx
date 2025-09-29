import React from "react";
import { Todo } from "../types/Todo";

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (todo: Todo) => void;
}

/**
 * TodoItem component displays a single todo item with actions
 * @param todo - The todo object to display
 * @param onToggle - Callback function when todo is toggled
 * @param onDelete - Callback function when todo is deleted
 * @param onEdit - Callback function when todo is edited
 */
export const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onEdit,
}) => {
  const handleToggle = () => {
    onToggle(todo.id);
  };

  const handleDelete = () => {
    onDelete(todo.id);
  };

  const handleEdit = () => {
    onEdit(todo);
  };

  return (
    <div
      className={`todo-item ${todo.completed ? "completed" : ""}`}
      data-testid={`todo-item-${todo.id}`}
    >
      <div className="todo-content">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={handleToggle}
          data-testid={`todo-checkbox-${todo.id}`}
          aria-label={`Mark todo "${todo.title}" as ${todo.completed ? "incomplete" : "complete"}`}
        />
        <div className="todo-text">
          <h3 className={`todo-title ${todo.completed ? "strikethrough" : ""}`}>
            {todo.title}
          </h3>
          {todo.description && (
            <p
              className={`todo-description ${todo.completed ? "strikethrough" : ""}`}
            >
              {todo.description}
            </p>
          )}
          <div className="todo-meta">
            <small>
              Created: {new Date(todo.createdAt).toLocaleDateString()}
            </small>
            {todo.updatedAt !== todo.createdAt && (
              <small>
                Updated: {new Date(todo.updatedAt).toLocaleDateString()}
              </small>
            )}
          </div>
        </div>
      </div>
      <div className="todo-actions">
        <button
          onClick={handleEdit}
          className="edit-button"
          data-testid={`edit-button-${todo.id}`}
          aria-label={`Edit todo "${todo.title}"`}
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="delete-button"
          data-testid={`delete-button-${todo.id}`}
          aria-label={`Delete todo "${todo.title}"`}
        >
          Delete
        </button>
      </div>
    </div>
  );
};
