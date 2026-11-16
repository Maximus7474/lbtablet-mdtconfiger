import { useState } from "react";
import { PaintBrushIcon, UserCircleGearIcon } from "@phosphor-icons/react";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Toggle } from "@/components/base/toggle/toggle";
import { Alert } from "@/components/common/Alert";
import { SectionCard } from "@/components/common/SectionCard";
import { useConfigStore } from "@/store/useConfigStore";
import type { TabObject } from "@/types/mdt.types";
import { expandLegacyDisabledTabs, isTabInherited, toggleInheritedTab } from "@/utils/inheritedTabs";
import { resolveMdt, resolveMdtTabs } from "@/utils/sharingHelpers";

const ICON_PATTERN = /^(\.\/assets\/|https:\/\/).*\.(png|jpg|webp)$/;
const HEX_PATTERN = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;

function expandHex(value: string): string {
    if (/^#[A-Fa-f0-9]{3}$/.test(value)) {
        const [, r, g, b] = value;
        return `#${r}${r}${g}${g}${b}${b}`;
    }

    return HEX_PATTERN.test(value) ? value : "#348de9";
}

const JobsField = ({ mdtKey, jobs }: { mdtKey: string; jobs: string[] | undefined }) => {
    const updateMdtField = useConfigStore((state) => state.updateMdtField);
    const [draft, setDraft] = useState(() => (jobs ?? []).join(", "));

    const commit = () => {
        const parsed = draft
            .split(",")
            .map((job) => job.trim().toLowerCase())
            .filter(Boolean);

        updateMdtField(mdtKey, "jobs", parsed.length > 0 ? [...new Set(parsed)] : undefined);
    };

    return (
        <Input
            label="Jobs"
            value={draft}
            onChange={setDraft}
            onBlur={commit}
            placeholder="police, sheriff"
            hint="Comma separated. If omitted, the MDT key (lowercased) is used as the default job."
        />
    );
};

const HexColorField = ({ mdtKey, value }: { mdtKey: string; value: string | undefined }) => {
    const updateMdtField = useConfigStore((state) => state.updateMdtField);
    const [draft, setDraft] = useState(value ?? "#348de9");
    const isValid = HEX_PATTERN.test(draft);

    const commit = (next: string) => {
        setDraft(next);

        if (HEX_PATTERN.test(next)) {
            updateMdtField(mdtKey, "colorTheme", next);
        }
    };

    return (
        <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-secondary">Color theme</span>

            <div className="flex items-start gap-3">
                <label
                    className="relative size-10 shrink-0 cursor-pointer overflow-hidden rounded-lg ring-1 ring-secondary ring-inset"
                    style={{ backgroundColor: expandHex(draft) }}
                >
                    <input
                        type="color"
                        aria-label="Pick theme color"
                        value={expandHex(draft)}
                        onChange={(event) => commit(event.target.value)}
                        className="absolute -inset-2 size-14 cursor-pointer border-0 p-0 opacity-0"
                    />
                </label>

                <div className="min-w-0 flex-1">
                    <Input
                        aria-label="Color theme"
                        value={draft}
                        onChange={commit}
                        onBlur={() => {
                            if (!isValid) {
                                setDraft(value ?? "#348de9");
                            }
                        }}
                        isInvalid={!isValid}
                        inputClassName="font-mono"
                    />
                </div>
        </div>

        <span className="text-sm text-tertiary">
          {isValid ? "Hex color used for the MDT accent." : "Use a hex value such as #348de9."}</span>
        </div>
    );
};

