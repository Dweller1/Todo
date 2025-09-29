import React from "react";
import { Todo } from "../types/Todo";
import { TodoItem } from "./TodoItem";

interface TodoListProps {
  todos: Todo[];
  onToggleTodo: (id: number) => void;
  onDeleteTodo: (id: number) => void;
  onEditTodo: (todo: Todo) => void;
  loading?: boolean;
  error?: string;
}

/**
 * TodoList component displays a list of todos
 * @param todos - Array of todos to display
 * @param onToggleTodo - Callback function when a todo is toggled
 * @param onDeleteTodo - Callback function when a todo is deleted
 * @param onEditTodo - Callback function when a todo is edited
 * @param loading - Whether the list is in loading state
 * @param error - Error message to display
 */
export const TodoList: React.FC<TodoListProps> = ({
  todos,
  onToggleTodo,
  onDeleteTodo,
  onEditTodo,
  loading = false,
  error,
}) => {
  if (loading) {
    return (
      <div className="todo-list loading" data-testid="todo-list-loading">
        <div className="loading-spinner">Loading todos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="todo-list error" data-testid="todo-list-error">
        <div className="error-message">
          <h3>Error loading todos</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (todos.length === 0) {
    return (
      <div className="todo-list empty" data-testid="todo-list-empty">
        <div className="empty-message">
          <h3>No todos yet</h3>
          <p>Create your first todo to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="todo-list" data-testid="todo-list">
      <div className="todo-stats">
        <span data-testid="total-todos">Total: {todos.length}</span>
        <span data-testid="completed-todos">
          Completed: {todos.filter((todo) => todo.completed).length}
        </span>
        <span data-testid="pending-todos">
          Pending: {todos.filter((todo) => !todo.completed).length}
        </span>
      </div>

      <div className="todo-items">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggleTodo}
            onDelete={onDeleteTodo}
            onEdit={onEditTodo}
          />
        ))}
      </div>
    </div>
  );
};

