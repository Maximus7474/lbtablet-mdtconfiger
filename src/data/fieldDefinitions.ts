import type { FieldObject, FieldType } from "@/types/mdt.types";

export type FieldGroup = "Inputs" | "Relations" | "Media" | "System";

export interface FieldDefinition {
    type: FieldType;
    label: string;
    description: string;
    group: FieldGroup;
    /** Entity fields are engine-managed and never rendered as editable cards. */
    hidden?: boolean;
    create: () => FieldObject;
}

export const FIELD_DEFINITIONS: Record<FieldType, FieldDefinition> = {
    text: {
        type: "text",
        label: "Text",
        description: "Free text, optionally pre-filled with a markdown template.",
        group: "Inputs",
        create: () => ({ id: "new_text", type: "text", label: "New text", size: "medium" }),
    },
    dropdown: {
        type: "dropdown",
        label: "Dropdown",
        description: "Select one option from a configurable list.",
        group: "Inputs",
        create: () => ({ id: "new_dropdown", type: "dropdown", label: "New dropdown", options: ["Option 1", "Option 2"] }),
    },
    tag: {
        type: "tag",
        label: "Tags",
        description: "Free-form tags, optionally multiple.",
        group: "Inputs",
        create: () => ({ id: "new_tags", type: "tag", label: "Tags", multiple: true }),
    },
    photo: {
        type: "photo",
        label: "Photo",
        description: "Image upload field, optionally multiple.",
        group: "Media",
        create: () => ({ id: "new_gallery", type: "photo", label: "Gallery", multiple: true }),
    },
    weapon: {
        type: "weapon",
        label: "Weapon record",
        description: "Link one or more registered weapons.",
        group: "Relations",
        create: () => ({ id: "new_weapons", type: "weapon", label: "Weapons involved", multiple: true }),
    },
    employee: {
        type: "employee",
        label: "Employee",
        description: "Link department employees.",
        group: "Relations",
        create: () => ({ id: "new_officers", type: "employee", label: "Officers involved", multiple: true }),
    },
    person: {
        type: "person",
        label: "Person",
        description: "Link civilians, with optional criminal catalog lookup.",
        group: "Relations",
        create: () => ({ id: "new_civilians", type: "person", label: "Civilians involved", multiple: true }),
    },
    linked: {
        type: "linked",
        label: "Linked record",
        description: "Link records from another tab, e.g. reports or warrants.",
        group: "Relations",
        create: () => ({ id: "new_linked", type: "linked", label: "Linked records", linkType: "reports", multiple: true }),
    },
    vehicle: {
        type: "vehicle",
        label: "Vehicle record",
        description: "Link a registered vehicle.",
        group: "Relations",
        create: () => ({ id: "new_vehicle", type: "vehicle", label: "Vehicle involved", multiple: true }),
    },
    vehicles: {
        type: "vehicles",
        label: "Vehicle list",
        description: "Show every vehicle owned by the profile.",
        group: "Relations",
        create: () => ({ id: "new_vehicles", type: "vehicles", label: "Vehicles" }),
    },
    property: {
        type: "property",
        label: "Property record",
        description: "Link a registered property.",
        group: "Relations",
        create: () => ({ id: "new_property", type: "property", label: "Property" }),
    },
    properties: {
        type: "properties",
        label: "Property list",
        description: "Show every property owned by the profile.",
        group: "Relations",
        create: () => ({ id: "new_properties", type: "properties", label: "Properties" }),
    },
    target: {
        type: "target",
        label: "Target",
        description: "Person and/or vehicle target with a subtitle path.",
        group: "Relations",
        create: () => ({ id: "new_target", type: "target", label: "Target", person: true, vehicle: true }),
    },
    profile: {
        type: "profile",
        label: "Profile",
        description: "Link a civilian profile.",
        group: "Relations",
        create: () => ({ id: "new_profile", type: "profile", label: "Profile" }),
    },
    charges: {
        type: "charges",
        label: "Charges",
        description: "Charge list resolved from the catalog.",
        group: "Relations",
        create: () => ({ id: "new_charges", type: "charges", label: "Charges" }),
    },
    licenses: {
        type: "licenses",
        label: "Licenses",
        description: "Driving, weapon and business licenses.",
        group: "Relations",
        create: () => ({ id: "new_licenses", type: "licenses", label: "Licenses" }),
    },
    entity: {
        type: "entity",
        label: "Entity bindings",
        description: "Engine-managed base entity data. Hidden from the editor.",
        group: "System",
        hidden: true,
        create: () => ({ id: "new_entity", type: "entity", label: "Entity", entityFields: [] }),
    },
    stash: {
        type: "stash",
        label: "Evidence stash",
        description: "Evidence stash attached to the entry.",
        group: "System",
        create: () => ({ id: "new_stash", type: "stash", label: "Stash" }),
    },
    slider: {
        type: "slider",
        label: "Slider",
        description: "Numeric slider with optional labels.",
        group: "Inputs",
        create: () => ({ id: "new_slider", type: "slider", label: "Severity", min: 0, max: 10, step: 1 }),
    },
    date: {
        type: "date",
        label: "Date",
        description: "Date picker with a configurable format.",
        group: "Inputs",
        create: () => ({ id: "new_date", type: "date", label: "Date", dateFormat: "YYYY-MM-DD" }),
    },
    location: {
        type: "location",
        label: "Location",
        description: "Map location picker.",
        group: "Inputs",
        create: () => ({ id: "new_location", type: "location", label: "Location" }),
    },
    visibility: {
        type: "visibility",
        label: "Visibility selector",
        description: "Private report toggle. The ID is locked to `private`.",
        group: "System",
        create: () => ({ id: "private", type: "visibility", label: "APPS.MDT.REPORTS.VISIBILITY.TITLE" }),
    },
    sharedUsers: {
        type: "sharedUsers",
        label: "Shared users",
        description: "Users allowed into a private report. The ID is locked to `sharedUsers`.",
        group: "System",
        create: () => ({ id: "sharedUsers", type: "sharedUsers", label: "APPS.MDT.REPORTS.SHARED_WITH" }),
    },
};

export const FIELD_TYPE_ORDER: FieldType[] = [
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
    "stash",
    "slider",
    "date",
    "location",
    "visibility",
    "sharedUsers",
    "entity",
];

/** IDs that the schema pins for a given field type. */
export const LOCKED_FIELD_IDS: Partial<Record<FieldType, string>> = {
    visibility: "private",
    sharedUsers: "sharedUsers",
};
