import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import schema from "@/data/mdts.schema.json";
import type { EditorSection, MdtRootConfig } from "@/types/mdt.types";

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const validateConfig = ajv.compile(schema);

export interface ValidationIssue {
    /** Raw JSON Pointer from AJV, e.g. `/Police/tabs/3/statuses`. */
    pointer: string;
    /** Decoded path tokens. */
    tokens: string[];
    /** Human readable path, e.g. `Police › Tabs › Warrants › Statuses`. */
    friendlyPath: string;
    message: string;
    mdtKey?: string;
    tabIndex?: number;
    section: EditorSection;
}

const TOKEN_LABELS: Record<string, string> = {
    $schema: "Schema",
    appIcon: "App icon",
    deviceName: "Device name",
    colorTheme: "Color theme",
    defaultPermissions: "Default permissions",
    disabledTabs: "Disabled tabs",
    entityFields: "Entity fields",
    sliderLabels: "Slider labels",
    linkType: "Link type",
    linkId: "Link ID",
    dateFormat: "Date format",
    liveEdit: "Live edit",
    showInList: "Show in list",
    sharedUsers: "Shared users",
    triangulation: "Triangulation",
    cellTowerTime: "Cell tower time",
    successRate: "Success rate",
    rangeMultiplier: "Range multiplier",
    minCallDuration: "Minimum call duration",
    cellTowers: "Cell towers",
    createWiretap: "Create wiretap",
    listenWiretap: "Listen wiretap",
    messageWiretap: "Message wiretap",
    removeWiretap: "Remove wiretap",
    callHistory: "Call history",
    requireCall: "Require call",
    allow: "Allowed actions",
    content: "Home content",
};

function labelForToken(token: string): string {
    if (TOKEN_LABELS[token]) {
        return TOKEN_LABELS[token];
    }

    return token
        .replace(/[_-]+/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

function decodePointerToken(token: string): string {
    return decodeURIComponent(token).replace(/~1/g, "/").replace(/~0/g, "~");
}

function getTabLabel(config: MdtRootConfig, mdtKey: string, tabIndex: number): string | null {
    const mdt = config[mdtKey];

    if (!mdt || typeof mdt === "string" || !Array.isArray(mdt.tabs)) {
        return null;
    }

    const tab = mdt.tabs[tabIndex];

    return tab?.label || tab?.id || tab?.type || null;
}

function describePath(config: MdtRootConfig, tokens: string[]): string {
    const parts: string[] = [];

    tokens.forEach((token, index) => {
        const previous = tokens[index - 1];

        if (/^\d+$/.test(token)) {
            const position = Number(token);

            if (previous === "tabs") {
                const mdtKey = tokens[0];
                const tabLabel = getTabLabel(config, mdtKey, position);
                parts.push(tabLabel ? `${tabLabel} (#${position + 1})` : `Tab #${position + 1}`);
                return;
            }

            if (previous === "fields") {
                parts.push(`Field #${position + 1}`);
                return;
            }

            parts.push(`Item #${position + 1}`);
            return;
        }

        parts.push(labelForToken(token));
    });

    return parts.join(" › ");
}

function describeError(error: {
    keyword: string;
    params: Record<string, unknown>;
    message?: string;
}): string {
    const params = error.params;

    switch (error.keyword) {
        case "required":
            return `Missing required property "${String(params.missingProperty)}".`;
        case "additionalProperties":
            return `Unknown property "${String(params.additionalProperty)}" is not allowed here.`;
        case "enum":
            return `Must be one of: ${(params.allowedValues as unknown[] | undefined)?.join(", ") ?? ""}.`;
        case "pattern":
            return `Value must match the format ${String(params.pattern)}.`;
        case "type":
            return `Must be a ${String(params.type)}.`;
        case "const":
            return `Must be "${String(params.allowedValue)}".`;
        case "minimum":
            return `Must be ${String(params.comparison)} or greater.`;
        case "maximum":
            return `Must be ${String(params.comparison)} or lower.`;
        case "minItems":
            return `Add at least ${String(params.limit)} item(s).`;
        case "maxItems":
            return `Use no more than ${String(params.limit)} item(s).`;
        case "minLength":
            return `Must be at least ${String(params.limit)} characters.`;
        case "oneOf":
        case "anyOf":
            return "Value does not match any of the allowed shapes for this property.";
        default:
            return error.message ?? "Invalid value.";
    }
}

export function validateMdtConfig(config: MdtRootConfig): ValidationIssue[] {
    const valid = validateConfig(config);

    if (valid) {
        return [];
    }

    const issues: ValidationIssue[] = [];
    const seen = new Set<string>();

    for (const error of validateConfig.errors ?? []) {
        const tokens = (error.instancePath || "")
            .split("/")
            .filter(Boolean)
            .map(decodePointerToken);

        const missingProperty = typeof error.params?.missingProperty === "string" ? error.params.missingProperty : undefined;
        const dedupeKey = `${error.instancePath}|${missingProperty ?? ""}`;

        if (seen.has(dedupeKey)) {
            continue;
        }

        seen.add(dedupeKey);

        const mdtKey = tokens[0] && tokens[0] !== "$schema" ? tokens[0] : undefined;
        const tabIndex = tokens[1] === "tabs" && /^\d+$/.test(tokens[2] ?? "") ? Number(tokens[2]) : undefined;
        const section: EditorSection =
            tokens[1] === "tabs" ? "tabs" : tokens[1] === "defaultPermissions" ? "permissions" : "general";

        const tokenPath = missingProperty ? [...tokens, missingProperty] : tokens;

        issues.push({
            pointer: error.instancePath || "/",
            tokens,
            friendlyPath: describePath(config, tokenPath) || "Configuration",
            message: describeError(error as unknown as { keyword: string; params: Record<string, unknown>; message?: string }),
            mdtKey,
            tabIndex,
            section,
        });
    }

    return issues;
}

export const MDTS_SCHEMA = schema;
