import { useState } from "react";
import { LinkSimpleIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Toggle } from "@/components/base/toggle/toggle";
import { Alert } from "@/components/common/Alert";
import { ColorSelect } from "@/components/common/ColorDot";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { IoniconPicker } from "@/components/common/IoniconPicker";
import { NumberField } from "@/components/common/NumberField";
import { SectionCard } from "@/components/common/SectionCard";
import { PermissionsMatrix } from "@/components/permissions/PermissionsMatrix";
import { TAB_DEFINITIONS } from "@/data/tabDefinitions";
import { useConfigStore } from "@/store/useConfigStore";
import { BRIDGE_ACTIONS, type TabObject } from "@/types/mdt.types";
import { uniqueId } from "@/utils/id";
import { resolveMdt, resolveMdtTabs } from "@/utils/sharingHelpers";
import { FieldsAccordionList } from "./FieldsAccordionList";

const BRIDGE_ACTION_LABELS: Record<string, string> = {
    getContext: "Read the current entry context",
    search: "Search MDT records",
    navigate: "Navigate to another tab",
    openProfile: "Open a civilian profile",
    openVehicle: "Open a vehicle record",
    getTags: "Read tags",
    notify: "Show notifications",
    toggleInput: "Lock or unlock input",
    request: "Proxy raw MDT actions (explicit only)",
};

const HomeContentEditor = ({ mdtKey, tabIndex, tab }: { mdtKey: string; tabIndex: number; tab: TabObject }) => {
    const config = useConfigStore((state) => state.config);
    const updateTab = useConfigStore((state) => state.updateTab);
    const tabs = resolveMdt(config, mdtKey)?.tabs ?? [];
    const content = tab.content ?? [];

    const toggle = (value: string, isSelected: boolean) => {
        updateTab(mdtKey, tabIndex, (draft) => {
            const next = isSelected ? [...(draft.content ?? []), value] : (draft.content ?? []).filter((entry) => entry !== value);
            draft.content = [...new Set(next)];
        });
    };

    return (
        <SectionCard title="Home layout" description="Pick which tabs appear as tiles on the home screen.">
            <div className="grid gap-3 sm:grid-cols-2">
                {tabs.map((candidate, index) => {
                    if (index === tabIndex || candidate.type === "home") {
                        return null;
                    }

                    const value = candidate.id || candidate.type;
                    const label = candidate.label || candidate.id || TAB_DEFINITIONS[candidate.type].label;

                    return (
                        <Checkbox
                            key={`${candidate.type}-${value}`}
                            label={label}
                            hint={`${TAB_DEFINITIONS[candidate.type].label}${candidate.id ? ` · ${candidate.id}` : ""}`}
                            isSelected={content.includes(value)}
                            onChange={(isSelected) => toggle(value, isSelected)}
                        />
                    );
                })}
            </div>

            {content.length === 0 && <p className="mt-3 text-sm text-tertiary">No tiles selected yet.</p>}
        </SectionCard>
    );
};

