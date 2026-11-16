import { DEFAULT_SCHEMA_PATH, getMdtEntries, type MdtRootConfig, type TabObject } from "@/types/mdt.types";

function pruneTab(tab: TabObject) {
    if (tab.permissions && Object.keys(tab.permissions).length === 0) {
        delete tab.permissions;
    }

    if (tab.fields && tab.fields.length === 0) {
        delete tab.fields;
    }

    if (tab.allow && tab.allow.length === 0) {
        delete tab.allow;
    }

    if (!tab.shared) {
        delete tab.shared;
        delete tab.mdt;
    }

    if (tab.type !== "reports" && tab.type !== "catalog") {
        delete tab.shared;
        delete tab.mdt;
    }
}

/**
 * Produces a clean mdts.json payload: UI-only state is dropped, empty optional
 * collections are removed and the schema reference is always present.
 */
export function cleanConfigForExport(config: MdtRootConfig): MdtRootConfig {
    const clone = JSON.parse(JSON.stringify(config)) as MdtRootConfig;

    clone.$schema = typeof clone.$schema === "string" ? clone.$schema : DEFAULT_SCHEMA_PATH;

    for (const [, mdt] of getMdtEntries(clone)) {
        if (!mdt.copy) {
            delete mdt.disabledTabs;
        } else if (mdt.disabledTabs && mdt.disabledTabs.length === 0) {
            delete mdt.disabledTabs;
        }

        if (mdt.jobs && mdt.jobs.length === 0) {
            delete mdt.jobs;
        }

        if (mdt.options && Object.keys(mdt.options).length === 0) {
            delete mdt.options;
        }

        // `defaultPermissions` is required for standard MDTs, so only an inherited
        // MDT may drop it when it carries no overrides.
        if (mdt.copy && mdt.defaultPermissions && Object.keys(mdt.defaultPermissions).length === 0) {
            delete mdt.defaultPermissions;
        }

        mdt.tabs?.forEach(pruneTab);
    }

    return clone;
}

export function serialiseConfig(config: MdtRootConfig): string {
    return JSON.stringify(cleanConfigForExport(config), null, 4);
}

export function downloadConfig(config: MdtRootConfig, fileName = "mdts.json") {
    const blob = new Blob([serialiseConfig(config)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
}
