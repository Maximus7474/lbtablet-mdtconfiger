export const PERMISSION_KEYS = [
    "view",
    "create",
    "edit",
    "delete",
    "pin",
    "kick",
    "stash",
    "private",
    "fine",
    "triangulate",
    "unlock",
    "callHistory",
    "createWiretap",
    "listenWiretap",
    "messageWiretap",
    "removeWiretap",
    "invite",
] as const;

export type PermissionKey = (typeof PERMISSION_KEYS)[number];

/** A grade threshold, a boolean toggle, or an explicit list of grades. */
export type PermissionValue = boolean | number | number[];

export type PermissionMap = Record<string, PermissionValue>;

export const STATUS_COLORS = ["green", "red", "orange", "blue", "yellow", "gray", "purple", "white"] as const;

export type StatusColor = (typeof STATUS_COLORS)[number];

export const TAB_TYPES = [
    "home",
    "bulletin",
    "units",
    "dispatch",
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
] as const;

export type TabType = (typeof TAB_TYPES)[number];

export const FIELD_TYPES = [
    "text",
    "dropdown",
    "tag",
    "photo",
    "weapon",
    "employee",
    "person",
    "linked",
    "vehicle",
    "vehicles",
    "property",
    "properties",
    "target",
    "profile",
    "charges",
    "licenses",
    "entity",
    "stash",
    "slider",
    "date",
    "location",
    "visibility",
    "sharedUsers",
] as const;

export type FieldType = (typeof FIELD_TYPES)[number];

export const BRIDGE_ACTIONS = [
    "getContext",
    "search",
    "navigate",
    "openProfile",
    "openVehicle",
    "getTags",
    "notify",
    "toggleInput",
    "request",
] as const;

export type BridgeAction = (typeof BRIDGE_ACTIONS)[number];

export type LinkType = "reports" | "vehicles" | "properties" | "weapons";

export interface CallsignConfig {
    enabled: boolean;
    format: string;
    requireTemplate?: boolean;
    allowChange?: boolean;
    autoGenerate?: boolean;
}

export interface UnitStatus {
    label: string;
    color: StatusColor;
}

export interface DefaultUnit {
    name: string;
    status: string;
}

export interface Severity {
    id: string;
    color: StatusColor;
}

export interface DropdownOption {
    id: string;
    label: string;
    color?: StatusColor;
    default?: boolean;
}

export interface EntityFieldLabels {
    label?: string;
    color?: StatusColor;
}

export interface EntityFieldCheck {
    tabType: string;
    id: string;
    type: string;
    field: string;
    value: string;
    involvement?: string;
}

export interface EntityFieldConfig {
    id: string;
    label: string;
    value?: string;
    copyable?: boolean;
    clickable?: boolean;
    editable?: boolean;
    type?: "boolean";
    linkType?: "profile" | "vehicle" | "property" | "weapon";
    linkId?: string;
    labels?: { true?: EntityFieldLabels; false?: EntityFieldLabels };
    check?: EntityFieldCheck;
}

export interface FieldObject {
    id: string;
    type: FieldType;
    label: string;
    multiple?: boolean;
    editable?: boolean;
    color?: string;
    showInList?: boolean;
    template?: string;
    size?: "short" | "medium" | "long";
    liveEdit?: boolean;
    options?: (string | DropdownOption)[];
    entityFields?: EntityFieldConfig[];
    subtitle?: string | boolean;
    linkType?: LinkType;
    linkId?: string;
    catalog?: boolean;
    vehicle?: boolean;
    person?: boolean;
    involvement?: Record<string, boolean>;
    min?: number;
    max?: number;
    step?: number;
    sliderLabels?: Record<string, string>;
    dateFormat?: string;
    /** Passed through from existing configurations; controls target detail rendering. */
    details?: boolean;
}

export interface TriangulationConfig {
    requireCall: boolean;
    cellTowerTime: number;
    successRate: number;
    rangeMultiplier: number;
}

export interface UnlockConfig {
    time: [number, number];
    chance: number;
    attempts: number;
}

export interface WiretapConfig {
    minCallDuration?: number;
}

export interface UnitsDefault {
    status: string;
    units: DefaultUnit[];
}

export interface TabObject {
    type: TabType;
    id?: string;
    url?: string;
    allow?: BridgeAction[];
    label?: string;
    icon?: string;
    name?: string;
    shared?: boolean;
    mdt?: string;
    content?: string[];
    permissions?: Record<string, PermissionMap>;
    fields?: FieldObject[];
    default?: UnitsDefault;
    statuses?: Record<string, UnitStatus>;
    price?: string;
    jail?: boolean;
    fine?: boolean;
    fineLabel?: string;
    fineCatalog?: boolean;
    canFine?: boolean;
    canJail?: boolean;
    severities?: Severity[];
    triangulation?: TriangulationConfig;
    unlock?: UnlockConfig;
    wiretap?: WiretapConfig;
}

export interface MdtConfig {
    copy?: string;
    disabledTabs?: string[];
    name?: string;
    department?: string;
    deviceName?: string;
    appIcon?: string;
    icon?: string;
    colorTheme?: string;
    jobs?: string[];
    callsign?: CallsignConfig;
    options?: Record<string, boolean | string | number>;
    defaultPermissions?: Record<string, PermissionMap>;
    tabs?: TabObject[];
}

export interface MdtRootConfig {
    $schema?: string;
    [mdtKey: string]: MdtConfig | string | undefined;
}

export type EditorSection = "general" | "permissions" | "tabs";

export const DEFAULT_SCHEMA_PATH = "../.vscode/mdts.schema.json";

export function getMdtEntries(config: MdtRootConfig): [string, MdtConfig][] {
    return Object.entries(config).filter((entry): entry is [string, MdtConfig] => {
        const value = entry[1];
        return typeof value === "object" && value !== null && !Array.isArray(value);
    });
}

export function isMdtConfig(value: unknown): value is MdtConfig {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}
