import { DISABLED_GRADE } from "@/components/permissions/PermissionsMatrix";
import { getMdtEntries, type MdtConfig, type PermissionMap, type PermissionValue, type TabObject } from "@/types/mdt.types";
import type { MdtRootConfig } from "@/types/mdt.types";
import { expandLegacyDisabledTabs, isTabInherited } from "@/utils/inheritedTabs";

export interface ResolvedMdt {
    key: string;
    config: MdtConfig;
    name: string;
    department: string;
    colorTheme: string;
    tabs: TabObject[];
    jobs: string[];
    inheritedFrom?: string;
}

export function resolveMdtTabs(config: MdtRootConfig, key: string, seen: Set<string> = new Set()): TabObject[] {
    if (seen.has(key)) {
        return [];
    }

    seen.add(key);

    const mdt = config[key];

    if (!mdt || typeof mdt === "string") {
        return [];
    }

    if (!mdt.copy) {
        return mdt.tabs ?? [];
    }

    if (mdt.tabs && mdt.tabs.length > 0) {
        return mdt.tabs;
    }

    const inherited = resolveMdtTabs(config, mdt.copy, seen);
    const disabled = expandLegacyDisabledTabs(inherited, mdt.disabledTabs ?? []);

    return inherited.filter((tab) => isTabInherited(tab, disabled));
}

function resolveInheritedValue<K extends keyof MdtConfig>(
    config: MdtRootConfig,
    key: string,
    field: K,
    seen: Set<string> = new Set(),
): MdtConfig[K] | undefined {
    if (seen.has(key)) {
        return undefined;
    }

    seen.add(key);

    const mdt = config[key];

    if (!mdt || typeof mdt === "string") {
        return undefined;
    }

    if (mdt[field] !== undefined) {
        return mdt[field];
    }

    return mdt.copy ? resolveInheritedValue(config, mdt.copy, field, seen) : undefined;
}

export function resolveMdt(config: MdtRootConfig, key: string): ResolvedMdt | null {
    const mdt = config[key];

    if (!mdt || typeof mdt === "string") {
        return null;
    }

    const jobs =
        resolveInheritedValue(config, key, "jobs") ??
        Object.keys(mdt.defaultPermissions ?? {}) ??
        [];

    return {
        key,
        config: mdt,
        name: (resolveInheritedValue(config, key, "name") as string | undefined) ?? key,
        department: (resolveInheritedValue(config, key, "department") as string | undefined) ?? "",
        colorTheme: (resolveInheritedValue(config, key, "colorTheme") as string | undefined) ?? "#348de9",
        tabs: resolveMdtTabs(config, key),
        jobs: jobs.length > 0 ? jobs : [key.toLowerCase()],
        inheritedFrom: mdt.copy,
    };
}

export function getJobNames(config: MdtRootConfig, key: string, extra: Record<string, PermissionMap> | undefined): string[] {
    const resolved = resolveMdt(config, key);
    const merged = new Set<string>(resolved?.jobs ?? []);

    Object.keys(extra ?? {}).forEach((job) => merged.add(job));

    if (merged.size === 0) {
        merged.add(key.toLowerCase());
    }

    return [...merged];
}

export function permissionLabel(value: PermissionValue | undefined): string {
    if (value === undefined) {
        return "Not set";
    }

    if (value === true) {
        return "All grades";
    }

    if (value === false || value === DISABLED_GRADE) {
        return "Disabled";
    }

    if (Array.isArray(value)) {
        return value.length === 0 ? "No grades" : `Grades ${value.join(", ")}`;
    }

    return value === 0 ? "Grade 0+" : `Grade ${value}+`;
}

export type AccessTone = "full" | "view" | "none" | "custom";

export interface AccessSummary {
    label: string;
    tone: AccessTone;
}

export function summariseAccess(permissions: Record<string, PermissionMap> | undefined): AccessSummary {
    const first = Object.values(permissions ?? {})[0];

    if (!first) {
        return { label: "No permissions set", tone: "none" };
    }

    const canWrite = [first.create, first.edit, first.delete].some(
        (value) => value !== undefined && value !== false && value !== DISABLED_GRADE,
    );

    if (!canWrite) {
        const view = first.view;
        return { label: view === undefined ? "Hidden" : `View only (${permissionLabel(view).toLowerCase()})`, tone: "view" };
    }

    const isFull = ["create", "edit", "delete"].every((key) => first[key] === true || first[key] === 0);

    return isFull ? { label: "Full access", tone: "full" } : { label: "Custom access", tone: "custom" };
}

export interface SharedResource {
    key: string;
    type: "reports" | "catalog";
    id: string;
    ownerMdt: string;
    label: string;
    icon?: string;
    consumers: {
        mdtKey: string;
        mdtName: string;
        tab: TabObject;
        access: AccessSummary;
    }[];
}

export function getSharedResources(config: MdtRootConfig): SharedResource[] {
    const resources = new Map<string, SharedResource>();

    for (const [mdtKey, mdt] of getMdtEntries(config)) {
        for (const tab of mdt.tabs ?? []) {
            if (!tab.shared || !tab.mdt || (tab.type !== "reports" && tab.type !== "catalog")) {
                continue;
            }

            const ownerTabs = resolveMdtTabs(config, tab.mdt);
            const source =
                ownerTabs.find((candidate) => tab.id && candidate.id === tab.id) ??
                ownerTabs.find((candidate) => candidate.type === tab.type);
            const resourceKey = `${tab.mdt}::${tab.type}::${tab.id ?? source?.id ?? tab.type}`;
            const resolvedOwner = resolveMdt(config, tab.mdt);
            const resolvedConsumer = resolveMdt(config, mdtKey);

            const resource =
                resources.get(resourceKey) ??
                ({
                    key: resourceKey,
                    type: tab.type,
                    id: tab.id ?? source?.id ?? tab.type,
                    ownerMdt: tab.mdt,
                    label: source?.label ?? tab.label ?? tab.id ?? tab.type,
                    icon: source?.icon ?? tab.icon,
                    consumers: [],
                } satisfies SharedResource);

            resource.consumers.push({
                mdtKey,
                mdtName: resolvedConsumer?.name ?? mdtKey,
                tab,
                access: summariseAccess(tab.permissions),
            });

            if (!resolvedOwner) {
                resource.label = tab.label ?? resource.label;
            }

            resources.set(resourceKey, resource);
        }
    }

    return [...resources.values()];
}

export function getOwnedShareCount(config: MdtRootConfig, mdtKey: string): number {
    return getSharedResources(config).filter((resource) => resource.ownerMdt === mdtKey).length;
}

export function getIncomingShareCount(config: MdtRootConfig, mdtKey: string): number {
    const mdt = config[mdtKey];

    if (!mdt || typeof mdt === "string") {
        return 0;
    }

    return (mdt.tabs ?? []).filter((tab) => tab.shared).length;
}