const CatalogSettings = ({ mdtKey, tabIndex, tab }: { mdtKey: string; tabIndex: number; tab: TabObject }) => {
    const updateTab = useConfigStore((state) => state.updateTab);
    const [severityName, setSeverityName] = useState("");
    const severities = tab.severities ?? [];

    const addSeverity = () => {
        const label = severityName.trim() || `Severity ${severities.length + 1}`;

        updateTab(mdtKey, tabIndex, (draft) => {
            const existing = (draft.severities ?? []).map((severity) => severity.id);
            draft.severities = [...(draft.severities ?? []), { id: uniqueId(label, existing), color: "gray" }];
        });

        setSeverityName("");
    };

    return (
        <SectionCard title="Catalog settings" description="Fine and jail behaviour plus severity levels for this catalog.">
            <div className="flex flex-col gap-5">
                <div className="grid gap-4 md:grid-cols-2">
                    <Input
                        label="Price column label"
                        value={tab.price ?? ""}
                        onChange={(value) => updateTab(mdtKey, tabIndex, (draft) => void (draft.price = value || undefined))}
                        placeholder="Fine"
                        hint="Header used for the fine/price column."
                    />

                    <Toggle
                        label="Jail time"
                        hint="Show the jail time column in this catalog."
                        isSelected={tab.jail === true}
                        onChange={(isSelected) => updateTab(mdtKey, tabIndex, (draft) => void (draft.jail = isSelected))}
                    />
                </div>

                <div className="flex flex-col gap-3">
                    <p className="text-sm font-semibold text-secondary">Severities</p>

                    {severities.length === 0 && <p className="text-sm text-tertiary">No severities yet.</p>}

                    {severities.map((severity, index) => (
                        <div key={`${severity.id}-${index}`} className="flex items-end gap-2">
                            <Input
                                aria-label={`Severity ${index + 1}`}
                                size="sm"
                                value={severity.id}
                                onChange={(value) =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.severities?.[index]) {
                                            draft.severities[index].id = value;
                                        }
                                    })
                                }
                                className="flex-1"
                            />

                            <ColorSelect
                                className="w-32"
                                value={severity.color}
                                onChange={(color) =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.severities?.[index]) {
                                            draft.severities[index].color = color;
                                        }
                                    })
                                }
                            />

                            <ButtonUtility
                                size="sm"
                                color="tertiary"
                                icon={TrashIcon}
                                tooltip="Remove severity"
                                onPress={() =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        draft.severities = (draft.severities ?? []).filter((_, severityIndex) => severityIndex !== index);
                                    })
                                }
                            />
                        </div>
                    ))}

                    <div className="flex items-end gap-2">
                        <Input aria-label="New severity" size="sm" placeholder="e.g. Felony" value={severityName} onChange={setSeverityName} className="max-w-xs" />
                        <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={addSeverity}>
                            Add severity
                        </Button>
                    </div>
                </div>
            </div>
        </SectionCard>
    );
};

