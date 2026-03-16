/**
 * Global test setup for clearing localStorage between tests.
 * This ensures tests have isolated state for localStorage-backed services.
 */

// Clear localStorage before each test
beforeEach(() => {
  localStorage.clear();
});
