import { PERMISSION_KEYS, type PermissionKey, type PermissionValue, type TabObject, type TabType } from "@/types/mdt.types";

export interface TabDefinition {
    type: TabType;
    label: string;
    description: string;
    /** Permissions that actually apply to this tab type, used to filter the matrix columns. */
    permissions: PermissionKey[];
    supportsFields: boolean;
    sharedCapable: boolean;
    create: () => TabObject;
}

export const PERMISSION_LABELS: Record<PermissionKey, { label: string; description: string }> = {
    view: { label: "View", description: "Open and read entries in this tab." },
    create: { label: "Create", description: "Create new entries." },
    edit: { label: "Edit", description: "Edit existing entries." },
    delete: { label: "Delete", description: "Delete existing entries." },
    pin: { label: "Pin", description: "Pin or unpin bulletin posts." },
    kick: { label: "Kick", description: "Kick members from units or chat rooms." },
    stash: { label: "Stash", description: "Access the evidence stash on a case." },
    private: { label: "Private", description: "Create or view private reports and entries." },
    fine: { label: "Fine", description: "Issue fines to civilians from the Profiles tab." },
    triangulate: { label: "Triangulate", description: "Triangulate a phone location via cell towers." },
    unlock: { label: "Unlock", description: "Brute-force unlock a confiscated phone." },
    callHistory: { label: "Call history", description: "Look up a phone's call history." },
    createWiretap: { label: "Create wiretap", description: "Place a wiretap on a phone number." },
    listenWiretap: { label: "Listen wiretap", description: "Listen to active wiretaps." },
    messageWiretap: { label: "Message wiretap", description: "Read messages from active wiretaps." },
    removeWiretap: { label: "Remove wiretap", description: "Remove a wiretap placed by another officer." },
    invite: { label: "Invite", description: "Invite members to a chat room." },
};

const CRUD: PermissionKey[] = ["view", "create", "edit", "delete"];

