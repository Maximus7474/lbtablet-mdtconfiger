import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, LinkSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Toggle } from "@/components/base/toggle/toggle";
import { Alert } from "@/components/common/Alert";
import { IoniconPicker } from "@/components/common/IoniconPicker";
import { ModalShell } from "@/components/common/ModalShell";
import { SectionCard } from "@/components/common/SectionCard";
import { TAB_DEFINITIONS, TAB_TYPE_ORDER } from "@/data/tabDefinitions";
import { getIoniconPreview } from "@/data/ioniconPresets";
import { useConfigStore } from "@/store/useConfigStore";
import type { TabObject, TabType } from "@/types/mdt.types";
import { getMdtEntries } from "@/types/mdt.types";
import { slugify } from "@/utils/id";
import { resolveMdt, resolveMdtTabs } from "@/utils/sharingHelpers";
import { cx } from "@/utils/cx";
import { TabDetailEditor } from "./TabDetailEditor";
import { DISABLED_GRADE } from "../permissions/PermissionsMatrix";

const TAB_TYPE_ITEMS = TAB_TYPE_ORDER.map((type) => ({
    id: type,
    label: TAB_DEFINITIONS[type].label,
    supportingText: TAB_DEFINITIONS[type].description,
}));

interface AddTabModalProps {
    mdtKey: string;
    onClose: () => void;
}

