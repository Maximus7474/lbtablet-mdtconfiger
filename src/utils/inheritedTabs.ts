import type { TabObject } from "@/types/mdt.types";

/** The identifier written to `disabledTabs` when a single tab is hidden. */
export function tabInheritanceKey(tab: TabObject): string {
    return tab.id || tab.type;
}

export function isTabInherited(tab: TabObject, disabled: string[]): boolean {
    return !disabled.includes(tabInheritanceKey(tab));
}

/**
 * Older configs can hide a whole tab type with one `disabledTabs` entry
 * (e.g. `"reports"`). Expand those entries into the individual tab IDs they
 * currently hide, so a later toggle can only change the tab it was made on.
 */
export function expandLegacyDisabledTabs(tabs: TabObject[], disabled: string[]): string[] {
    const expanded = disabled.flatMap((entry) => {
        const typeTabs = tabs.filter((tab) => tab.type === entry);
        const addressedTabs = typeTabs.filter((tab) => tab.id);

        if (addressedTabs.length === 0) {
            return [entry];
        }

        // Keep the type entry for tabs of the same type that have no ID.
        return [
            ...addressedTabs.map((tab) => tab.id as string),
            ...(addressedTabs.length < typeTabs.length ? [entry] : []),
        ];
    });

    return [...new Set(expanded)];
}

/** Toggles exactly one tab, migrating any legacy type-wide entries first. */
export function toggleInheritedTab(
    tabs: TabObject[],
    disabled: string[],
    tab: TabObject,
    shouldInherit: boolean,
): string[] {
    const key = tabInheritanceKey(tab);
    const expanded = expandLegacyDisabledTabs(tabs, disabled);

    return shouldInherit ? expanded.filter((entry) => entry !== key) : [...new Set([...expanded, key])];
}
