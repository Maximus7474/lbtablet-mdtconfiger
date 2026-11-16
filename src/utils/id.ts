export function slugify(value: string): string {
    const slug = value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");

    return slug || "untitled";
}

export function uniqueId(base: string, existing: string[]): string {
    const slug = slugify(base);

    if (!existing.includes(slug)) {
        return slug;
    }

    let suffix = 2;
    while (existing.includes(`${slug}_${suffix}`)) {
        suffix += 1;
    }

    return `${slug}_${suffix}`;
}

export function titleCase(value: string): string {
    return value
        .replace(/[_-]+/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatTime(timestamp: number): string {
    return new Date(timestamp).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}
