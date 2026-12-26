// Shared test setup. With builds running alongside, a page in happy-dom can take longer than Testing Library's 1 s default to appear. The waits are raised here once, not per test.
import { configure } from "@testing-library/react";

configure({ asyncUtilTimeout: 5000 });
