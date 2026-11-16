import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { starterTemplate } from "@/data/starterTemplate";
import {
    DEFAULT_SCHEMA_PATH,
    isMdtConfig,
    type EditorSection,
    type FieldObject,
    type MdtConfig,
    type MdtRootConfig,
    type PermissionKey,
    type PermissionValue,
    type TabObject,
} from "@/types/mdt.types";
import { titleCase } from "@/utils/id";

export const STORAGE_KEY = "mdt_config_builder_v1";

export interface ImportResult {
    success: boolean;
    error?: string;
}

export type MdtDialogMode = "create" | "rename" | "duplicate" | "copy";

export interface MdtDialogState {
    mode: MdtDialogMode;
    sourceKey?: string;
}

export interface ConfigStoreState {
    hasInitialized: boolean;
    lastSavedAt: number | null;
    config: MdtRootConfig;
    selectedMdtKey: string | null;
    activeSection: EditorSection;
    selectedTabIndex: number | null;
    isLauncherOpen: boolean;
    isRawJsonOpen: boolean;
    isSharingOpen: boolean;
    isValidationOpen: boolean;
    storageError: string | null;
    mdtDialog: MdtDialogState | null;
}

export interface ConfigStoreActions {
    initEmptyProject: () => void;
    initFromTemplate: () => void;
    importProject: (rawJson: unknown) => ImportResult;
    resetProject: () => void;

    addMdt: (key: string, copyFromKey?: string) => void;
    duplicateMdt: (key: string, newKey: string) => void;
    renameMdtKey: (oldKey: string, newKey: string) => void;
    deleteMdt: (key: string) => void;
    updateMdtField: <K extends keyof MdtConfig>(mdtKey: string, field: K, value: MdtConfig[K]) => void;
    updateMdtOptions: (mdtKey: string, patch: Record<string, boolean | string | number | undefined>) => void;

    addTab: (mdtKey: string, tab: TabObject) => void;
    updateTab: (mdtKey: string, tabIndex: number, updater: (tab: TabObject) => void) => void;
    reorderTabs: (mdtKey: string, fromIndex: number, toIndex: number) => void;
    deleteTab: (mdtKey: string, tabIndex: number) => void;

    addField: (mdtKey: string, tabIndex: number, field: FieldObject) => void;
    updateField: (mdtKey: string, tabIndex: number, fieldIndex: number, updater: (field: FieldObject) => void) => void;
    deleteField: (mdtKey: string, tabIndex: number, fieldIndex: number) => void;
    moveField: (mdtKey: string, tabIndex: number, fromIndex: number, toIndex: number) => void;

    addJob: (mdtKey: string, job: string) => void;
    removeJob: (mdtKey: string, job: string) => void;
    updateDefaultPermission: (mdtKey: string, job: string, permission: PermissionKey, value: PermissionValue | undefined) => void;
    updateTabPermission: (mdtKey: string, tabIndex: number, job: string, permission: PermissionKey, value: PermissionValue | undefined) => void;

    selectMdt: (key: string) => void;
    setActiveSection: (section: EditorSection) => void;
    selectTab: (tabIndex: number | null) => void;

    setLauncherOpen: (open: boolean) => void;
    setRawJsonOpen: (open: boolean) => void;
    setSharingOpen: (open: boolean) => void;
    setValidationOpen: (open: boolean) => void;
    dismissStorageError: () => void;
    openMdtDialog: (mode: MdtDialogMode, sourceKey?: string) => void;
    closeMdtDialog: () => void;
    focusIssue: (issue: { mdtKey?: string; section?: EditorSection; tabIndex?: number }) => void;
}

export type ConfigStore = ConfigStoreState & ConfigStoreActions;

const emptyConfig = (): MdtRootConfig => ({ $schema: DEFAULT_SCHEMA_PATH });

