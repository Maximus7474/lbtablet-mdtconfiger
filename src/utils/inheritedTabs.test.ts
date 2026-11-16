import { describe, expect, it } from "vitest";
import type { TabObject } from "@/types/mdt.types";
import { expandLegacyDisabledTabs, isTabInherited, tabInheritanceKey, toggleInheritedTab } from "@/utils/inheritedTabs";

const tabs: TabObject[] = [
    { type: "home", label: "Home", icon: "IoHome" },
    { type: "reports", id: "reports", label: "Reports", icon: "IoFolder" },
    { type: "reports", id: "cases", label: "Cases", icon: "IoFolder" },
    { type: "reports", id: "warrants", label: "Warrants", icon: "IoFolder" },
    { type: "catalog", id: "offences", label: "Offences", icon: "IoBook" },
    { type: "phone", label: "Phone", icon: "IoCall" },
];

const cases = tabs.find((tab) => tab.id === "cases") as TabObject;
const warrants = tabs.find((tab) => tab.id === "warrants") as TabObject;
const reports = tabs.find((tab) => tab.id === "reports") as TabObject;
const phone = tabs.find((tab) => tab.type === "phone") as TabObject;

describe("tabInheritanceKey", () => {
    it("uses the tab ID when present and the type otherwise", () => {
        expect(tabInheritanceKey(cases)).toBe("cases");
        expect(tabInheritanceKey(phone)).toBe("phone");
    });
});

describe("toggleInheritedTab", () => {
    it("writes only the tab's own ID, never the shared type", () => {
        expect(toggleInheritedTab(tabs, [], cases, false)).toEqual(["cases"]);
        expect(toggleInheritedTab(tabs, [], warrants, false)).toEqual(["warrants"]);
    });

    it("removes only the toggled tab when re-enabling", () => {
        expect(toggleInheritedTab(tabs, ["cases", "warrants"], warrants, true)).toEqual(["cases"]);
    });

    it("migrates a legacy type entry into individual IDs before toggling", () => {
        const withoutReportsId = tabs.filter((tab) => tab.id !== "reports");

        expect(expandLegacyDisabledTabs(withoutReportsId, ["reports"])).toEqual(["cases", "warrants"]);
        expect(toggleInheritedTab(withoutReportsId, ["reports"], warrants, true)).toEqual(["cases"]);
        expect(toggleInheritedTab(withoutReportsId, ["reports"], cases, true)).toEqual(["warrants"]);
    });

    it("does not change siblings when a tab is enabled from a legacy entry", () => {
        const migrated = expandLegacyDisabledTabs(tabs, ["reports"]);

        expect(migrated).toEqual(["reports", "cases", "warrants"]);
        expect(toggleInheritedTab(tabs, ["reports"], cases, true)).toEqual(["reports", "warrants"]);
    });

    it("keeps type entries for tabs that have no ID", () => {
        expect(toggleInheritedTab(tabs, [], phone, false)).toEqual(["phone"]);
        expect(toggleInheritedTab(tabs, ["phone"], phone, true)).toEqual([]);
    });

    it("keeps the type entry for a mixed ID and ID-less type", () => {
        const mixed: TabObject[] = [
            { type: "iframe", id: "alarm", label: "Alarm", icon: "IoCodeSlash", url: "https://example.test/alarm" },
            { type: "iframe", label: "Legacy page", icon: "IoCodeSlash", url: "https://example.test/legacy" },
        ];

        expect(expandLegacyDisabledTabs(mixed, ["iframe"])).toEqual(["alarm", "iframe"]);
        expect(toggleInheritedTab(mixed, ["iframe"], mixed[1], true)).toEqual(["alarm"]);
    });
});

describe("isTabInherited", () => {
    it("only disables the tab addressed by an individual entry", () => {
        expect(isTabInherited(cases, ["cases"])).toBe(false);
        expect(isTabInherited(warrants, ["cases"])).toBe(true);
    });

    it("does not let a raw type entry hide siblings that have IDs", () => {
        expect(isTabInherited(cases, ["reports"])).toBe(true);
        expect(isTabInherited(warrants, ["reports"])).toBe(true);
    });

    it("disables every tab that a migrated legacy entry addresses", () => {
        const migrated = expandLegacyDisabledTabs(tabs, ["reports"]);

        expect(isTabInherited(reports, migrated)).toBe(false);
        expect(isTabInherited(cases, migrated)).toBe(false);
        expect(isTabInherited(warrants, migrated)).toBe(false);
        expect(isTabInherited(phone, migrated)).toBe(true);
    });

    it("applies a type entry to tabs without IDs", () => {
        expect(isTabInherited(phone, ["phone"])).toBe(false);
        expect(isTabInherited(cases, ["phone"])).toBe(true);
    });
});