const AddTabModal = ({ mdtKey, onClose }: AddTabModalProps) => {
    const config = useConfigStore((state) => state.config);
    const addTab = useConfigStore((state) => state.addTab);
    const mdt = resolveMdt(config, mdtKey);

    const [type, setType] = useState<TabType>("reports");
    const [label, setLabel] = useState("");
    const [icon, setIcon] = useState("IoFolder");
    const [tabId, setTabId] = useState("");
    const [name, setName] = useState("");
    const [isShared, setIsShared] = useState(false);
    const [ownerMdt, setOwnerMdt] = useState("");
    const [sourceTabId, setSourceTabId] = useState("");

    const definition = TAB_DEFINITIONS[type];
    const owners = getMdtEntries(config).filter(([key]) => key !== mdtKey);
    const ownerTabs = ownerMdt ? resolveMdtTabs(config, ownerMdt) : [];
    const shareSources = ownerTabs.filter((tab) => tab.type === type && Boolean(tab.id));
    const canShare = definition.sharedCapable && owners.length > 0;
    const sharing = isShared && canShare;
    const sharingBlocked = isShared && canShare && (!ownerMdt || !sourceTabId);

    const handleCreate = () => {
        if (!mdt) {
            return;
        }

        const base = definition.create();
        const job = mdt.jobs[0] ?? mdtKey.toLowerCase();
        const tab: TabObject = {
            ...base,
            label: label.trim() || definition.label,
            icon: icon.trim() || base.icon,
        };

        if (type === "reports") {
            tab.id = (sharing ? sourceTabId : tabId).trim() || slugify(label || definition.label);
            tab.name = (name.trim() || base.name) || undefined;
        } else if (type === "catalog") {
            tab.id = tabId.trim() || slugify(label || definition.label);
        } else if (tabId.trim()) {
            tab.id = tabId.trim();
        }

        if (type === "catalog" && name.trim()) {
            tab.name = name.trim();
        }

        if (sharing) {
            const source = ownerTabs.find((candidate) => candidate.type === type && candidate.id === sourceTabId);

            tab.shared = true;
            tab.mdt = ownerMdt;
            tab.id = sourceTabId;
            tab.permissions = {
                [job]: { view: 0, create: DISABLED_GRADE, edit: DISABLED_GRADE, delete: DISABLED_GRADE },
            };

            if (type === "reports") {
                tab.label = label.trim() || source?.label || definition.label;
                tab.icon = icon.trim() || source?.icon || tab.icon;
                delete tab.fields;
            }

            if (type === "catalog") {
                delete tab.severities;
                delete tab.name;
                if (!label.trim()) {
                    tab.label = source?.label ?? definition.label;
                }
            }
        }

        addTab(mdtKey, tab);
        onClose();
    };

    return (
        <ModalShell
            open
            onOpenChange={(open) => !open && onClose()}
            title="Add tab"
            description="Choose a tab type, then configure its label, icon and sharing."
            size="md"
            footer={
                <>
                    <Button color="secondary" onPress={onClose}>
                        Cancel
                    </Button>
                    <Button color="primary" onPress={handleCreate} isDisabled={sharingBlocked}>
                        Add tab
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-5">
                <Select
                    label="Tab type"
                    items={TAB_TYPE_ITEMS}
                    selectedKey={type}
                    onSelectionChange={(key) => {
                        if (!key) {
                            return;
                        }

                        const next = String(key) as TabType;
                        setType(next);
                        setSourceTabId("");
                        setIcon(TAB_DEFINITIONS[next].create().icon ?? "IoFolder");

                        if (!TAB_DEFINITIONS[next].sharedCapable) {
                            setIsShared(false);
                        }
                    }}
                    hint={definition.description}
                >
                    {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                </Select>

                {canShare && (
                    <div className="rounded-lg bg-secondary px-4 py-3 ring-1 ring-secondary ring-inset">
                        <Toggle
                            label="Shared tab from another MDT"
                            hint={`Only ${definition.label.toLowerCase()} tabs can be shared. Permissions stay local to this MDT.`}
                            isSelected={isShared}
                            onChange={(isSelected) => setIsShared(isSelected)}
                        />

                        {isShared && (
                            <div className="mt-4 grid gap-4 md:grid-cols-2">
                                <Select
                                    label="Owner MDT"
                                    placeholder="Select the owning MDT"
                                    items={owners.map(([key, entry]) => ({ id: key, label: entry.name ?? key, supportingText: key }))}
                                    selectedKey={ownerMdt || null}
                                    onSelectionChange={(key) => {
                                        setOwnerMdt(String(key ?? ""));
                                        setSourceTabId("");
                                    }}
                                >
                                    {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                                </Select>

                                {(type === "reports" || type === "catalog") && (
                                    <Select
                                        label={type === "reports" ? "Source report tab" : "Source catalog tab"}
                                        placeholder={type === "reports" ? "Select a report tab" : "Select a catalog tab"}
                                        items={shareSources.map((tab) => ({
                                            id: tab.id ?? "",
                                            label: tab.label ?? tab.id ?? tab.type,
                                            supportingText: tab.id,
                                        }))}
                                        selectedKey={sourceTabId || null}
                                        onSelectionChange={(key) => setSourceTabId(String(key ?? ""))}
                                        hint={
                                            type === "reports"
                                                ? "Must match the owner's reports tab ID."
                                                : "Only catalogs with a tab ID can be shared."
                                        }
                                    >
                                        {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                                    </Select>
                                )}
                            </div>
                        )}

                        {isShared && ownerMdt && shareSources.length === 0 && (
                            <Alert color="warning" title={`No shareable ${definition.label.toLowerCase()} tab`} className="mt-4">
                                Give {ownerMdt}&rsquo;s {definition.label.toLowerCase()} tab a tab ID first, then share it from here.
                            </Alert>
                        )}
                    </div>
                )}

                {isShared && !canShare && (
                    <Alert color="warning" title="No other MDT to share from">
                        Add a second MDT first, or clear the shared toggle to create a local tab.
                    </Alert>
                )}

                <div className="grid gap-5 md:grid-cols-2">
                    <Input
                        label="Label"
                        value={label}
                        onChange={setLabel}
                        placeholder={definition.label}
                        hint={`Shown in the MDT navigation. Defaults to "${definition.label}".`}
                    />

                    {(type === "reports" || (!sharing && (type === "catalog" || type === "iframe"))) && (
                        <Input
                            label={sharing ? "Tab ID" : "Tab ID"}
                            value={sharing ? sourceTabId : tabId}
                            onChange={(value) => (sharing ? setSourceTabId(value) : setTabId(value))}
                            placeholder={type === "reports" ? "reports" : type === "catalog" ? "offences" : "alarm"}
                            isDisabled={sharing && type === "reports"}
                            hint={type === "reports" ? "Required. Identifies this record type (reports, cases, warrants)." : "Recommended so permissions can target this tab."}
                            inputClassName="font-mono"
                        />
                    )}

                    {(type === "reports" || type === "catalog") && !sharing && (
                        <Input
                            label="Entity name"
                            value={name}
                            onChange={setName}
                            placeholder={type === "reports" ? "report" : "offence"}
                            hint="Singular name used in buttons and headings."
                        />
                    )}
                </div>

                <IoniconPicker value={icon} onChange={setIcon} hint="Ionicon shown in the tab bar." />
            </div>
        </ModalShell>
    );
};

export const TabsBuilder = ({ mdtKey }: { mdtKey: string }) => {
    const config = useConfigStore((state) => state.config);
    const selectedTabIndex = useConfigStore((state) => state.selectedTabIndex);
    const selectTab = useConfigStore((state) => state.selectTab);
    const reorderTabs = useConfigStore((state) => state.reorderTabs);

    const [addOpen, setAddOpen] = useState(false);
    const mdt = resolveMdt(config, mdtKey);
    const tabs = mdt?.tabs ?? [];

    return (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(280px,34%)_minmax(0,1fr)]">
            <SectionCard
                title="Tabs"
                description={`${tabs.length} tab${tabs.length === 1 ? "" : "s"} in this MDT.`}
                actions={
                    <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={() => setAddOpen(true)}>
                        Add tab
                    </Button>
                }
                contentClassName="p-2.5"
            >
                <div className="flex flex-col gap-1.5">
                    {tabs.length === 0 && (
                        <p className="px-2 py-6 text-center text-sm text-tertiary">No tabs yet. Add the first one to get started.</p>
                    )}

                    {tabs.map((tab, index) => {
                        const TypeIcon = getIoniconPreview(tab.icon);
                        const isSelected = selectedTabIndex === index;
                        const typeLabel = TAB_DEFINITIONS[tab.type]?.label ?? tab.type;

                        return (
                            <div
                                key={`${tab.type}-${tab.id ?? index}`}
                                className={cx(
                                    "rounded-lg ring-1 transition duration-100 ease-linear",
                                    isSelected ? "bg-secondary ring-brand" : "ring-transparent hover:bg-primary_hover",
                                )}
                            >
                                <div className="flex items-center gap-1.5 p-1.5">
                                    <button
                                        type="button"
                                        onClick={() => selectTab(index)}
                                        className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1 py-0.5 text-left outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                                    >
                                        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary ring-1 ring-secondary ring-inset">
                                            <TypeIcon className="size-4 text-fg-secondary" />
                                        </span>

                                        <span className="flex min-w-0 flex-col">
                                            <span className="truncate text-sm font-medium text-primary">{tab.label || tab.id || typeLabel}</span>
                                            <span className="flex items-center gap-1 truncate text-xs text-tertiary">
                                                {typeLabel}
                                                {tab.id ? ` · ${tab.id}` : ""}
                                            </span>
                                            {tab.shared && (
                                                <Badge size="sm" type="pill-color" color="blue" className="mt-1 inline-flex w-max items-center gap-1">
                                                    <LinkSimpleIcon className="size-3" />
                                                    Shared from {tab.mdt}
                                                </Badge>
                                            )}
                                        </span>
                                    </button>

                                    <span className="flex shrink-0 flex-col">
                                        <ButtonUtility
                                            size="xs"
                                            color="tertiary"
                                            icon={ArrowUpIcon}
                                            tooltip="Move up"
                                            isDisabled={index === 0}
                                            onPress={() => reorderTabs(mdtKey, index, index - 1)}
                                        />
                                        <ButtonUtility
                                            size="xs"
                                            color="tertiary"
                                            icon={ArrowDownIcon}
                                            tooltip="Move down"
                                            isDisabled={index === tabs.length - 1}
                                            onPress={() => reorderTabs(mdtKey, index, index + 1)}
                                        />
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </SectionCard>

            <div className="min-w-0">
                {selectedTabIndex !== null && tabs[selectedTabIndex] ? (
                    <TabDetailEditor mdtKey={mdtKey} tabIndex={selectedTabIndex} />
                ) : (
                    <SectionCard title="No tab selected" description="Pick a tab on the left to edit it, or add a new one.">
                        <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border-primary px-5 py-10">
                            <p className="text-sm text-tertiary">
                                Tabs drive the in-game navigation. Reports, catalogs and record types can be shared across departments.
                            </p>
                            <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={() => setAddOpen(true)}>
                                Add the first tab
                            </Button>
                        </div>
                    </SectionCard>
                )}
            </div>

            {addOpen && <AddTabModal mdtKey={mdtKey} onClose={() => setAddOpen(false)} />}
        </div>
    );
};