function createDefaultMdt(key: string): MdtConfig {
    const job = key.toLowerCase();

    return {
        name: titleCase(key),
        department: "",
        deviceName: "Mobile Database Terminal",
        appIcon: `./assets/img/icons/apps/${key}.png`,
        icon: `./assets/img/icons/mdt/${job}.webp`,
        colorTheme: "#348de9",
        callsign: { enabled: true, format: "[11-11]", requireTemplate: false, allowChange: true, autoGenerate: true },
        defaultPermissions: { [job]: { view: 0 } },
        tabs: [{ type: "home", label: "Home", icon: "IoHome", content: [] }],
    };
}

function clone<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

function getMdt(config: MdtRootConfig, key: string): MdtConfig | null {
    const mdt = config[key];

    return mdt && typeof mdt !== "string" && isMdtConfig(mdt) ? mdt : null;
}

function firstMdtKey(config: MdtRootConfig): string | null {
    const key = Object.keys(config).find((candidate) => candidate !== "$schema" && isMdtConfig(config[candidate]));

    return key ?? null;
}

const safeStorage: StateStorage = {
    getItem: (name) => localStorage.getItem(name),
    setItem: (name, value) => {
        try {
            localStorage.setItem(name, value);
        } catch {
            useConfigStore.setState({ storageError: "Local storage is full. Changes are kept in this tab but may not survive a reload." });
        }
    },
    removeItem: (name) => localStorage.removeItem(name),
};

