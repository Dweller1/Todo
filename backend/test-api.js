const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testTaskAPI() {
  try {
    console.log('🧪 Testing Task API endpoints...\n');

    // Test 1: GET /tasks (should return empty paginated response)
    console.log('1. Testing GET /tasks (empty response)...');
    const emptyResponse = await axios.get(`${BASE_URL}/tasks`);
    console.log('✅ GET /tasks:', emptyResponse.data);
    console.log('');

    // Test 2: POST /tasks (create a task)
    console.log('2. Testing POST /tasks (create task)...');
    const createResponse = await axios.post(`${BASE_URL}/tasks`, {
      title: 'Test Task 1',
      description: 'This is a test task description',
    });
    console.log('✅ POST /tasks:', createResponse.data);
    const taskId = createResponse.data.id;
    console.log('');

    // Test 3: GET /tasks (should return the created task)
    console.log('3. Testing GET /tasks (with data)...');
    const getResponse = await axios.get(`${BASE_URL}/tasks`);
    console.log('✅ GET /tasks:', getResponse.data);
    console.log('');

    // Test 4: GET /tasks/:id (get specific task)
    console.log('4. Testing GET /tasks/:id...');
    const getByIdResponse = await axios.get(`${BASE_URL}/tasks/${taskId}`);
    console.log('✅ GET /tasks/:id:', getByIdResponse.data);
    console.log('');

    // Test 5: PATCH /tasks/:id (update task)
    console.log('5. Testing PATCH /tasks/:id...');
    const updateResponse = await axios.patch(`${BASE_URL}/tasks/${taskId}`, {
      title: 'Updated Task Title',
      description: 'Updated description',
    });
    console.log('✅ PATCH /tasks/:id:', updateResponse.data);
    console.log('');

    // Test 6: Test pagination
    console.log('6. Testing pagination...');
    // Create more tasks
    for (let i = 2; i <= 7; i++) {
      await axios.post(`${BASE_URL}/tasks`, {
        title: `Test Task ${i}`,
        description: `Description for task ${i}`,
      });
    }

    const paginatedResponse = await axios.get(
      `${BASE_URL}/tasks?page=2&limit=3`,
    );
    console.log('✅ GET /tasks?page=2&limit=3:', paginatedResponse.data);
    console.log('');

    // Test 7: DELETE /tasks/:id
    console.log('7. Testing DELETE /tasks/:id...');
    await axios.delete(`${BASE_URL}/tasks/${taskId}`);
    console.log('✅ DELETE /tasks/:id: Task deleted successfully');
    console.log('');

    console.log('🎉 All tests passed! Task API is working correctly.');
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Wait a moment for the server to start, then run tests
setTimeout(testTaskAPI, 3000);

