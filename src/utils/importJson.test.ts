import { describe, expect, it } from "vitest";
import { minimalMdt } from "@/test/fixtures";
import { parseJsonText } from "@/utils/importJson";

describe("parseJsonText", () => {
    it("parses a configuration file", () => {
        const file = JSON.stringify({ Police: minimalMdt() });

        expect(parseJsonText(file)).toEqual({ success: true, value: { Police: minimalMdt() } });
    });

    it("reports malformed JSON instead of throwing", () => {
        expect(parseJsonText('{ "Police": { "name": "Police", }')).toEqual({
            success: false,
            error: "That file is not valid JSON. Export a fresh mdts.json and try again.",
        });
    });

    it("reports an empty file", () => {
        expect(parseJsonText("")).toEqual({
            success: false,
            error: "That file is not valid JSON. Export a fresh mdts.json and try again.",
        });
    });

    it("returns non-object JSON so the importer can reject it", () => {
        expect(parseJsonText("[]")).toEqual({ success: true, value: [] });
        expect(parseJsonText("42")).toEqual({ success: true, value: 42 });
    });
});
