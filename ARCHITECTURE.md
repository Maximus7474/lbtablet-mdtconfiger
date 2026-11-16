# ARCHITECTURE.md — Client-Side System Design

## 1. High-Level Architecture
The application is a zero-backend React SPA deployed on **Vercel** (`vercel.json` configured with SPA fallback rewrites to `index.html`).

```
+-------------------------------------------------------------------+
|                        Browser Environment                        |
|                                                                   |
|  +-----------------------+       +-----------------------------+  |
|  |   Untitled UI +       | <---> |   Zustand Store (Immer)     |  |
|  |   Phosphor Icons UI   |       |   - projectConfig           |  |
|  +-----------------------+       |   - selectedMdtKey          |  |
|             ^                    |   - selectedTabIndex        |  |
|             |                    |   - lastSavedAt             |  |
|             v                    +--------------+--------------+  |
|  +-----------------------+                      |                 |
|  |   AJV Schema Engine   |                      v                 |
|  |   (mdts.schema.json)  |       +-----------------------------+  |
|  +-----------------------+       |   window.localStorage       |  |
|                                  |   ('mdt_config_builder_v1') |  |
|                                  +-----------------------------+  |
+-------------------------------------------------------------------+
```

---

## 2. Directory Structure

```text
├── public/
│   └── mdts.schema.json            # Canonical Draft 2020-12 JSON Schema
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopHeader.tsx       # Project title, Auto-save status, Sharing Map btn, Raw JSON btn, Export btn
│   │   │   └── MdtSidebar.tsx      # MDT list, color indicators, copy/shared badges, Add/Clone MDT
│   │   ├── launcher/
│   │   │   └── StartProjectModal.tsx # Empty / Starter Template / Import mdts.json
│   │   ├── editor/
│   │   │   ├── MdtEditorShell.tsx  # Sub-navigation (General, Permissions, Tabs) + Copy mode banner
│   │   │   ├── GeneralSettingsForm.tsx # Name, dept, deviceName, icons, colorTheme, callsign, options
│   │   │   ├── TabsBuilder.tsx     # Reorderable tab list, Add Tab modal, Shared Tab selector
│   │   │   ├── TabDetailEditor.tsx # Type-specific tab settings (units, phone, catalog, home, iframe)
│   │   │   └── FieldsAccordionList.tsx # Collapsible field cards + backend disclaimer (hides entityFields)
│   │   ├── permissions/
│   │   │   └── PermissionsMatrix.tsx # Option A matrix table (Jobs x Actions)
│   │   ├── sharing/
│   │   │   └── SharedResourcesModal.tsx # Visual overview of cross-MDT shared reports & catalogs
│   │   └── modals/
│   │       ├── RawJsonModal.tsx    # Read-only formatted JSON viewer + Copy to clipboard
│   │       └── ValidationDrawer.tsx # AJV error list with click-to-navigate to broken MDT/Tab
│   ├── data/
│   │   ├── starterTemplate.ts      # Full starter config (Police, Justice, Ambulance, Fire, Mechanic)
│   │   ├── tabDefinitions.ts       # Metadata for all 16 tab types (required props, relevant permissions)
│   │   ├── fieldDefinitions.ts     # Metadata for all 23 field types + default templates
│   │   └── ioniconPresets.ts       # Curated Ionicon names (IoHome, IoFolder, etc.) for MDT runtime
│   ├── store/
│   │   └── useConfigStore.ts       # Zustand + Immer + Persist middleware
│   ├── utils/
│   │   ├── schemaValidator.ts      # AJV 2020-12 compiler & human-readable error mapper
│   │   ├── cleanExport.ts          # Strips UI-only metadata & empty optional keys before export
│   │   └── sharingHelpers.ts       # Computes cross-MDT relationships & incoming/outgoing shares
│   ├── types/
│   │   └── mdt.types.ts            # Strict TypeScript interfaces generated from mdts.schema.json
│   ├── App.tsx
│   └── main.tsx
├── vercel.json                     # SPA rewrite rules
└── package.json
```

---

## 3. State Management & `localStorage` Persistence

### Store Shape (`useConfigStore.ts`)
```typescript
interface ConfigStoreState {
  hasInitialized: boolean;          // False until user picks Empty, Template, or Import
  lastSavedAt: number | null;       // Timestamp updated on every mutation
  config: MdtRootConfig;            // Exact mirror of mdts.json structure
  selectedMdtKey: string | null;    // Currently active MDT key in sidebar
  activeSection: 'general' | 'permissions' | 'tabs';
  selectedTabIndex: number | null;  // Currently expanded/selected tab inside TabsBuilder

  // Actions
  initEmptyProject: () => void;
  initFromTemplate: () => void;
  importProject: (rawJson: unknown) => { success: boolean; error?: string };
  resetProject: () => void;

  // MDT CRUD
  addMdt: (key: string, copyFromKey?: string) => void;
  renameMdtKey: (oldKey: string, newKey: string) => void;
  deleteMdt: (key: string) => void;
  updateMdtField: <K extends keyof MdtConfig>(mdtKey: string, field: K, value: MdtConfig[K]) => void;

  // Tab & Field CRUD
  addTab: (mdtKey: string, tab: TabObject) => void;
  updateTab: (mdtKey: string, tabIndex: number, updater: (tab: TabObject) => void) => void;
  reorderTabs: (mdtKey: string, fromIndex: number, toIndex: number) => void;
  deleteTab: (mdtKey: string, tabIndex: number) => void;
}
```

### Persistence Strategy
* Use `zustand/middleware` (`persist`) with `createJSONStorage(() => localStorage)`.
* **Storage Key:** `mdt_config_builder_v1`.
* **Partialize:** Persist `hasInitialized`, `lastSavedAt`, `config`, and `selectedMdtKey`.
* **Quota & Error Handling:** Wrap storage writes in a `try/catch` handler; if `QuotaExceededError` occurs, trigger a non-blocking Untitled UI toast warning.
* **Key Renaming Integrity:** When `renameMdtKey(oldKey, newKey)` is called, automatically update any references across all other MDTs:
  * `otherMdt.copy === oldKey` $\rightarrow$ update to `newKey`.
  * `tab.shared === true && tab.mdt === oldKey` $\rightarrow$ update `tab.mdt` to `newKey`.

---

## 4. Validation & Export Pipeline
1. **Real-Time Validation (`schemaValidator.ts`):**
   * Use `Ajv2020` (`ajv/dist/2020`) loaded with `mdts.schema.json`.
   * Run validation via a debounced selector (300ms) whenever `config` changes.
   * Map JSON Pointer paths (e.g., `/Police/tabs/3/statuses`) into user-friendly badges (`Police > Tabs > Units`) so users can click an error to jump directly to the field.
2. **Clean Export (`cleanExport.ts`):**
   * Ensure `$schema` defaults to `"../.vscode/mdts.schema.json"` if not present.
   * Remove empty optional objects (e.g., empty `permissions: {}` on tabs, or empty `disabledTabs: []` when `copy` is unset) so the exported JSON remains clean and passes strict `additionalProperties: false` checks.
   * Trigger download via `new Blob([JSON.stringify(cleaned, null, 4)], { type: 'application/json' })`.