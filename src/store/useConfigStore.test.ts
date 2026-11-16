import { beforeEach, describe, expect, it } from "vitest";
import canonicalConfig from "../../mdts.json";
import { starterTemplate } from "@/data/starterTemplate";
import { STORAGE_KEY, useConfigStore } from "@/store/useConfigStore";
import { minimalMdt } from "@/test/fixtures";
import { DEFAULT_SCHEMA_PATH, type MdtConfig } from "@/types/mdt.types";
import { cleanConfigForExport, serialiseConfig } from "@/utils/cleanExport";
import { validateMdtConfig } from "@/utils/schemaValidator";

const INVALID_TOP_LEVEL_MESSAGE = "The file must contain a JSON object at the top level.";
const NO_MDTS_MESSAGE = "No MDT configurations were found in this file.";

function resetStore() {
    useConfigStore.setState({
        hasInitialized: false,
        lastSavedAt: null,
        config: { $schema: DEFAULT_SCHEMA_PATH },
        selectedMdtKey: null,
        activeSection: "general",
        selectedTabIndex: null,
        isLauncherOpen: false,
        isRawJsonOpen: false,
        isSharingOpen: false,
        isValidationOpen: false,
        storageError: null,
        mdtDialog: null,
    });

    localStorage.clear();
}

function importProject(raw: unknown) {
    return useConfigStore.getState().importProject(raw);
}

function state() {
    return useConfigStore.getState();
}

beforeEach(resetStore);