const UnitsSettings = ({ mdtKey, tabIndex, tab }: { mdtKey: string; tabIndex: number; tab: TabObject }) => {
    const updateTab = useConfigStore((state) => state.updateTab);
    const [statusName, setStatusName] = useState("");

    const statuses = Object.entries(tab.statuses ?? {});
    const defaultStatus = tab.default?.status ?? statuses[0]?.[0] ?? "";
    const defaultUnits = tab.default?.units ?? [];

    const addStatus = () => {
        const label = statusName.trim() || `Status ${statuses.length + 1}`;

        updateTab(mdtKey, tabIndex, (draft) => {
            const existing = Object.keys(draft.statuses ?? {});
            const key = uniqueId(label, existing);

            draft.statuses = { ...(draft.statuses ?? {}), [key]: { label, color: "green" } };
            draft.default = { status: draft.default?.status ?? key, units: draft.default?.units ?? [] };
        });

        setStatusName("");
    };

    return (
        <SectionCard title="Unit board" description="Statuses available to units and the default board state.">
            <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-3">
                    <p className="text-sm font-semibold text-secondary">Statuses</p>

                    {statuses.map(([key, status], index) => (
                        <div key={key} className="flex items-end gap-2">
                            <Input
                                aria-label={`Status ${key}`}
                                size="sm"
                                value={status.label}
                                onChange={(value) =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.statuses?.[key]) {
                                            draft.statuses[key].label = value;
                                        }
                                    })
                                }
                                className="flex-1"
                                hint={index === 0 ? "Status key" : undefined}
                                inputClassName="text-sm"
                            />

                            <ColorSelect
                                className="w-32"
                                value={status.color}
                                onChange={(color) =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.statuses?.[key]) {
                                            draft.statuses[key].color = color;
                                        }
                                    })
                                }
                            />

                            <ButtonUtility
                                size="sm"
                                color="tertiary"
                                icon={TrashIcon}
                                tooltip="Remove status"
                                onPress={() =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.statuses) {
                                            delete draft.statuses[key];
                                        }

                                        if (draft.default?.status === key) {
                                            draft.default.status = Object.keys(draft.statuses ?? {})[0] ?? "";
                                        }
                                    })
                                }
                            />
                        </div>
                    ))}

                    <div className="flex items-end gap-2">
                        <Input aria-label="New status" size="sm" placeholder="e.g. On scene" value={statusName} onChange={setStatusName} className="max-w-xs" />
                        <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={addStatus}>
                            Add status
                        </Button>
                    </div>
                </div>

                <Select
                    label="Default status"
                    placeholder="Select a status"
                    items={statuses.map(([key, status]) => ({ id: key, label: status.label, supportingText: key }))}
                    selectedKey={defaultStatus || null}
                    onSelectionChange={(key) =>
                        key &&
                        updateTab(mdtKey, tabIndex, (draft) => {
                            draft.default = { status: String(key), units: draft.default?.units ?? [] };
                        })
                    }
                >
                    {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                </Select>

                <div className="flex flex-col gap-3">
                    <p className="text-sm font-semibold text-secondary">Default units</p>

                    {defaultUnits.length === 0 && <p className="text-sm text-tertiary">No default units.</p>}

                    {defaultUnits.map((unit, index) => (
                        <div key={`${unit.name}-${index}`} className="flex items-end gap-2">
                            <Input
                                aria-label={`Unit ${index + 1} name`}
                                size="sm"
                                value={unit.name}
                                onChange={(value) =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.default?.units[index]) {
                                            draft.default.units[index].name = value;
                                        }
                                    })
                                }
                                className="flex-1"
                            />

                            <Select
                                aria-label={`Unit ${index + 1} status`}
                                size="sm"
                                className="w-40"
                                items={statuses.map(([key, status]) => ({ id: key, label: status.label }))}
                                selectedKey={unit.status}
                                onSelectionChange={(key) =>
                                    key &&
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.default?.units[index]) {
                                            draft.default.units[index].status = String(key);
                                        }
                                    })
                                }
                            >
                                {(item) => <Select.Item id={item.id} label={item.label} />}
                            </Select>

                            <ButtonUtility
                                size="sm"
                                color="tertiary"
                                icon={TrashIcon}
                                tooltip="Remove unit"
                                onPress={() =>
                                    updateTab(mdtKey, tabIndex, (draft) => {
                                        if (draft.default) {
                                            draft.default.units = draft.default.units.filter((_, unitIndex) => unitIndex !== index);
                                        }
                                    })
                                }
                            />
                        </div>
                    ))}

                    <Button
                        size="sm"
                        color="secondary"
                        iconLeading={PlusIcon}
                        className="w-max"
                        onPress={() =>
                            updateTab(mdtKey, tabIndex, (draft) => {
                                const status = draft.default?.status ?? Object.keys(draft.statuses ?? {})[0] ?? "";
                                draft.default = {
                                    status,
                                    units: [...(draft.default?.units ?? []), { name: `Unit ${(draft.default?.units.length ?? 0) + 1}`, status }],
                                };
                            })
                        }
                    >
                        Add default unit
                    </Button>
                </div>
            </div>
        </SectionCard>
    );
};

