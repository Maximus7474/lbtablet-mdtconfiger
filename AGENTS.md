# MDT Configuration Builder

## 1. Project Overview

You are building a **client-only React Single Page Application (SPA)** hosted on **Vercel** that enables non-technical server administrators to visually create, edit, validate, and export `mdts.json` configuration files based on `mdts.schema.json`.

There is **no backend server**. All state management, schema validation, template instantiation, persistence (`localStorage`), and file importing/exporting happen 100% in the browser.

---

## 2. Tech Stack & Conventions

* **Package Manager & Runtime** Use Bun (`bun install`, `bun run dev`) to use the application
* **Framework:** React 18+ with TypeScript (Vite SPA build deployed to Vercel).
* **UI Component Library:** **Untitled UI** (React + Tailwind CSS). Rely on Untitled UI primitives (`Button`, `Input`, `Select`, `Toggle`, `Badge`, `Modal`, `Tabs`, `Table`, `Accordion`, `Alert`, `Tooltip`, `Drawer`) rather than building raw HTML controls from scratch.
* **Icons:** `@phosphor-icons/react` (`Phosphor Icons`).
  * *Important Distinction:* Use **Phosphor Icons** for the web application's own UI chrome. For the `icon` property inside the exported `mdts.json` (which expects Ionicon strings like `IoHome`, `IoFolder`), provide a curated picker/input that outputs the exact Ionicon string required by the target MDT runtime.
* **State Management:** `zustand` with `persist` middleware backed by `localStorage`.
* **Schema Validation:** `ajv` (with `ajv-formats`) compiled against `mdts.schema.json`.
* **Styling:** Tailwind CSS configured with Untitled UI design tokens.

---

## 3. Core Behavioral Rules (CRITICAL)

When writing code or modifying features, you MUST strictly adhere to these rules:

1. **Client-Only & Auto-Save Persistence:**
   * Persist the active project state automatically to `localStorage` under a versioned key (e.g., `mdt_config_builder_v1`).
   * Display a subtle auto-save indicator in the top header (`"Saved locally"` with timestamp) and provide a `"Reset / New Project"` action that clears or overwrites storage after confirmation.
2. **Start Project Launcher:**
   * On initial load (when no active session exists in `localStorage`, or when clicking `"New Project"`), present a modal/screen with three explicit options:
     1. **Empty Project:** Initializes minimal valid state (`{ "$schema": "../.vscode/mdts.schema.json" }`) and prompts to create the first MDT.
     2. **Starter Template:** Loads a complete multi-MDT preset (Police, Justice, Ambulance, Fire, Mechanic) demonstrating `copy` inheritance and `shared` tabs (e.g., Justice owns `warrants`, Police shares `warrants` with read-only permissions).
     3. **Import Existing `mdts.json`:** File dropzone / file input that parses JSON, strips unknown/invalid syntax errors gracefully, and loads the configuration into state.
3. **Cross-MDT Sharing & Inheritance Clarity:**
   * Clearly distinguish between **Owned Tabs** and **Shared Tabs** (`shared: true`, `mdt: "<OwnerKey>"`).
   * Visually badge shared tabs in the tab list (e.g., `<Badge color="brand">Shared from Justice</Badge>`) and display an informational banner inside the tab editor explaining how permissions and catalog inheritance work.
   * Support MDT-level `copy` inheritance (`copy: "Police"`, `disabledTabs: [...]`). When `copy` is set on an MDT, top-level fields (`name`, `appIcon`, `icon`, `colorTheme`, `defaultPermissions`, `tabs`) become optional overrides rather than required fields.
4. **Permissions Matrix (Option A):**
   * Both `defaultPermissions` (MDT-level) and `permissions` (Tab-level) must be edited via a **Matrix Table**:
     * **Rows:** Job names (e.g., `police`, `doj`, `ambulance`).
     * **Columns:** Schema permission keys (`view`, `create`, `edit`, `delete`, `pin`, `kick`, `stash`, `private`, `fine`, `triangulate`, `unlock`, `callHistory`, `createWiretap`, `listenWiretap`, `messageWiretap`, `removeWiretap`, `invite`). Note: For Tab-level permissions, filter columns to only show permissions relevant to that tab's `type`.
     * **Cells:** Dropdown selector supporting the 4 schema states:
       * `Disabled` (`false`)
       * `All Grades (0+)` (`true` or `0`)
       * `Min Grade...` (opens inline integer input `>= 0`)
       * `Specific Grades...` (opens inline tag/comma-separated integer array input, e.g., `[1, 3, 5]`)
5. **Base `entityFields` Hiding & Backend Disclaimer:**
   * On `users`, `vehicles`, `properties`, and `weapons` tabs, the `fields` array often contains a root `type: "entity"` object holding `entityFields` (e.g., `dob`, `phoneNumber`, `plate`, `serialNumber`).
   * **DO NOT expose `entityFields` in the standard UI.** Preserve them intact in state/JSON, or render them as a locked/hidden summary.
   * Render all user-configurable fields (`text`, `dropdown`, `tag`, `photo`, `linked`, `charges`, `target`, etc.) as **collapsible accordion cards**.
   * Display a persistent Untitled UI `Alert` banner at the top of the Fields section:
     
     > *"Note: Base entity data bindings are managed automatically. Adding custom fields or properties not listed in the editor is supported by the MDT engine, but requires custom backend code integration."*
6. **No MDT App Simulation & No Dual-Pane Code Editor:**
   * Do **not** build a live visual preview/mockup of the in-game MDT screen.
   * Do **not** build a split-screen live code editor. Instead, provide an optional **"View Raw JSON"** modal/drawer for advanced users to inspect or copy the generated JSON, and a primary **"Export `mdts.json`"** button in the header.

---

## 4. Coding & File Structure Standards

* Keep components modular under `src/components/`, grouped by domain (`launcher/`, `sidebar/`, `editor/`, `permissions/`, `sharing/`, `modals/`).
* Keep schema constants, Ionicon presets, field metadata, and starter templates in `src/data/`.
* Never mutate Zustand state directly; use immutable updates or `immer` middleware.
* Ensure exported JSON is formatted with 4-space indentation (`JSON.stringify(data, null, 4)`) and cleanly omits `undefined` or empty optional arrays/objects where prohibited by `mdts.schema.json`.
