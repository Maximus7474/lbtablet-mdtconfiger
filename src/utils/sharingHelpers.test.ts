import { describe, expect, it } from "vitest";
import { minimalMdt } from "@/test/fixtures";
import { getIncomingShareCount, getOwnedShareCount, getSharedResources, resolveMdtTabs } from "@/utils/sharingHelpers";
import type { MdtConfig, MdtRootConfig, TabObject } from "@/types/mdt.types";

const OFFENCES_CATALOG: TabObject = {
    type: "catalog",
    id: "offences",
    label: "Offences",
    name: "offence",
    icon: "IoBook",
    fine: true,
    jail: true,
    severities: [{ id: "Felony", color: "red" }],
};

function sharedCatalog(mdt: string, id = "offences"): MdtConfig["tabs"] {
    return [
        {
            type: "catalog",
            id,
            label: "Offences",
            icon: "IoBook",
            shared: true,
            mdt,
            permissions: { police: { view: 0, create: false, edit: false, delete: false } },
        },
    ];
}

describe("getSharedResources", () => {
    it("lists a catalog owned by one MDT as a shared resource for another", () => {
        const config: MdtRootConfig = {
            Justice: { ...minimalMdt("Justice"), tabs: [OFFENCES_CATALOG] },
            Police: { ...minimalMdt(), tabs: sharedCatalog("Justice") },
        };

        const resources = getSharedResources(config);

        expect(resources).toHaveLength(1);
        expect(resources[0]).toMatchObject({
            type: "catalog",
            id: "offences",
            ownerMdt: "Justice",
            label: "Offences",
        });
        expect(resources[0].consumers).toEqual([
            expect.objectContaining({
                mdtKey: "Police",
                mdtName: "Police",
                access: { label: "View only (grade 0+)", tone: "view" },
            }),
        ]);
        expect(getOwnedShareCount(config, "Justice")).toBe(1);
        expect(getIncomingShareCount(config, "Police")).toBe(1);
    });

    it("keeps catalogs with different IDs from the same owner apart", () => {
        const config: MdtRootConfig = {
            Justice: {
                ...minimalMdt("Justice"),
                tabs: [OFFENCES_CATALOG, { ...OFFENCES_CATALOG, id: "statutes", label: "Statutes" }],
            },
            Police: { ...minimalMdt(), tabs: sharedCatalog("Justice") },
            Sheriff: { ...minimalMdt("Sheriff"), tabs: sharedCatalog("Justice", "statutes") },
        };

        const resources = getSharedResources(config);

        expect(resources.map((resource) => resource.id).sort()).toEqual(["offences", "statutes"]);
        expect(resources.find((resource) => resource.id === "offences")?.consumers.map((consumer) => consumer.mdtKey)).toEqual([
            "Police",
        ]);
        expect(resources.find((resource) => resource.id === "statutes")?.consumers.map((consumer) => consumer.mdtKey)).toEqual([
            "Sheriff",
        ]);
    });

    it("resolves the shared catalog for an MDT that copies the consumer", () => {
        const config: MdtRootConfig = {
            Justice: { ...minimalMdt("Justice"), tabs: [OFFENCES_CATALOG] },
            Police: { ...minimalMdt(), tabs: sharedCatalog("Justice") },
            Sheriff: { copy: "Police", name: "Sheriff", disabledTabs: ["phone"] },
        };

        const sheriffTabs = resolveMdtTabs(config, "Sheriff");

        expect(sheriffTabs.find((tab) => tab.type === "catalog")).toMatchObject({
            id: "offences",
            shared: true,
            mdt: "Justice",
        });
    });
});
