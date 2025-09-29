import React, { useState, useEffect } from "react";
import { Todo, CreateTodoDto } from "../types/Todo";

interface TodoFormProps {
  onSubmit: (todoData: CreateTodoDto) => void;
  onCancel?: () => void;
  initialData?: Todo;
  isEditing?: boolean;
}

/**
 * TodoForm component for creating and editing todos
 * @param onSubmit - Callback function when form is submitted
 * @param onCancel - Optional callback function when form is cancelled
 * @param initialData - Optional initial data for editing
 * @param isEditing - Whether the form is in editing mode
 */
export const TodoForm: React.FC<TodoFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isEditing = false,
}) => {
  const [formData, setFormData] = useState<CreateTodoDto>({
    title: "",
    description: "",
  });
  const [errors, setErrors] = useState<{ title?: string }>({});

  useEffect(() => {
    if (initialData && isEditing) {
      setFormData({
        title: initialData.title,
        description: initialData.description || "",
      });
    }
  }, [initialData, isEditing]);

  const validateForm = (): boolean => {
    const newErrors: { title?: string } = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.length > 255) {
      newErrors.title = "Title must be less than 255 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit({
      title: formData.title.trim(),
      description: formData.description?.trim() || undefined,
    });

    // Reset form if not editing
    if (!isEditing) {
      setFormData({ title: "", description: "" });
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  return (
    <form onSubmit={handleSubmit} className="todo-form" data-testid="todo-form">
      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Title *
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          className={`form-input ${errors.title ? "error" : ""}`}
          data-testid="title-input"
          placeholder="Enter todo title"
          maxLength={255}
          required
        />
        {errors.title && (
          <span className="error-message" data-testid="title-error">
            {errors.title}
          </span>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          className="form-textarea"
          data-testid="description-input"
          placeholder="Enter todo description (optional)"
          rows={3}
        />
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="submit-button"
          data-testid="submit-button"
        >
          {isEditing ? "Update Todo" : "Add Todo"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="cancel-button"
            data-testid="cancel-button"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

