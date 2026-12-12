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

//
// Without the delay a click can land before the page is ready: many forms keep their button disabled until the page's
// storage has opened, and a click on a disabled button is silently dropped (it failed that way under full load in
// LegacyBuilding and ProtoMasterRules). So `click` first waits, up to five seconds, for a disabled target to become
// enabled, as a person would. A test that clicks a button it expects to stay disabled still works; it waits first.
const original = userEvent.setup;
const ENABLE_WAIT_MS = 5000;

function isDisabled(element: Element): boolean {
  return element.matches(":disabled") || element.closest("fieldset:disabled") !== null;
}

async function untilEnabled(element: Element): Promise<void> {
  const started = Date.now();
  while (isDisabled(element) && element.isConnected && Date.now() - started < ENABLE_WAIT_MS) {
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
}

// `setup` is typed read-only; the object itself is a plain, writable one.
Object.assign(userEvent, {
  setup: (options?: Parameters<typeof original>[0]) => {
    const user = original({ delay: null, ...options });
    const click = user.click.bind(user);
    return Object.assign(user, {
      click: async (element: Element) => {
        await untilEnabled(element);
        return click(element);
      },
    });
  },
});
