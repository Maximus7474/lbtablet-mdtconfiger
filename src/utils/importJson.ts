export type ParsedJsonResult = { success: true; value: unknown } | { success: false; error: string };

const MALFORMED_JSON_ERROR = "That file is not valid JSON. Export a fresh mdts.json and try again.";

/** Parses an uploaded mdts.json file before it is normalized by the store. */
export function parseJsonText(text: string): ParsedJsonResult {
    try {
        return { success: true, value: JSON.parse(text) };
    } catch {
        return { success: false, error: MALFORMED_JSON_ERROR };
    }
}
