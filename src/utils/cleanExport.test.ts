import { afterEach, describe, expect, it, vi } from "vitest";
import { starterTemplate } from "@/data/starterTemplate";
import { minimalMdt } from "@/test/fixtures";
import { DEFAULT_SCHEMA_PATH, type MdtConfig, type MdtRootConfig } from "@/types/mdt.types";
import { cleanConfigForExport, downloadConfig, serialiseConfig } from "@/utils/cleanExport";
import { validateMdtConfig } from "@/utils/schemaValidator";

function policeOf(config: MdtRootConfig): MdtConfig {
    return config.Police as MdtConfig;
}

function stubBrowserDownload() {
    const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:mock");
    const revokeObjectURL = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    const anchor = { href: "", download: "", click: vi.fn(), remove: vi.fn() };
    const appendChild = vi.fn();

    vi.stubGlobal("document", {
        createElement: vi.fn(() => anchor),
        body: { appendChild },
    });

    return { createObjectURL, revokeObjectURL, anchor, appendChild };
}

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("cleanConfigForExport", () => {
    it("adds the default schema reference when one is missing", () => {
        const cleaned = cleanConfigForExport({ Police: minimalMdt() });

        expect(cleaned.$schema).toBe(DEFAULT_SCHEMA_PATH);
    });

    it("keeps a custom schema reference", () => {
        const cleaned = cleanConfigForExport({ $schema: "./schemas/mdts.schema.json", Police: minimalMdt() });

        expect(cleaned.$schema).toBe("./schemas/mdts.schema.json");
    });

    it("removes empty optional MDT collections and invalid disabledTabs", () => {
        const cleaned = cleanConfigForExport({
            Police: { ...minimalMdt(), jobs: [], options: {}, disabledTabs: ["phone"] },
        });
        const police = policeOf(cleaned);

        expect(police.jobs).toBeUndefined();
        expect(police.options).toBeUndefined();
        expect(police.disabledTabs).toBeUndefined();
    });

    it("keeps disabledTabs only when the MDT is inherited", () => {
        const cleaned = cleanConfigForExport({
            Police: minimalMdt(),
            Sheriff: { copy: "Police", disabledTabs: ["phone"] },
            Deputy: { copy: "Police", disabledTabs: [] },
        });

        expect((cleaned.Sheriff as MdtConfig).disabledTabs).toEqual(["phone"]);
        expect((cleaned.Deputy as MdtConfig).disabledTabs).toBeUndefined();
    });

    it("drops an empty defaultPermissions map only for inherited MDTs", () => {
        const cleaned = cleanConfigForExport({
            Police: { ...minimalMdt(), defaultPermissions: {} },
            Sheriff: { copy: "Police", defaultPermissions: {} },
        });

        // Required on standard MDTs, so an empty map must survive.
        expect(policeOf(cleaned).defaultPermissions).toEqual({});
        expect((cleaned.Sheriff as MdtConfig).defaultPermissions).toBeUndefined();
    });

    it("prunes empty and non-shareable tab keys", () => {
        const cleaned = cleanConfigForExport({
            Police: {
                ...minimalMdt(),
                tabs: [
                    {
                        type: "reports",
                        id: "reports",
                        label: "Reports",
                        icon: "IoFolder",
                        name: "report",
                        shared: false,
                        mdt: "Justice",
                        permissions: {},
                        fields: [],
                        allow: [],
                    },
                    { type: "bulletin", label: "Bulletin", icon: "IoBookmark", permissions: { police: { view: 0 } } },
                    {
                        type: "iframe",
                        id: "alarm",
                        label: "Alarm",
                        icon: "IoCodeSlash",
                        url: "https://cfx-nui-alarm/ui/index.html",
                        shared: true,
                        mdt: "Justice",
                        allow: [],
                    },
                ],
            },
        });
        const tabs = policeOf(cleaned).tabs ?? [];

        expect(tabs[0].permissions).toBeUndefined();
        expect(tabs[0].fields).toBeUndefined();
        expect(tabs[0].shared).toBeUndefined();
        expect(tabs[0].mdt).toBeUndefined();

        expect(tabs[1].permissions).toEqual({ police: { view: 0 } });

        // Only reports and catalogs can be shared.
        expect(tabs[2].shared).toBeUndefined();
        expect(tabs[2].mdt).toBeUndefined();
        expect(tabs[2].allow).toBeUndefined();
    });

    it("keeps shared metadata for shared reports and catalogs", () => {
        const cleaned = cleanConfigForExport({
            Justice: minimalMdt("Justice"),
            Police: {
                ...minimalMdt(),
                tabs: [
                    {
                        type: "reports",
                        id: "warrants",
                        label: "Warrants",
                        icon: "IoDocumentAttach",
                        shared: true,
                        mdt: "Justice",
                        permissions: { police: { view: 0, create: false, edit: false, delete: false } },
                    },
                    { type: "catalog", label: "Offences", icon: "IoBook", shared: true, mdt: "Justice" },
                ],
            },
        });
        const tabs = policeOf(cleaned).tabs ?? [];

        expect(tabs[0]).toMatchObject({ shared: true, mdt: "Justice", id: "warrants" });
        expect(tabs[1]).toMatchObject({ shared: true, mdt: "Justice" });
    });

    it("leaves the source configuration untouched", () => {
        const config: MdtRootConfig = {
            Police: {
                ...minimalMdt(),
                jobs: [],
                tabs: [{ type: "reports", id: "reports", label: "Reports", icon: "IoFolder", fields: [] }],
            },
        };
        const snapshot = JSON.stringify(config);

        cleanConfigForExport(config);

        expect(JSON.stringify(config)).toBe(snapshot);
    });

    it("produces schema-valid output for a minimal project", () => {
        const cleaned = cleanConfigForExport({ Police: minimalMdt() });

        expect(validateMdtConfig(cleaned)).toEqual([]);
    });

    it("produces a schema-valid export of the starter template", () => {
        const cleaned = cleanConfigForExport(starterTemplate);

        expect(validateMdtConfig(cleaned)).toEqual([]);
        expect(Object.keys(cleaned)).toEqual(expect.arrayContaining(["Police", "Justice", "Sheriff", "Ambulance", "Fire", "Mechanic"]));
    });
});

