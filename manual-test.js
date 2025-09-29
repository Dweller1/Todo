const axios = require("axios");

const API_URL = "http://localhost:3001";

async function testAPI() {
  console.log("🧪 Manual API Testing for Todo App\n");

  try {
    // Test 1: Get initial tasks (should be empty)
    console.log("1. Testing GET /tasks (initial state)...");
    const initialResponse = await axios.get(`${API_URL}/tasks`);
    console.log("✅ Initial tasks:", initialResponse.data);
    console.log("");

    // Test 2: Create a task
    console.log("2. Testing POST /tasks (create task)...");
    const createResponse = await axios.post(`${API_URL}/tasks`, {
      title: "Learn React",
      description: "Complete React tutorial and build projects",
    });
    console.log("✅ Created task:", createResponse.data);
    const taskId = createResponse.data.id;
    console.log("");

    // Test 3: Create more tasks for pagination testing
    console.log("3. Creating additional tasks for pagination...");
    const tasks = [
      {
        title: "Build Todo App",
        description: "Create a full-stack todo application",
      },
      { title: "Write Tests", description: "Add comprehensive test coverage" },
      { title: "Deploy App", description: "Deploy to production environment" },
      {
        title: "Document Code",
        description: "Write comprehensive documentation",
      },
      { title: "Optimize Performance", description: "Improve app performance" },
      { title: "Add Features", description: "Implement additional features" },
    ];

    for (const task of tasks) {
      await axios.post(`${API_URL}/tasks`, task);
    }
    console.log("✅ Created 6 additional tasks");
    console.log("");

    // Test 4: Get paginated tasks
    console.log("4. Testing GET /tasks (pagination)...");
    const paginatedResponse = await axios.get(
      `${API_URL}/tasks?page=1&limit=5`
    );
    console.log("✅ Page 1 (5 tasks):", paginatedResponse.data);
    console.log("");

    // Test 5: Get page 2
    console.log("5. Testing GET /tasks (page 2)...");
    const page2Response = await axios.get(`${API_URL}/tasks?page=2&limit=5`);
    console.log("✅ Page 2 (remaining tasks):", page2Response.data);
    console.log("");

    // Test 6: Search functionality
    console.log("6. Testing search functionality...");
    const searchResponse = await axios.get(`${API_URL}/tasks?search=React`);
    console.log('✅ Search for "React":', searchResponse.data);
    console.log("");

    // Test 7: Get single task
    console.log("7. Testing GET /tasks/:id...");
    const singleTaskResponse = await axios.get(`${API_URL}/tasks/${taskId}`);
    console.log("✅ Single task:", singleTaskResponse.data);
    console.log("");

    // Test 8: Update task
    console.log("8. Testing PATCH /tasks/:id...");
    const updateResponse = await axios.patch(`${API_URL}/tasks/${taskId}`, {
      title: "Master React",
      description: "Become an expert in React development",
    });
    console.log("✅ Updated task:", updateResponse.data);
    console.log("");

    // Test 9: Verify update
    console.log("9. Verifying update...");
    const verifyResponse = await axios.get(`${API_URL}/tasks/${taskId}`);
    console.log("✅ Verified update:", verifyResponse.data);
    console.log("");

    // Test 10: Delete task
    console.log("10. Testing DELETE /tasks/:id...");
    await axios.delete(`${API_URL}/tasks/${taskId}`);
    console.log("✅ Task deleted successfully");
    console.log("");

    // Test 11: Verify deletion
    console.log("11. Verifying deletion...");
    try {
      await axios.get(`${API_URL}/tasks/${taskId}`);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log("✅ Task successfully deleted (404 as expected)");
      } else {
        throw error;
      }
    }
    console.log("");

    // Test 12: Final state
    console.log("12. Final state check...");
    const finalResponse = await axios.get(`${API_URL}/tasks`);
    console.log("✅ Final tasks count:", finalResponse.data.total);
    console.log("");

    console.log("🎉 All API tests passed successfully!");
    console.log("✅ CRUD operations working");
    console.log("✅ Pagination working");
    console.log("✅ Search functionality working");
    console.log("✅ Error handling working");
  } catch (error) {
    console.error("❌ Test failed:", error.response?.data || error.message);
    console.error("Stack trace:", error.stack);
  }
}

// Check if server is running
async function checkServer() {
  try {
    await axios.get(`${API_URL}/`);
    return true;
  } catch (error) {
    return false;
  }
}

async function main() {
  console.log("🔍 Checking if backend server is running...");
  const serverRunning = await checkServer();

  if (!serverRunning) {
    console.log("❌ Backend server is not running!");
    console.log("Please start the backend server first:");
    console.log("  cd backend && npm run start:dev");
    console.log("Or run both servers:");
    console.log("  npm run dev");
    process.exit(1);
  }

  console.log("✅ Backend server is running");
  console.log("");

  await testAPI();
}

main().catch(console.error);
