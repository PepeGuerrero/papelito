import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Without `globals: true`, Testing Library can't register its automatic cleanup.
afterEach(() => {
  cleanup();
});
