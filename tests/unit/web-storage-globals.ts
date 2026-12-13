/**
 * Environment parity for `window.localStorage` / `window.sessionStorage` in
 * the vitest happy-dom environment (#146).
 *
 * Root cause (reproduction: Node >= 22.4 webstorage builds, e.g. Node 26.14
 * without `--localstorage-file`, running `bun run test:unit`):
 *
 * 1. vitest 2.x installs the happy-dom environment with
 *    `populateGlobal(global, win, ...)`, and its key set never includes
 *    `localStorage` / `sessionStorage` — happy-dom exposes them as
 *    prototype getters on `BrowserWindow`, not own properties, and the
 *    key lists in vitest's `getWindowKeys` do not name them either.
 * 2. vitest then sets `global.window = global`, so every test sees
 *    `window.localStorage` resolve against the *Node* global.
 * 3. On Node builds where Web Storage is unflagged but no
 *    `--localstorage-file` is configured (Node 25.2.1+ / 26.x), Node's
 *    global `localStorage` accessor exists but resolves to `undefined`
 *    (with an ExperimentalWarning). On older Node it is simply absent.
 *    Either way `window.localStorage` is `undefined` inside tests.
 * 4. CI happens to run on a Node whose Web Storage works (ubuntu-24.04
 *    image: Node 22.23.5), so only local runs failed — an environment
 *    difference, not an app regression.
 *
 * This setup file pins the test contract to happy-dom's in-memory
 * `Storage` whenever the runtime global does not expose a working
 * `Storage`-like object, making `bun run test:unit` green identically
 * on every Node version. It only touches the test environment; the app
 * already treats storage-unavailable contexts as a supported case
 * (`tryGetLocalStorage`).
 */
import { Storage } from "happy-dom";

const globalWithStorage = globalThis as typeof globalThis & {
  localStorage?: Storage | undefined;
  sessionStorage?: Storage | undefined;
};

function isWorkingStorage(candidate: unknown): candidate is Storage {
  return (
    typeof candidate === "object" &&
    candidate !== null &&
    typeof (candidate as Storage).getItem === "function"
  );
}

if (!isWorkingStorage(globalWithStorage.localStorage)) {
  Object.defineProperty(globalWithStorage, "localStorage", {
    value: new Storage(),
    configurable: true,
    writable: true,
  });
}

if (!isWorkingStorage(globalWithStorage.sessionStorage)) {
  Object.defineProperty(globalWithStorage, "sessionStorage", {
    value: new Storage(),
    configurable: true,
    writable: true,
  });
}