describe("importProject", () => {
    it("loads a valid configuration and selects its first MDT", () => {
        const imported = { $schema: "./schemas/mdts.schema.json", Police: minimalMdt() };

        expect(importProject(imported)).toEqual({ success: true });

        expect(state().hasInitialized).toBe(true);
        expect(state().selectedMdtKey).toBe("Police");
        expect(state().activeSection).toBe("general");
        expect(state().selectedTabIndex).toBeNull();
        expect(state().config).toEqual(imported);
        expect(state().lastSavedAt).toEqual(expect.any(Number));
    });

    it("defaults the schema reference when it is missing or not a string", () => {
        importProject({ Police: minimalMdt() });
        expect(state().config.$schema).toBe(DEFAULT_SCHEMA_PATH);

        importProject({ $schema: 42, Police: minimalMdt() });
        expect(state().config.$schema).toBe(DEFAULT_SCHEMA_PATH);
    });

    it("keeps a provided schema reference", () => {
        importProject({ $schema: "./custom.schema.json", Police: minimalMdt() });

        expect(state().config.$schema).toBe("./custom.schema.json");
    });

    it("ignores unsupported top-level values and reports how many were skipped", () => {
        const result = importProject({
            Police: minimalMdt(),
            Bad: 12,
            List: [1, 2],
            Empty: null,
            Text: "nope",
        });

        expect(result).toEqual({ success: true, error: "4 unsupported top-level value(s) were ignored." });
        expect(Object.keys(state().config)).toEqual(["$schema", "Police"]);
    });

    it.each([null, 42, "{}", [], true])("rejects %s as a top-level value", (value) => {
        expect(importProject(value)).toEqual({ success: false, error: INVALID_TOP_LEVEL_MESSAGE });
        expect(state().hasInitialized).toBe(false);
    });

    it("rejects files without MDT configurations", () => {
        expect(importProject({ $schema: "./custom.schema.json" })).toEqual({ success: false, error: NO_MDTS_MESSAGE });
        expect(importProject({ Bad: 1 })).toEqual({ success: false, error: NO_MDTS_MESSAGE });
        expect(state().hasInitialized).toBe(false);
    });

    it("leaves the current project untouched when an import fails", () => {
        importProject({ Police: minimalMdt() });

        importProject({ Bad: 1 });

        expect(state().selectedMdtKey).toBe("Police");
        expect((state().config.Police as MdtConfig).name).toBe("Police");
    });

    it("does not mutate the object that was imported", () => {
        const imported = { Police: minimalMdt() };
        const snapshot = JSON.stringify(imported);

        importProject(imported);

        expect(JSON.stringify(imported)).toBe(snapshot);
    });

    it("imports the canonical mdts.json preset", () => {
        expect(importProject(canonicalConfig)).toEqual({ success: true });

        expect(Object.keys(state().config)).toEqual(["$schema", "Police", "Ambulance", "Fire", "Mechanic"]);
        expect(state().selectedMdtKey).toBe("Police");
        expect(state().config.Police).toEqual(canonicalConfig.Police);
    });

    it("re-lists default permissions for a copied MDT's own job", () => {
        importProject({ Police: minimalMdt() });

        useConfigStore.getState().addMdt("Sheriff", "Police");

        const sheriff = state().config.Sheriff as MdtConfig;
        expect(sheriff).toMatchObject({ copy: "Police", jobs: ["sheriff"] });
        expect(sheriff.defaultPermissions).toEqual({ sheriff: { view: 0 } });
        expect(sheriff.disabledTabs).toEqual([]);
        expect(state().selectedMdtKey).toBe("Sheriff");
    });

    it("falls back to a baseline permission when the source defines none", () => {
        importProject({ Police: { ...minimalMdt(), defaultPermissions: undefined } });

        useConfigStore.getState().addMdt("Sheriff", "Police");

        expect((state().config.Sheriff as MdtConfig).defaultPermissions).toEqual({ sheriff: { view: 0 } });
    });

    it("persists the imported project under the versioned storage key", () => {
        importProject({ Police: minimalMdt() });

        const raw = localStorage.getItem(STORAGE_KEY);
        expect(raw).not.toBeNull();

        const persisted = JSON.parse(raw as string);
        expect(persisted.version).toBe(1);
        expect(persisted.state.hasInitialized).toBe(true);
        expect(persisted.state.selectedMdtKey).toBe("Police");
        expect(persisted.state.config.Police.name).toBe("Police");
    });

    it("keeps values it cannot validate so the validation drawer can report them", () => {
        const malformed = { Police: { name: "Police", tabs: "not-an-array" } } as unknown;

        expect(importProject(malformed)).toEqual({ success: true });
        expect(validateMdtConfig(state().config).length).toBeGreaterThan(0);
    });

    it("round-trips the starter template through export and re-import", () => {
        expect(importProject(starterTemplate)).toEqual({ success: true });

        const exported = cleanConfigForExport(state().config);
        expect(validateMdtConfig(exported)).toEqual([]);

        const serialised = serialiseConfig(exported);
        const parsed = JSON.parse(serialised);

        expect(importProject(parsed)).toEqual({ success: true });
        expect(state().config).toEqual(parsed);
        expect(serialiseConfig(state().config)).toBe(serialised);

        const police = state().config.Police as MdtConfig;
        const justice = state().config.Justice as MdtConfig;

        const warrants = police.tabs?.find((tab) => tab.type === "reports" && tab.id === "warrants");
        expect(warrants).toMatchObject({ shared: true, mdt: "Justice" });
        expect(warrants?.fields).toBeUndefined();

        expect(justice.tabs?.find((tab) => tab.type === "reports" && tab.id === "warrants")?.shared).toBeUndefined();

        const offences = justice.tabs?.find((tab) => tab.type === "catalog");
        expect(offences).toMatchObject({ id: "offences", label: "Offences" });
        expect(offences?.shared).toBeUndefined();

        const sharedOffences = police.tabs?.find((tab) => tab.type === "catalog");
        expect(sharedOffences).toMatchObject({ id: "offences", label: "Offences", shared: true, mdt: "Justice" });
        expect(sharedOffences?.severities).toBeUndefined();

        const sheriff = state().config.Sheriff as MdtConfig;
        expect(sheriff.jobs).toEqual(["sheriff"]);
        expect(sheriff.defaultPermissions?.sheriff).toMatchObject({ view: 0, create: 3 });

        const profiles = police.tabs?.find((tab) => tab.type === "users");
        const entityField = profiles?.fields?.find((field) => field.type === "entity");
        expect(entityField?.entityFields?.length ?? 0).toBeGreaterThan(0);
    });
});
