import type { MdtConfig } from "@/types/mdt.types";

/** A minimal schema-valid standard MDT used to build import/export fixtures. */
export function minimalMdt(name = "Police"): MdtConfig {
    return {
        name,
        appIcon: "./assets/img/icons/apps/Police.png",
        icon: "./assets/img/icons/mdt/police.webp",
        colorTheme: "#348de9",
        defaultPermissions: { [name.toLowerCase()]: { view: 0 } },
        tabs: [{ type: "reports", id: "reports", label: "Reports", icon: "IoFolder", name: "report", fields: [] }],
    };
}
