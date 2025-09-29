import React from "react";
import { Task } from "../types/Task";
import "./TaskList.css";

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: number) => void;
  loading?: boolean;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  onEdit,
  onDelete,
  loading = false,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isUpdated = (createdAt: string, updatedAt: string) => {
    return new Date(createdAt).getTime() !== new Date(updatedAt).getTime();
  };

  if (loading) {
    return (
      <div className="task-list" data-testid="task-list">
        <div className="loading">Loading tasks...</div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="task-list" data-testid="task-list">
        <div className="empty-state">No tasks found</div>
      </div>
    );
  }

  return (
    <div className="task-list" data-testid="task-list">
      {tasks.map((task) => (
        <div key={task.id} className="task-item">
          <div className="task-content">
            <h3 className="task-title">{task.title}</h3>
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}
            <div className="task-meta">
              <span className="task-date">
                Created: {formatDate(task.createdAt)}
              </span>
              {isUpdated(task.createdAt, task.updatedAt) && (
                <span className="task-date">
                  Updated: {formatDate(task.updatedAt)}
                </span>
              )}
            </div>
          </div>
          <div className="task-actions">
            <button
              onClick={() => onEdit(task)}
              className="btn btn-edit"
              aria-label={`Edit task: ${task.title}`}
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="btn btn-delete"
              aria-label={`Delete task: ${task.title}`}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};