describe("serialiseConfig", () => {
    it("formats the payload with four-space indentation", () => {
        const config: MdtRootConfig = { Police: minimalMdt() };
        const json = serialiseConfig(config);

        expect(json.split("\n")[0]).toBe("{");
        expect(json).toMatch(/\n {4}"\$schema"/);
        expect(json).toMatch(/\n {8}"name": "Police"/);
        expect(json.endsWith("\n")).toBe(false);
    });

    it("serialises the cleaned configuration only", () => {
        const config: MdtRootConfig = { Police: { ...minimalMdt(), jobs: [] } };
        const json = serialiseConfig(config);

        expect(JSON.parse(json)).toEqual(cleanConfigForExport(config));
        expect(JSON.parse(json).Police.jobs).toBeUndefined();
    });
});

describe("downloadConfig", () => {
    it("downloads the cleaned JSON as mdts.json by default", async () => {
        const { createObjectURL, revokeObjectURL, anchor, appendChild } = stubBrowserDownload();
        const config: MdtRootConfig = { Police: minimalMdt() };

        downloadConfig(config);

        expect(anchor.download).toBe("mdts.json");
        expect(appendChild).toHaveBeenCalledWith(anchor);
        expect(anchor.click).toHaveBeenCalledOnce();
        expect(anchor.remove).toHaveBeenCalledOnce();
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock");

        const blob = createObjectURL.mock.calls[0]?.[0] as Blob;
        expect(blob.type).toBe("application/json");
        expect(await blob.text()).toBe(serialiseConfig(config));
    });

    it("uses a provided file name", () => {
        const { anchor } = stubBrowserDownload();

        downloadConfig({ Police: minimalMdt() }, "police-mdts.json");

        expect(anchor.download).toBe("police-mdts.json");
    });
});
