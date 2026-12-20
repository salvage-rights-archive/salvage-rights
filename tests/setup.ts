// Shared test setup. The editor and sheet pages render a lot in happy-dom, and with builds running alongside, a dialog or an
// imported record can take longer than Testing Library's 1 s default to appear. The waits are raised here once, not per test.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { configure } from "@testing-library/react";
import { setDigestSource } from "@salvage-rights/shared";

configure({ asyncUtilTimeout: 5000 });

// The Dig Digests (armories, sheets, author bays, site write-ups) come from the submodule, never from the network.
// "no such file" here means the submodule is empty: git submodule update --init
const digests = join(import.meta.dirname, "..", "digests");
setDigestSource((id) => readFile(join(digests, `${id}.json`), "utf8"));
