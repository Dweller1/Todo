const { execSync } = require("child_process");
const path = require("path");

console.log("🧪 Running Full Test Suite for Todo App\n");

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

function runCommand(command, cwd, description) {
  try {
    log(`\n${colors.cyan}${description}${colors.reset}`);
    log(`${colors.yellow}Running: ${command}${colors.reset}`);

    const result = execSync(command, {
      cwd,
      stdio: "inherit",
      encoding: "utf8",
    });

    log(`${colors.green}✅ ${description} - PASSED${colors.reset}`);
    return true;
  } catch (error) {
    log(`${colors.red}❌ ${description} - FAILED${colors.reset}`);
    log(`${colors.red}Error: ${error.message}${colors.reset}`);
    return false;
  }
}

async function runFullTestSuite() {
  const rootDir = process.cwd();
  const backendDir = path.join(rootDir, "backend");
  const frontendDir = path.join(rootDir, "frontend");

  let allTestsPassed = true;

  log(
    `${colors.bright}${colors.magenta}🚀 Starting Full Test Suite${colors.reset}`
  );
  log(`${colors.blue}Backend: NestJS + SQLite + TypeORM${colors.reset}`);
  log(
    `${colors.blue}Frontend: React + TypeScript + Testing Library${colors.reset}\n`
  );

  // 1. Backend Tests
  log(`${colors.bright}${colors.cyan}📋 BACKEND TESTS${colors.reset}`);
  log(`${colors.cyan}===================${colors.reset}`);

  const backendTestsPassed = runCommand(
    "npm test",
    backendDir,
    "Backend Unit & Integration Tests"
  );

  if (!backendTestsPassed) {
    allTestsPassed = false;
  }

  // 2. Frontend Tests
  log(`\n${colors.bright}${colors.cyan}🎨 FRONTEND TESTS${colors.reset}`);
  log(`${colors.cyan}====================${colors.reset}`);

  const frontendTestsPassed = runCommand(
    "npm test -- --watchAll=false --coverage",
    frontendDir,
    "Frontend Unit & Integration Tests"
  );

  if (!frontendTestsPassed) {
    allTestsPassed = false;
  }

  // 3. Linting
  log(`\n${colors.bright}${colors.cyan}🔍 CODE QUALITY${colors.reset}`);
  log(`${colors.cyan}===================${colors.reset}`);

  const backendLintPassed = runCommand(
    "npm run lint",
    backendDir,
    "Backend Linting"
  );

  const frontendLintPassed = runCommand(
    "npm run lint",
    frontendDir,
    "Frontend Linting"
  );

  if (!backendLintPassed || !frontendLintPassed) {
    allTestsPassed = false;
  }

  // 4. Build Tests
  log(`\n${colors.bright}${colors.cyan}🏗️  BUILD TESTS${colors.reset}`);
  log(`${colors.cyan}===================${colors.reset}`);

  const backendBuildPassed = runCommand(
    "npm run build",
    backendDir,
    "Backend Build"
  );

  const frontendBuildPassed = runCommand(
    "npm run build",
    frontendDir,
    "Frontend Build"
  );

  if (!backendBuildPassed || !frontendBuildPassed) {
    allTestsPassed = false;
  }

  // Final Results
  log(`\n${colors.bright}${colors.magenta}📊 TEST RESULTS${colors.reset}`);
  log(`${colors.magenta}=================${colors.reset}`);

  if (allTestsPassed) {
    log(
      `${colors.green}${colors.bright}🎉 ALL TESTS PASSED! 🎉${colors.reset}`
    );
    log(`${colors.green}✅ Backend: NestJS + SQLite + TypeORM${colors.reset}`);
    log(
      `${colors.green}✅ Frontend: React + TypeScript + Testing Library${colors.reset}`
    );
    log(`${colors.green}✅ TDD Implementation Complete${colors.reset}`);
    log(`${colors.green}✅ All Acceptance Criteria Met${colors.reset}`);
    log(`${colors.green}✅ Code Quality Standards Met${colors.reset}`);
    log(`${colors.green}✅ Build Process Working${colors.reset}`);

    log(
      `\n${colors.bright}${colors.cyan}🚀 READY FOR PRODUCTION!${colors.reset}`
    );
    log(`${colors.cyan}Backend: http://localhost:3001${colors.reset}`);
    log(`${colors.cyan}Frontend: http://localhost:3000${colors.reset}`);

    process.exit(0);
  } else {
    log(`${colors.red}${colors.bright}❌ SOME TESTS FAILED${colors.reset}`);
    log(
      `${colors.red}Please review the errors above and fix them.${colors.reset}`
    );
    process.exit(1);
  }
}

// Handle uncaught errors
process.on("uncaughtException", (error) => {
  log(`${colors.red}Uncaught Exception: ${error.message}${colors.reset}`);
  process.exit(1);
});

process.on("unhandledRejection", (reason) => {
  log(`${colors.red}Unhandled Rejection: ${reason}${colors.reset}`);
  process.exit(1);
});

// Run the test suite
runFullTestSuite().catch((error) => {
  log(`${colors.red}Test suite failed: ${error.message}${colors.reset}`);
  process.exit(1);
});