const TabInheritanceList = ({ mdtKey, tabs, disabled }: { mdtKey: string; tabs: TabObject[]; disabled: string[] }) => {
    const updateMdtField = useConfigStore((state) => state.updateMdtField);

    const effectiveDisabled = expandLegacyDisabledTabs(tabs, disabled);
    const legacyTypeEntries = [...new Set(disabled)].filter(
        (entry) => !tabs.some((tab) => tab.id === entry) && tabs.filter((tab) => tab.type === entry).length > 1,
    );

    const toggle = (tab: TabObject, shouldInherit: boolean) => {
        updateMdtField(mdtKey, "disabledTabs", toggleInheritedTab(tabs, disabled, tab, shouldInherit));
    };

    return (
        <div className="flex flex-col gap-3">
            {legacyTypeEntries.length > 0 && (
                <Alert color="gray" title="Legacy type-wide entries detected">
                    <span className="font-mono">{legacyTypeEntries.join(", ")}</span> currently hides every tab of that type.
                    Toggling a tab below converts it into individual tab entries.
                </Alert>
            )}

            <div className="flex flex-col gap-2">
                {tabs.map((tab) => {
                    const value = tab.id || tab.type;
                    const label = tab.label || tab.id || tab.type;

                    return (
                        <Checkbox
                            key={`${tab.type}-${value}`}
                            label={label}
                            hint={`${tab.type}${tab.id ? ` · ${tab.id}` : ""}`}
                            isSelected={isTabInherited(tab, effectiveDisabled)}
                            onChange={(isSelected) => toggle(tab, isSelected)}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export const GeneralSettingsForm = ({ mdtKey }: { mdtKey: string }) => {
    const config = useConfigStore((state) => state.config);
    const updateMdtField = useConfigStore((state) => state.updateMdtField);
    const updateMdtOptions = useConfigStore((state) => state.updateMdtOptions);

    const mdt = resolveMdt(config, mdtKey);

    if (!mdt) {
        return null;
    }

    const inheritedTabs = mdt.inheritedFrom ? resolveMdtTabs(config, mdt.inheritedFrom) : [];
    const callsign = {
        enabled: mdt.config.callsign?.enabled ?? true,
        format: mdt.config.callsign?.format ?? "[11-11]",
        requireTemplate: mdt.config.callsign?.requireTemplate ?? false,
        allowChange: mdt.config.callsign?.allowChange ?? true,
        autoGenerate: mdt.config.callsign?.autoGenerate ?? false,
    };

    const iconValid = ICON_PATTERN.test(mdt.config.icon ?? "");
    const appIconValid = ICON_PATTERN.test(mdt.config.appIcon ?? "");

    return (
        <div className="flex flex-col gap-5">
            {mdt.inheritedFrom && (
                <Alert color="purple" title={`This MDT inherits from ${mdt.inheritedFrom}`} icon={UserCircleGearIcon}>
                    Every value below is an optional override. Empty fields fall back to the source MDT at runtime.
                </Alert>
            )}

            <SectionCard title="Identity" description="Shown in the app launcher and the MDT header.">
                <div className="grid gap-5 md:grid-cols-2">
                    <Input
                        label="Display name"
                        value={mdt.config.name ?? ""}
                        onChange={(value) => updateMdtField(mdtKey, "name", value)}
                        placeholder={mdt.inheritedFrom ? `Inherited: ${mdt.name}` : "Los Santos Police Department"}
                        isRequired={!mdt.inheritedFrom}
                    />

                    <Input
                        label="Department"
                        value={mdt.config.department ?? ""}
                        onChange={(value) => updateMdtField(mdtKey, "department", value)}
                        placeholder="Department shown under the MDT title"
                    />

                    <Input
                        label="Device name"
                        value={mdt.config.deviceName ?? ""}
                        onChange={(value) => updateMdtField(mdtKey, "deviceName", value)}
                        placeholder="Mobile Database Terminal"
                        className="md:col-span-2"
                    />
                </div>
            </SectionCard>

            <SectionCard title="Branding" description="App launcher icon, in-app MDT icon and the accent color.">
                <div className="grid gap-5 md:grid-cols-2">
                    <Input
                        label="App icon path"
                        value={mdt.config.appIcon ?? ""}
                        onChange={(value) => updateMdtField(mdtKey, "appIcon", value)}
                        placeholder="./assets/img/icons/apps/Police.png"
                        isInvalid={Boolean(mdt.config.appIcon) && !appIconValid}
                        hint={appIconValid || !mdt.config.appIcon ? "Must start with ./assets/ or https:// and end in .png, .jpg or .webp." : "Invalid path. Use ./assets/ or https:// with a png, jpg or webp file."}
                        inputClassName="font-mono text-xs"
                    />

                    <Input
                        label="MDT icon path"
                        value={mdt.config.icon ?? ""}
                        onChange={(value) => updateMdtField(mdtKey, "icon", value)}
                        placeholder="./assets/img/icons/mdt/police.webp"
                        isInvalid={Boolean(mdt.config.icon) && !iconValid}
                        hint={iconValid || !mdt.config.icon ? "Displayed inside the MDT header." : "Invalid path. Use ./assets/ or https:// with a png, jpg or webp file."}
                        inputClassName="font-mono text-xs"
                    />

                    <HexColorField key={mdtKey} mdtKey={mdtKey} value={mdt.config.colorTheme} />

                    <div className="flex items-center gap-3 rounded-lg bg-secondary px-4 py-3 ring-1 ring-secondary ring-inset">
                        <PaintBrushIcon className="mt-0.5 size-5 shrink-0 text-fg-brand-primary" />
                        <p className="text-sm text-tertiary">
                            The accent is used across the MDT UI. Preview swatch updates as you type a valid hex value.
                        </p>
                    </div>
                </div>
            </SectionCard>

            <SectionCard title="Jobs & access" description="Job names that can open this MDT on the server.">
                <div className="grid gap-5 md:grid-cols-2">
                    <JobsField key={mdtKey} mdtKey={mdtKey} jobs={mdt.config.jobs} />

                    <div className="flex flex-col gap-2 rounded-lg bg-secondary px-4 py-3 ring-1 ring-secondary ring-inset">
                        <p className="text-xs font-semibold tracking-wide text-tertiary uppercase">Detected roles</p>
                        <div className="flex flex-wrap gap-1.5">
                            {mdt.jobs.map((job) => (
                                <span key={job} className="rounded-md bg-primary px-2 py-0.5 font-mono text-xs text-secondary ring-1 ring-secondary ring-inset">
                                    {job}
                                </span>
                            ))}
                        </div>
                        <p className="text-xs text-tertiary">Roles come from `jobs`, then default permissions. Add roles in Jobs &amp; permissions.</p>
                    </div>
                </div>
            </SectionCard>

            {mdt.inheritedFrom && (
                <SectionCard
                    title="Inherited tabs"
                    description={`Tabs inherited from ${mdt.inheritedFrom}. All are included by default; uncheck the ones this department should not see.`}
                >
                    <TabInheritanceList
                        mdtKey={mdtKey}
                        tabs={inheritedTabs}
                        disabled={mdt.config.disabledTabs ?? []}
                    />
                </SectionCard>
            )}

            <SectionCard title="Callsign" description="Duty callsign generation and formatting.">
                <div className="flex flex-col gap-5">
                    <Toggle
                        label="Enable callsigns"
                        hint="Officers get a callsign when they go on duty."
                        isSelected={callsign.enabled}
                        onChange={(isSelected) => updateMdtField(mdtKey, "callsign", { ...callsign, enabled: isSelected })}
                    />

                    <div className="grid gap-5 md:grid-cols-2">
                        <Input
                            label="Callsign format"
                            value={callsign.format}
                            onChange={(value) => updateMdtField(mdtKey, "callsign", { ...callsign, format: value })}
                            placeholder="[11-11]"
                            isDisabled={!callsign.enabled}
                            inputClassName="font-mono"
                            hint="Digits in the template are replaced with generated numbers."
                        />

                        <div className="flex flex-col gap-3">
                            <Toggle
                                label="Require template"
                                hint="Block callsigns that do not match the format."
                                isSelected={callsign.requireTemplate}
                                onChange={(isSelected) => updateMdtField(mdtKey, "callsign", { ...callsign, requireTemplate: isSelected })}
                                isDisabled={!callsign.enabled}
                            />
                            <Toggle
                                label="Allow change"
                                hint="Let officers edit their own callsign."
                                isSelected={callsign.allowChange}
                                onChange={(isSelected) => updateMdtField(mdtKey, "callsign", { ...callsign, allowChange: isSelected })}
                                isDisabled={!callsign.enabled}
                            />
                            <Toggle
                                label="Auto generate"
                                hint="Generate a callsign automatically on duty."
                                isSelected={callsign.autoGenerate}
                                onChange={(isSelected) => updateMdtField(mdtKey, "callsign", { ...callsign, autoGenerate: isSelected })}
                                isDisabled={!callsign.enabled}
                            />
                        </div>
                    </div>
                </div>
            </SectionCard>

            <SectionCard title="Options" description="Optional MDT engine flags.">
                <div className="flex flex-col gap-3">
                    <Toggle
                        label="Duty blips"
                        hint="Show on-duty members on the map."
                        isSelected={mdt.config.options?.dutyBlips === true}
                        onChange={(isSelected) => updateMdtOptions(mdtKey, { dutyBlips: isSelected })}
                    />
                    <Toggle
                        label="Stack criminal charges"
                        hint="Merge repeated charges into a single stack."
                        isSelected={mdt.config.options?.stackCriminalCharges === true}
                        onChange={(isSelected) => updateMdtOptions(mdtKey, { stackCriminalCharges: isSelected })}
                    />
                </div>
            </SectionCard>
        </div>
    );
};