const PhoneSettings = ({ mdtKey, tabIndex, tab }: { mdtKey: string; tabIndex: number; tab: TabObject }) => {
    const updateTab = useConfigStore((state) => state.updateTab);

    const triangulation = tab.triangulation ?? { requireCall: true, cellTowerTime: 2000, successRate: 60, rangeMultiplier: 1 };
    const unlock = tab.unlock ?? { time: [5, 15] as [number, number], chance: 35, attempts: 3 };
    const wiretap = tab.wiretap ?? { minCallDuration: 10 };

    return (
        <div className="flex flex-col gap-5">
            <SectionCard title="Triangulation" description="Cell tower based location tracking.">
                <div className="flex flex-col gap-5">
                    <Toggle
                        label="Require an active call"
                        hint="Only allow triangulation while the target is on a call."
                        isSelected={triangulation.requireCall}
                        onChange={(isSelected) =>
                            updateTab(mdtKey, tabIndex, (draft) => void (draft.triangulation = { ...triangulation, requireCall: isSelected }))
                        }
                    />

                    <div className="grid gap-4 md:grid-cols-3">
                        <NumberField
                            label="Cell tower interval"
                            value={triangulation.cellTowerTime}
                            onChange={(value) =>
                                updateTab(mdtKey, tabIndex, (draft) => void (draft.triangulation = { ...triangulation, cellTowerTime: value }))
                            }
                            min={0}
                            step={100}
                            hint="Milliseconds between updates."
                        />
                        <NumberField
                            label="Success rate"
                            value={triangulation.successRate}
                            onChange={(value) =>
                                updateTab(mdtKey, tabIndex, (draft) => void (draft.triangulation = { ...triangulation, successRate: value }))
                            }
                            min={0}
                            max={100}
                            hint="Percentage chance."
                        />
                        <NumberField
                            label="Range multiplier"
                            value={triangulation.rangeMultiplier}
                            onChange={(value) =>
                                updateTab(mdtKey, tabIndex, (draft) => void (draft.triangulation = { ...triangulation, rangeMultiplier: value }))
                            }
                            min={0}
                            step={0.1}
                            hint="Applied to detection range."
                        />
                    </div>
                </div>
            </SectionCard>

            <SectionCard title="Unlock" description="Brute-force timing and success chance.">
                <div className="grid gap-4 md:grid-cols-4">
                    <NumberField
                        label="Min seconds"
                        value={unlock.time[0]}
                        min={0}
                        onChange={(value) =>
                            updateTab(mdtKey, tabIndex, (draft) => void (draft.unlock = { ...unlock, time: [value, unlock.time[1]] }))
                        }
                    />
                    <NumberField
                        label="Max seconds"
                        value={unlock.time[1]}
                        min={0}
                        onChange={(value) =>
                            updateTab(mdtKey, tabIndex, (draft) => void (draft.unlock = { ...unlock, time: [unlock.time[0], value] }))
                        }
                    />
                    <NumberField
                        label="Chance"
                        value={unlock.chance}
                        min={0}
                        max={100}
                        onChange={(value) => updateTab(mdtKey, tabIndex, (draft) => void (draft.unlock = { ...unlock, chance: value }))}
                        hint="% per attempt."
                    />
                    <NumberField
                        label="Attempts"
                        value={unlock.attempts}
                        min={1}
                        onChange={(value) => updateTab(mdtKey, tabIndex, (draft) => void (draft.unlock = { ...unlock, attempts: value }))}
                    />
                </div>
            </SectionCard>

            <SectionCard title="Wiretap" description="Minimum call duration before a wiretap records.">
                <NumberField
                    label="Minimum call duration"
                    value={wiretap.minCallDuration}
                    min={0}
                    onChange={(value) => updateTab(mdtKey, tabIndex, (draft) => void (draft.wiretap = { ...wiretap, minCallDuration: value }))}
                    hint="Seconds."
                    className="max-w-xs"
                />
            </SectionCard>
        </div>
    );
};

const IframeSettings = ({ mdtKey, tabIndex, tab }: { mdtKey: string; tabIndex: number; tab: TabObject }) => {
    const updateTab = useConfigStore((state) => state.updateTab);
    const allow = tab.allow ?? [];

    return (
        <SectionCard title="Bridge permissions" description="Actions the embedded page may call on the MDT.">
            <div className="grid gap-3 sm:grid-cols-2">
                {BRIDGE_ACTIONS.map((action) => (
                    <Checkbox
                        key={action}
                        label={action}
                        hint={BRIDGE_ACTION_LABELS[action]}
                        isSelected={allow.includes(action)}
                        onChange={(isSelected) =>
                            updateTab(mdtKey, tabIndex, (draft) => {
                                const current = new Set(draft.allow ?? []);
                                if (isSelected) {
                                    current.add(action);
                                } else {
                                    current.delete(action);
                                }
                                draft.allow = [...current];
                            })
                        }
                    />
                ))}
            </div>

            <Alert color="gray" title="`request` must be granted explicitly" className="mt-4">
                It proxies raw MDT NUI actions. Omit the allow list entirely to permit everything except <span className="font-mono">request</span>.
            </Alert>
        </SectionCard>
    );
};