export const useConfigStore = create<ConfigStore>()(
    persist(
        immer((set) => {
            const touch = (state: ConfigStore) => {
                state.lastSavedAt = Date.now();
            };

            return {
                hasInitialized: false,
                lastSavedAt: null,
                config: emptyConfig(),
                selectedMdtKey: null,
                activeSection: "general",
                selectedTabIndex: null,
                isLauncherOpen: false,
                isRawJsonOpen: false,
                isSharingOpen: false,
                isValidationOpen: false,
                storageError: null,
                mdtDialog: null,

                initEmptyProject: () =>
                    set((state) => {
                        state.config = emptyConfig();
                        state.hasInitialized = true;
                        state.selectedMdtKey = null;
                        state.activeSection = "general";
                        state.selectedTabIndex = null;
                        state.isLauncherOpen = false;
                        state.lastSavedAt = Date.now();
                    }),

                initFromTemplate: () =>
                    set((state) => {
                        state.config = clone(starterTemplate);
                        state.hasInitialized = true;
                        state.selectedMdtKey = firstMdtKey(state.config);
                        state.activeSection = "general";
                        state.selectedTabIndex = null;
                        state.isLauncherOpen = false;
                        state.lastSavedAt = Date.now();
                    }),

                importProject: (rawJson) => {
                    if (typeof rawJson !== "object" || rawJson === null || Array.isArray(rawJson)) {
                        return { success: false, error: "The file must contain a JSON object at the top level." };
                    }

                    const source = rawJson as Record<string, unknown>;
                    const imported: MdtRootConfig = {
                        $schema: typeof source.$schema === "string" ? source.$schema : DEFAULT_SCHEMA_PATH,
                    };

                    let skipped = 0;

                    for (const [key, value] of Object.entries(source)) {
                        if (key === "$schema") {
                            continue;
                        }

                        if (isMdtConfig(value)) {
                            imported[key] = value;
                        } else {
                            skipped += 1;
                        }
                    }

                    if (Object.keys(imported).filter((key) => key !== "$schema").length === 0) {
                        return { success: false, error: "No MDT configurations were found in this file." };
                    }

                    set((state) => {
                        state.config = imported;
                        state.hasInitialized = true;
                        state.selectedMdtKey = firstMdtKey(imported);
                        state.activeSection = "general";
                        state.selectedTabIndex = null;
                        state.isLauncherOpen = false;
                        state.lastSavedAt = Date.now();
                    });

                    return skipped > 0
                        ? { success: true, error: `${skipped} unsupported top-level value(s) were ignored.` }
                        : { success: true };
                },

                resetProject: () =>
                    set((state) => {
                        state.config = emptyConfig();
                        state.hasInitialized = false;
                        state.selectedMdtKey = null;
                        state.activeSection = "general";
                        state.selectedTabIndex = null;
                        state.isLauncherOpen = true;
                        state.lastSavedAt = null;
                    }),

                addMdt: (key, copyFromKey) =>
                    set((state) => {
                        const trimmed = key.trim();

                        if (!trimmed || trimmed === "$schema" || state.config[trimmed] !== undefined) {
                            return;
                        }

                        if (copyFromKey) {
                            const source = getMdt(state.config, copyFromKey);
                            const job = trimmed.toLowerCase();
                            const sourceJob = source?.jobs?.[0] ?? copyFromKey.toLowerCase();
                            const inheritedPermissions = source?.defaultPermissions?.[sourceJob];

                            // The copy gets its own job and a matching default
                            // permissions entry instead of relying on the source job.
                            state.config[trimmed] = {
                                copy: copyFromKey,
                                name: titleCase(trimmed),
                                department: "",
                                jobs: [job],
                                defaultPermissions: { [job]: clone(inheritedPermissions ?? { view: 0 }) },
                                disabledTabs: [],
                            };
                        } else {
                            state.config[trimmed] = createDefaultMdt(trimmed);
                        }

                        state.selectedMdtKey = trimmed;
                        state.activeSection = "general";
                        state.selectedTabIndex = null;
                        touch(state);
                    }),

                duplicateMdt: (key, newKey) =>
                    set((state) => {
                        const trimmed = newKey.trim();
                        const source = getMdt(state.config, key);

                        if (!source || !trimmed || trimmed === "$schema" || state.config[trimmed] !== undefined) {
                            return;
                        }

                        const copy = clone(source);
                        copy.name = titleCase(trimmed);
                        state.config[trimmed] = copy;
                        state.selectedMdtKey = trimmed;
                        state.selectedTabIndex = null;
                        touch(state);
                    }),

                renameMdtKey: (oldKey, newKey) =>
                    set((state) => {
                        const trimmed = newKey.trim();
                        const source = getMdt(state.config, oldKey);

                        if (!source || !trimmed || oldKey === trimmed || trimmed === "$schema" || state.config[trimmed] !== undefined) {
                            return;
                        }

                        const keys = Object.keys(state.config);
                        state.config[trimmed] = source;
                        delete state.config[oldKey];

                        for (const key of keys) {
                            if (key === oldKey) {
                                continue;
                            }

                            const mdt = getMdt(state.config, key);

                            if (!mdt) {
                                continue;
                            }

                            if (mdt.copy === oldKey) {
                                mdt.copy = trimmed;
                            }

                            for (const tab of mdt.tabs ?? []) {
                                if (tab.shared && tab.mdt === oldKey) {
                                    tab.mdt = trimmed;
                                }
                            }
                        }

                        if (state.selectedMdtKey === oldKey) {
                            state.selectedMdtKey = trimmed;
                        }

                        touch(state);
                    }),

                deleteMdt: (key) =>
                    set((state) => {
                        if (!getMdt(state.config, key)) {
                            return;
                        }

                        delete state.config[key];

                        if (state.selectedMdtKey === key) {
                            state.selectedMdtKey = firstMdtKey(state.config);
                            state.selectedTabIndex = null;
                            state.activeSection = "general";
                        }

                        touch(state);
                    }),

                updateMdtField: (mdtKey, field, value) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);

                        if (!mdt) {
                            return;
                        }

                        if (value === undefined) {
                            delete mdt[field];
                        } else {
                            mdt[field] = value;
                        }

                        touch(state);
                    }),

                updateMdtOptions: (mdtKey, patch) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);

                        if (!mdt) {
                            return;
                        }

                        const options = { ...(mdt.options ?? {}) };

                        for (const [key, value] of Object.entries(patch)) {
                            if (value === undefined) {
                                delete options[key];
                            } else {
                                options[key] = value;
                            }
                        }

                        mdt.options = options;
                        touch(state);
                    }),

                addTab: (mdtKey, tab) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);

                        if (!mdt) {
                            return;
                        }

                        mdt.tabs = [...(mdt.tabs ?? []), tab];
                        state.selectedTabIndex = mdt.tabs.length - 1;
                        state.activeSection = "tabs";
                        touch(state);
                    }),

                updateTab: (mdtKey, tabIndex, updater) =>
                    set((state) => {
                        const tab = getMdt(state.config, mdtKey)?.tabs?.[tabIndex];

                        if (!tab) {
                            return;
                        }

                        updater(tab);
                        touch(state);
                    }),

                reorderTabs: (mdtKey, fromIndex, toIndex) =>
                    set((state) => {
                        const tabs = getMdt(state.config, mdtKey)?.tabs;

                        if (!tabs || fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= tabs.length || toIndex >= tabs.length) {
                            return;
                        }

                        const [moved] = tabs.splice(fromIndex, 1);
                        tabs.splice(toIndex, 0, moved);

                        if (state.selectedTabIndex === fromIndex) {
                            state.selectedTabIndex = toIndex;
                        }

                        touch(state);
                    }),

                deleteTab: (mdtKey, tabIndex) =>
                    set((state) => {
                        const tabs = getMdt(state.config, mdtKey)?.tabs;

                        if (!tabs || !tabs[tabIndex]) {
                            return;
                        }

                        tabs.splice(tabIndex, 1);

                        if (state.selectedTabIndex !== null) {
                            if (state.selectedTabIndex === tabIndex) {
                                state.selectedTabIndex = tabs.length > 0 ? Math.min(tabIndex, tabs.length - 1) : null;
                            } else if (state.selectedTabIndex > tabIndex) {
                                state.selectedTabIndex -= 1;
                            }
                        }

                        touch(state);
                    }),

                addField: (mdtKey, tabIndex, field) =>
                    set((state) => {
                        const tab = getMdt(state.config, mdtKey)?.tabs?.[tabIndex];

                        if (!tab) {
                            return;
                        }

                        tab.fields = [...(tab.fields ?? []), field];
                        touch(state);
                    }),

                updateField: (mdtKey, tabIndex, fieldIndex, updater) =>
                    set((state) => {
                        const field = getMdt(state.config, mdtKey)?.tabs?.[tabIndex]?.fields?.[fieldIndex];

                        if (!field) {
                            return;
                        }

                        updater(field);
                        touch(state);
                    }),

                deleteField: (mdtKey, tabIndex, fieldIndex) =>
                    set((state) => {
                        const fields = getMdt(state.config, mdtKey)?.tabs?.[tabIndex]?.fields;

                        if (!fields || !fields[fieldIndex]) {
                            return;
                        }

                        fields.splice(fieldIndex, 1);
                        touch(state);
                    }),

                moveField: (mdtKey, tabIndex, fromIndex, toIndex) =>
                    set((state) => {
                        const fields = getMdt(state.config, mdtKey)?.tabs?.[tabIndex]?.fields;

                        if (!fields || fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= fields.length || toIndex >= fields.length) {
                            return;
                        }

                        const [moved] = fields.splice(fromIndex, 1);
                        fields.splice(toIndex, 0, moved);
                        touch(state);
                    }),

                addJob: (mdtKey, job) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);
                        const trimmed = job.trim();

                        if (!mdt || !trimmed) {
                            return;
                        }

                        const jobs = new Set(mdt.jobs ?? Object.keys(mdt.defaultPermissions ?? {}));

                        jobs.add(trimmed);
                        mdt.jobs = [...jobs];
                        mdt.defaultPermissions = { ...(mdt.defaultPermissions ?? {}), [trimmed]: mdt.defaultPermissions?.[trimmed] ?? {} };
                        touch(state);
                    }),

                removeJob: (mdtKey, job) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);

                        if (!mdt) {
                            return;
                        }

                        mdt.jobs = (mdt.jobs ?? []).filter((candidate) => candidate !== job);

                        if (mdt.defaultPermissions) {
                            delete mdt.defaultPermissions[job];

                            if (Object.keys(mdt.defaultPermissions).length === 0) {
                                delete mdt.defaultPermissions;
                            }
                        }

                        for (const tab of mdt.tabs ?? []) {
                            if (tab.permissions) {
                                delete tab.permissions[job];

                                if (Object.keys(tab.permissions).length === 0) {
                                    delete tab.permissions;
                                }
                            }
                        }

                        touch(state);
                    }),

                updateDefaultPermission: (mdtKey, job, permission, value) =>
                    set((state) => {
                        const mdt = getMdt(state.config, mdtKey);

                        if (!mdt) {
                            return;
                        }

                        mdt.defaultPermissions = mdt.defaultPermissions ?? {};
                        mdt.defaultPermissions[job] = mdt.defaultPermissions[job] ?? {};

                        if (value === undefined) {
                            delete mdt.defaultPermissions[job][permission];
                        } else {
                            mdt.defaultPermissions[job][permission] = value;
                        }

                        if (Object.keys(mdt.defaultPermissions[job]).length === 0) {
                            delete mdt.defaultPermissions[job];
                        }

                        touch(state);
                    }),

                updateTabPermission: (mdtKey, tabIndex, job, permission, value) =>
                    set((state) => {
                        const tab = getMdt(state.config, mdtKey)?.tabs?.[tabIndex];

                        if (!tab) {
                            return;
                        }

                        tab.permissions = tab.permissions ?? {};
                        tab.permissions[job] = tab.permissions[job] ?? {};

                        if (value === undefined) {
                            delete tab.permissions[job][permission];
                        } else {
                            tab.permissions[job][permission] = value;
                        }

                        if (Object.keys(tab.permissions[job]).length === 0) {
                            delete tab.permissions[job];
                        }

                        touch(state);
                    }),

                selectMdt: (key) =>
                    set((state) => {
                        state.selectedMdtKey = key;
                        state.selectedTabIndex = null;
                        state.activeSection = "general";
                    }),

                setActiveSection: (section) =>
                    set((state) => {
                        state.activeSection = section;
                    }),

                selectTab: (tabIndex) =>
                    set((state) => {
                        state.selectedTabIndex = tabIndex;
                    }),

                setLauncherOpen: (open) =>
                    set((state) => {
                        state.isLauncherOpen = open;
                    }),

                setRawJsonOpen: (open) =>
                    set((state) => {
                        state.isRawJsonOpen = open;
                    }),

                setSharingOpen: (open) =>
                    set((state) => {
                        state.isSharingOpen = open;
                    }),

                setValidationOpen: (open) =>
                    set((state) => {
                        state.isValidationOpen = open;
                    }),

                dismissStorageError: () =>
                    set((state) => {
                        state.storageError = null;
                    }),

                openMdtDialog: (mode, sourceKey) =>
                    set((state) => {
                        state.mdtDialog = { mode, sourceKey };
                    }),

                closeMdtDialog: () =>
                    set((state) => {
                        state.mdtDialog = null;
                    }),

                focusIssue: ({ mdtKey, section, tabIndex }) =>
                    set((state) => {
                        if (mdtKey && getMdt(state.config, mdtKey)) {
                            state.selectedMdtKey = mdtKey;
                        }

                        if (section) {
                            state.activeSection = section;
                        }

                        if (tabIndex !== undefined) {
                            state.selectedTabIndex = tabIndex;
                        }

                        state.isValidationOpen = false;
                    }),
            };
        }),
        {
            name: STORAGE_KEY,
            version: 1,
            storage: createJSONStorage(() => safeStorage),
            partialize: (state) =>
                ({
                    hasInitialized: state.hasInitialized,
                    lastSavedAt: state.lastSavedAt,
                    config: state.config,
                    selectedMdtKey: state.selectedMdtKey,
                }) as ConfigStore,
        },
    ),
);
