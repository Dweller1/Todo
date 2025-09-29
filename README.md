# 🚀 Full-Stack Todo App

A modern, fully-featured To-Do application built with **React** (frontend) and **NestJS** (backend) using **Test-Driven Development (TDD)** methodology.

## ✨ Features

### 🎯 Core Functionality

- ✅ **Create, Read, Update, Delete** tasks
- 🔍 **Real-time search** filtering
- 📄 **Pagination** (5 tasks per page)
- 🎨 **Modern, responsive UI**
- ⚡ **Real-time UI updates**

### 🛠️ Technical Features

- **TypeScript** for type safety
- **SQLite** database with TypeORM
- **Comprehensive test coverage** (Unit + Integration)
- **RESTful API** design
- **Error handling** and validation
- **Accessibility** features
- **Responsive design**

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐
│   React App     │ ◄─────────────► │   NestJS API    │
│   (Frontend)    │                 │   (Backend)     │
│                 │                 │                 │
│ • Components    │                 │ • Controllers   │
│ • Services      │                 │ • Services      │
│ • State Mgmt    │                 │ • TypeORM       │
│ • Testing       │                 │ • SQLite DB     │
└─────────────────┘                 └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### Installation

1. **Clone and install dependencies:**

```bash
git clone <repository-url>
cd Todoapp
npm run install:all
```

2. **Start both applications:**

```bash
npm run dev
```

3. **Access the application:**

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

## 🧪 Testing

### Run All Tests

```bash
npm run test:suite
```

### Individual Test Commands

```bash
# Frontend tests
npm run test:frontend

# Backend tests
npm run test:backend

# Integration tests
npm run test:integration

# Watch mode
npm run test:watch
```

### Test Coverage

- **Frontend**: Unit tests for all components + Integration tests
- **Backend**: Unit tests for services/controllers + E2E tests
- **Coverage**: >80% code coverage

## 📁 Project Structure

```
Todoapp/
├── frontend/                 # React TypeScript App
│   ├── src/
│   │   ├── components/       # React Components
│   │   │   ├── Header.tsx
│   │   │   ├── SearchBar.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── Pagination.tsx
│   │   │   └── TaskModal.tsx
│   │   ├── services/         # API Services
│   │   │   └── taskService.ts
│   │   ├── types/           # TypeScript Types
│   │   │   └── Task.ts
│   │   ├── __tests__/       # Test Files
│   │   └── App.tsx          # Main App Component
│   └── package.json
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── task/            # Task Module
│   │   │   ├── dto/         # Data Transfer Objects
│   │   │   ├── task.controller.ts
│   │   │   ├── task.service.ts
│   │   │   └── task.module.ts
│   │   ├── task.entity.ts   # Database Entity
│   │   ├── app.module.ts    # Main Module
│   │   └── main.ts          # Application Entry
│   ├── test/                # E2E Tests
│   └── package.json
├── test-suite.js            # Comprehensive Test Runner
└── package.json             # Root Package Configuration
```

## 🔧 API Endpoints

### Tasks API (`/tasks`)

| Method   | Endpoint     | Description         | Parameters                                    |
| -------- | ------------ | ------------------- | --------------------------------------------- |
| `GET`    | `/tasks`     | Get paginated tasks | `?page=1&limit=5&search=query`                |
| `POST`   | `/tasks`     | Create new task     | `{ title, description }`                      |
| `GET`    | `/tasks/:id` | Get single task     | `id` (path param)                             |
| `PATCH`  | `/tasks/:id` | Update task         | `id` (path param), `{ title?, description? }` |
| `DELETE` | `/tasks/:id` | Delete task         | `id` (path param)                             |

### Response Format

```json
{
  "data": [
    {
      "id": 1,
      "title": "Task Title",
      "description": "Task Description",
      "createdAt": "2023-01-01T00:00:00.000Z",
      "updatedAt": "2023-01-01T00:00:00.000Z"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 5,
  "totalPages": 2
}
```

