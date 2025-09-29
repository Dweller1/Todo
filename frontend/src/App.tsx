import React, { useState, useEffect, useCallback } from "react";
import "./App.css";
import { TaskService } from "./services/taskService";
import {
  Task,
  CreateTaskDto,
  UpdateTaskDto,
  PaginatedTasksResponse,
} from "./types/Task";
import { Header } from "./components/Header";
import { SearchBar } from "./components/SearchBar";
import { TaskList } from "./components/TaskList";
import { Pagination } from "./components/Pagination";
import { TaskModal } from "./components/TaskModal";
import { useDebounce } from "./hooks/useDebounce";

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // Debounce the search query to avoid too many API calls
  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  // Show search loading when user is typing but search hasn't been executed yet
  const isSearching = searchQuery !== debouncedSearchQuery;

  const loadTasks = useCallback(
    async (page: number = 1, search: string = "") => {
      try {
        setLoading(true);
        setError(null);
        const response: PaginatedTasksResponse = await TaskService.getAllTasks(
          page,
          5,
          search
        );
        setTasks(response.data);
        setTotalPages(response.totalPages);
        setCurrentPage(response.page);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    loadTasks(currentPage, debouncedSearchQuery);
  }, [loadTasks, currentPage, debouncedSearchQuery]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  const handleSaveTask = async (data: CreateTaskDto | UpdateTaskDto) => {
    try {
      setError(null);

      if (editingTask) {
        // Update existing task
        await TaskService.updateTask(editingTask.id, data as UpdateTaskDto);
        setEditingTask(undefined);
      } else {
        // Create new task
        await TaskService.createTask(data as CreateTaskDto);
      }

      setShowModal(false);
      await loadTasks(currentPage, debouncedSearchQuery);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    }
  };

  const handleDeleteTask = async (taskId: number) => {
    try {
      setError(null);
      await TaskService.deleteTask(taskId);

      // Calculate which page to load after deletion
      let pageToLoad = currentPage;

      // If we're on page > 1 and this was the last task on the current page,
      // we should go back to the previous page
      if (currentPage > 1 && tasks.length === 1) {
        pageToLoad = currentPage - 1;
      }

      await loadTasks(pageToLoad, debouncedSearchQuery);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const handleEditClick = (task: Task) => {
    setEditingTask(task);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingTask(undefined);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleAddTask = () => {
    setEditingTask(undefined);
    setShowModal(true);
  };

  return (
    <div className="app">
      <Header />

      <main className="app-main">
        <div className="app-controls">
          <SearchBar onSearch={handleSearch} isSearching={isSearching} />
          <button className="add-task-btn" onClick={handleAddTask}>
            Add Task
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <TaskList
          tasks={tasks}
          onEdit={handleEditClick}
          onDelete={handleDeleteTask}
          loading={loading || isSearching}
        />

        {totalPages > 1 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        )}
      </main>

      {showModal && (
        <TaskModal
          isOpen={showModal}
          task={editingTask}
          onSave={handleSaveTask}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}

export default App;
