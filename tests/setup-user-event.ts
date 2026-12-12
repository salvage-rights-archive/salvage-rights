// Setup for the React tests (the `ui` project in vitest.config.mts): every `userEvent.setup()` skips the timer wait
// between actions unless the test says otherwise.
//
// User Event waits `delay` milliseconds (default 0, which still costs a real `setTimeout` round trip, about 15 ms on
// Windows) after every key, click and pointer move. `delay: null` waits for nothing. Measured on the two slowest files,
// EditorPage 23.9 s -> 19.5 s and HomePage 13.3 s -> 7.6 s, with every test passing (docs/test-diet-plan.md, E6 and E7).
//
// One place instead of 326 call sites in 67 files: a test that needs a real delay (or fake timers) passes its own
// `userEvent.setup({ delay: 10 })` and keeps it. The direct calls (`userEvent.click(...)`) are not changed.
import userEvent from "@testing-library/user-event";

const original = userEvent.setup;
// `setup` is typed read-only; the object itself is a plain, writable one.
Object.assign(userEvent, { setup: (options?: Parameters<typeof original>[0]) => original({ delay: null, ...options }) });