export const TAB_DEFINITIONS: Record<TabType, TabDefinition> = {
    home: {
        type: "home",
        label: "Home",
        description: "Overview screen that links to other tabs inside this MDT.",
        permissions: ["view"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "home", label: "Home", icon: "IoHome", content: [] }),
    },
    bulletin: {
        type: "bulletin",
        label: "Bulletin",
        description: "Department announcements and pinned posts.",
        permissions: ["view", "create", "edit", "delete", "pin"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "bulletin", label: "Bulletin", icon: "IoBookmark" }),
    },
    dispatch: {
        type: "dispatch",
        label: "Dispatch",
        description: "Live dispatch feed with calls and assigned units.",
        permissions: ["view"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "dispatch", label: "Dispatch", icon: "IoRadio" }),
    },
    units: {
        type: "units",
        label: "Units",
        description: "Unit board with statuses and default unit assignments.",
        permissions: ["view", "kick"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({
            type: "units",
            label: "Units",
            icon: "IoGrid",
            statuses: {
                available: { label: "Available", color: "green" },
                busy: { label: "Busy", color: "red" },
            },
            default: { status: "available", units: [] },
        }),
    },
    users: {
        type: "users",
        label: "Profiles",
        description: "Civilian and employee profiles with custom fields.",
        permissions: ["view", "create", "edit", "delete", "fine"],
        supportsFields: true,
        sharedCapable: false,
        create: () => ({ type: "users", label: "Profiles", icon: "IoPerson", fields: [] }),
    },
    vehicles: {
        type: "vehicles",
        label: "Vehicles",
        description: "Vehicle registry with owner lookups.",
        permissions: CRUD,
        supportsFields: true,
        sharedCapable: false,
        create: () => ({ type: "vehicles", label: "Vehicles", icon: "IoCarSport", fields: [] }),
    },
    properties: {
        type: "properties",
        label: "Properties",
        description: "Property registry with addresses and owners.",
        permissions: CRUD,
        supportsFields: true,
        sharedCapable: false,
        create: () => ({ type: "properties", label: "Properties", icon: "IoBusiness", fields: [] }),
    },
    weapons: {
        type: "weapons",
        label: "Weapons",
        description: "Weapon registry with serial numbers.",
        permissions: CRUD,
        supportsFields: true,
        sharedCapable: false,
        create: () => ({ type: "weapons", label: "Weapons", icon: "IoLocate", fields: [] }),
    },
    reports: {
        type: "reports",
        label: "Reports",
        description: "Reports, cases, warrants and any custom record type.",
        permissions: ["view", "create", "edit", "delete", "private"],
        supportsFields: true,
        sharedCapable: true,
        create: () => ({ type: "reports", id: "", label: "Reports", name: "report", icon: "IoFolder", fields: [] }),
    },
    catalog: {
        type: "catalog",
        label: "Catalog",
        description: "Charge catalog with severities, fines and jail time.",
        permissions: ["view", "create", "edit", "delete", "fine"],
        supportsFields: false,
        sharedCapable: true,
        create: () => ({
            type: "catalog",
            label: "Catalog",
            name: "offence",
            icon: "IoBook",
            severities: [
                { id: "Infraction", color: "green" },
                { id: "Misdemeanor", color: "orange" },
                { id: "Felony", color: "red" },
            ],
        }),
    },
    employees: {
        type: "employees",
        label: "Employees",
        description: "Department roster with ranks and duty state.",
        permissions: ["view", "create", "edit", "delete", "invite"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "employees", label: "Employees", icon: "IoPeople" }),
    },
    chat: {
        type: "chat",
        label: "Chat",
        description: "Department chat rooms.",
        permissions: ["view", "create", "edit", "delete", "kick", "invite"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "chat", label: "Chat", icon: "IoChatbubbles" }),
    },
    phone: {
        type: "phone",
        label: "Phone",
        description: "Phone forensics: triangulation, unlock and wiretaps.",
        permissions: ["view", "triangulate", "unlock", "callHistory", "createWiretap", "listenWiretap", "messageWiretap", "removeWiretap"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({
            type: "phone",
            label: "Phone",
            icon: "IoCall",
            triangulation: { requireCall: true, cellTowerTime: 2000, successRate: 60, rangeMultiplier: 1 },
            unlock: { time: [5, 15], chance: 35, attempts: 3 },
            wiretap: { minCallDuration: 10 },
        }),
    },
    jail: {
        type: "jail",
        label: "Jail",
        description: "Jail roster with sentence management.",
        permissions: CRUD,
        supportsFields: true,
        sharedCapable: false,
        create: () => ({ type: "jail", label: "Jail", icon: "IoLockClosed", fields: [] }),
    },
    logs: {
        type: "logs",
        label: "Logs",
        description: "Audit log of MDT activity.",
        permissions: ["view"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "logs", label: "Logs", icon: "IoTime" }),
    },
    iframe: {
        type: "iframe",
        label: "Embedded page",
        description: "Embed an external NUI page with bridge permissions.",
        permissions: ["view"],
        supportsFields: false,
        sharedCapable: false,
        create: () => ({ type: "iframe", id: "", label: "Embedded page", icon: "IoCodeSlash", url: "", allow: [] }),
    },
};

export const TAB_TYPE_ORDER: TabType[] = [
    "home",
    "bulletin",
    "dispatch",
    "units",
    "users",
    "vehicles",
    "properties",
    "weapons",
    "reports",
    "catalog",
    "employees",
    "chat",
    "phone",
    "jail",
    "logs",
    "iframe",
];

export const TAB_FIELD_SUPPORT: TabType[] = ["users", "vehicles", "properties", "weapons", "reports", "jail"];

/** Columns shown on the tab-level permissions matrix. */
export function tabPermissionKeys(type: TabType): PermissionKey[] {
    return TAB_DEFINITIONS[type].permissions;
}

/** Column set for MDT-wide default permissions. */
export const MDT_PERMISSION_KEYS: PermissionKey[] = [...PERMISSION_KEYS];

export function isPermissionDisabled(value: PermissionValue | undefined): boolean {
    return value === false;
}