export const TabDetailEditor = ({ mdtKey, tabIndex }: { mdtKey: string; tabIndex: number }) => {
    const config = useConfigStore((state) => state.config);
    const updateTab = useConfigStore((state) => state.updateTab);
    const deleteTab = useConfigStore((state) => state.deleteTab);
    const updateTabPermission = useConfigStore((state) => state.updateTabPermission);

    const [confirmDelete, setConfirmDelete] = useState(false);

    const mdt = resolveMdt(config, mdtKey);
    const tab = mdt?.tabs[tabIndex];

    if (!mdt || !tab) {
        return null;
    }

    const definition = TAB_DEFINITIONS[tab.type];
    const ownerTabs = tab.shared && tab.mdt ? resolveMdtTabs(config, tab.mdt) : [];
    const sourceTab = ownerTabs.find((candidate) => (tab.id && candidate.id === tab.id) || candidate.type === tab.type);
    const missingCatalogSource =
        tab.shared && tab.type === "catalog" && Boolean(tab.id) && !ownerTabs.some((candidate) => candidate.type === "catalog" && candidate.id === tab.id);
    const patch = (updater: (draft: TabObject) => void) => updateTab(mdtKey, tabIndex, updater);

    return (
        <div className="flex flex-col gap-5">
            {tab.shared && (
                <Alert
                    color="brand"
                    title={`Shared tab from ${tab.mdt}`}
                    icon={LinkSimpleIcon}
                    actions={
                        <Badge size="sm" type="pill-color" color="blue">
                            {tab.type}
                        </Badge>
                    }
                >
                    <p>
                        This tab mirrors <span className="font-semibold">{tab.mdt}</span>&rsquo;s{" "}
                        <span className="font-mono text-xs">{tab.id || sourceTab?.id || tab.type}</span> tab. Fields and catalog data are
                        inherited; use the permissions matrix below to control whether this MDT can only view entries or also create and
                        edit them.
                    </p>
                    {tab.type === "reports" && <p className="mt-1">Field edits must be made on the owning MDT.</p>}
                </Alert>
            )}

            {tab.shared && tab.type === "reports" && !sourceTab && (
                <Alert color="error" title="Source tab not found">
                    {tab.mdt} has no reports tab with ID <span className="font-mono">{tab.id}</span>. Fix the owner or the tab ID.
                </Alert>
            )}

            {missingCatalogSource && (
                <Alert color="error" title="Source catalog not found">
                    {tab.mdt} has no catalog tab with ID <span className="font-mono">{tab.id}</span>. Fix the owner or the tab ID.
                </Alert>
            )}

            <SectionCard
                title={`${tab.label || definition.label} settings`}
                description={definition.description}
                actions={
                    <Button size="sm" color="secondary-destructive" iconLeading={TrashIcon} onPress={() => setConfirmDelete(true)}>
                        Delete tab
                    </Button>
                }
            >
                <div className="grid gap-5 md:grid-cols-2">
                    <Input
                        label="Label"
                        value={tab.label ?? ""}
                        onChange={(value) => patch((draft) => void (draft.label = value))}
                        placeholder={definition.label}
                        hint={tab.shared && tab.type === "catalog" ? "Optional override. Leave empty to inherit." : "Shown in the tab bar."}
                    />

                    <div className="flex flex-col gap-2">
                        <p className="text-sm font-medium text-secondary">Tab type</p>
                        <div className="flex h-10 items-center">
                            <Badge size="md" type="pill-color" color="gray">
                                {definition.label} · {tab.type}
                            </Badge>
                        </div>
                    </div>

                    <div className="md:col-span-2">
                        <IoniconPicker value={tab.icon} onChange={(value) => patch((draft) => void (draft.icon = value))} />
                    </div>

                    {(tab.type === "reports" || tab.type === "iframe" || tab.type === "catalog") && (
                        <Input
                            label="Tab ID"
                            value={tab.id ?? ""}
                            onChange={(value) => patch((draft) => void (draft.id = value || undefined))}
                            isDisabled={Boolean(tab.shared && (tab.type === "reports" || tab.type === "catalog"))}
                            hint={
                                tab.shared && tab.type === "reports"
                                    ? "Inherited from the owning MDT and must match its reports tab ID."
                                    : tab.shared && tab.type === "catalog"
                                      ? "Inherited from the owning MDT and must match its catalog tab ID."
                                      : tab.type === "catalog"
                                        ? "Optional identifier used when sharing this catalog with other MDTs."
                                        : "Used by permissions and by linked fields."
                            }
                            inputClassName="font-mono"
                        />
                    )}

                    {tab.type === "reports" && !tab.shared && (
                        <Input
                            label="Entity name"
                            value={tab.name ?? ""}
                            onChange={(value) => patch((draft) => void (draft.name = value || undefined))}
                            placeholder="report"
                            hint="Singular name used in headings and buttons."
                        />
                    )}

                    {tab.type === "catalog" && !tab.shared && (
                        <Input
                            label="Entity name"
                            value={tab.name ?? ""}
                            onChange={(value) => patch((draft) => void (draft.name = value || undefined))}
                            placeholder="offence"
                            hint="Singular name of a catalog entry."
                        />
                    )}

                    {tab.type === "iframe" && (
                        <Input
                            label="Embedded URL"
                            value={tab.url ?? ""}
                            onChange={(value) => patch((draft) => void (draft.url = value))}
                            placeholder="https://cfx-nui-alarm/ui/index.html"
                            hint="Required. Page to embed in this tab."
                            inputClassName="font-mono text-xs"
                        />
                    )}
                </div>
            </SectionCard>

            {tab.type === "home" && <HomeContentEditor mdtKey={mdtKey} tabIndex={tabIndex} tab={tab} />}
            {tab.type === "catalog" && !tab.shared && <CatalogSettings mdtKey={mdtKey} tabIndex={tabIndex} tab={tab} />}
            {tab.type === "catalog" && tab.shared && (
                <Alert color="gray" title="Catalog inherited from the owner">
                    Severities, fines and jail settings come from <span className="font-semibold">{tab.mdt}</span>. Edit them on the owning
                    MDT.
                </Alert>
            )}
            {tab.type === "units" && <UnitsSettings mdtKey={mdtKey} tabIndex={tabIndex} tab={tab} />}
            {tab.type === "phone" && <PhoneSettings mdtKey={mdtKey} tabIndex={tabIndex} tab={tab} />}
            {tab.type === "iframe" && <IframeSettings mdtKey={mdtKey} tabIndex={tabIndex} tab={tab} />}

            <SectionCard
                title="Tab permissions"
                description={
                    tab.shared
                        ? `Overrides the MDT defaults for this shared tab. Set view only by disabling create, edit and delete.`
                        : "Per-job overrides for this tab. Unset cells fall back to the MDT defaults."
                }
            >
                <PermissionsMatrix
                    jobs={mdt.jobs}
                    columns={definition.permissions}
                    permissions={tab.permissions}
                    onChange={(job, permission, value) => updateTabPermission(mdtKey, tabIndex, job as string, permission, value)}
                />
            </SectionCard>

            {definition.supportsFields && !tab.shared && <FieldsAccordionList mdtKey={mdtKey} tabIndex={tabIndex} />}

            {definition.supportsFields && tab.shared && (
                <Alert color="gray" title="Fields are inherited">
                    Custom fields for this tab live on <span className="font-semibold">{tab.mdt}</span>. Changes there apply to every MDT
                    that shares this tab.
                </Alert>
            )}

            <ConfirmDialog
                open={confirmDelete}
                onOpenChange={setConfirmDelete}
                title={`Delete ${tab.label || definition.label}?`}
                description="This removes the tab from this MDT. Shared data on the owning MDT is untouched."
                confirmLabel="Delete tab"
                destructive
                onConfirm={() => deleteTab(mdtKey, tabIndex)}
            />
        </div>
    );
};