## 🎨 Frontend Components

### Header

- Centered "To-Do" title
- Clean, modern styling

### SearchBar

- Real-time search filtering
- Debounced input handling
- Accessibility features

### TaskList

- Single column layout
- Task cards with title, description, timestamps
- Edit/Delete action buttons
- Loading and empty states

### Pagination

- Previous/Next navigation
- Page numbers with current page highlighting
- Disabled states for first/last pages
- Shows only when multiple pages exist

### TaskModal

- Create/Edit task form
- Form validation (required title, max length)
- Error handling and display
- Accessibility features

## 🗄️ Database Schema

### Task Entity

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

## 🧪 TDD Implementation

This project follows **Test-Driven Development** methodology:

### Red-Green-Refactor Cycle

1. **🔴 Red**: Write failing tests first
2. **🟢 Green**: Write minimal code to pass tests
3. **🔵 Refactor**: Improve code while keeping tests green

### Test Categories

- **Unit Tests**: Individual components and services
- **Integration Tests**: Component interactions
- **E2E Tests**: Full user workflows
- **API Tests**: Backend endpoint testing

## 🚀 Development Commands

```bash
# Development
npm run dev                 # Start both frontend and backend
npm run dev:frontend        # Start only frontend
npm run dev:backend         # Start only backend

# Testing
npm run test                # Run all tests
npm run test:suite          # Run comprehensive test suite
npm run test:watch          # Run tests in watch mode

# Building
npm run build               # Build both applications
npm run build:frontend      # Build frontend only
npm run build:backend       # Build backend only

# Code Quality
npm run lint                # Run linting for both apps
npm run lint:frontend       # Lint frontend only
npm run lint:backend        # Lint backend only
```

## 📋 Acceptance Criteria ✅

All requirements have been implemented and tested:

- ✅ **Centered "To-Do" header**
- ✅ **Real-time search filtering**
- ✅ **Single column task display** with title, description, timestamps
- ✅ **Pagination controls** (5 tasks per page)
- ✅ **Add Task modal/form**
- ✅ **Edit and Delete functionality**
- ✅ **Backend data loading** on startup
- ✅ **Real-time UI updates** after CRUD operations
- ✅ **Comprehensive test coverage**
- ✅ **No mock/placeholder logic** in production code

## 🔧 Configuration

### Environment Variables

- `REACT_APP_API_URL`: Frontend API base URL (default: http://localhost:3001)
- `PORT`: Backend port (default: 3001)

### Database

- **SQLite** database file: `backend/database.sqlite`
- **TypeORM** with automatic schema synchronization (development only)

## 🐛 Troubleshooting

### Common Issues

1. **Port conflicts**: Ensure ports 3000 and 3001 are available
2. **Database issues**: Delete `backend/database.sqlite` to reset
3. **Dependencies**: Run `npm run install:all` to reinstall all dependencies
4. **Tests failing**: Check that both frontend and backend are properly set up

### Debug Commands

```bash
# Check if ports are in use
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Reset database
rm backend/database.sqlite

# Clear npm cache
npm cache clean --force
```

## 📈 Performance

- **Frontend**: Optimized React components with proper state management
- **Backend**: Efficient TypeORM queries with pagination
- **Database**: SQLite with proper indexing
- **API**: RESTful design with appropriate HTTP status codes

## 🔒 Security

- **Input validation** on both frontend and backend
- **SQL injection protection** via TypeORM
- **XSS protection** with proper data sanitization
- **CORS configuration** for cross-origin requests

## 🚀 Deployment

### Frontend (React)

```bash
cd frontend
npm run build
# Deploy the 'build' folder to your hosting service
```

### Backend (NestJS)

```bash
cd backend
npm run build
npm run start:prod
# Deploy to your server with PM2 or similar
```

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests for new features
4. Ensure all tests pass
5. Submit a pull request

---

**Built with ❤️ using TDD methodology**
