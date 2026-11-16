import { BrowserIcon, GearSixIcon, PlusIcon, ShieldCheckIcon, UsersThreeIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Tabs } from "@/components/application/tabs/tabs";
import { Alert } from "@/components/common/Alert";
import { SectionCard } from "@/components/common/SectionCard";
import { PermissionsMatrix } from "@/components/permissions/PermissionsMatrix";
import { MDT_PERMISSION_KEYS } from "@/data/tabDefinitions";
import { useConfigStore } from "@/store/useConfigStore";
import type { EditorSection } from "@/types/mdt.types";
import { getJobNames, resolveMdt } from "@/utils/sharingHelpers";
import { GeneralSettingsForm } from "./GeneralSettingsForm";
import { TabsBuilder } from "./TabsBuilder";

const PermissionsSection = ({ mdtKey }: { mdtKey: string }) => {
    const config = useConfigStore((state) => state.config);
    const addJob = useConfigStore((state) => state.addJob);
    const removeJob = useConfigStore((state) => state.removeJob);
    const updateDefaultPermission = useConfigStore((state) => state.updateDefaultPermission);

    const mdt = resolveMdt(config, mdtKey);

    if (!mdt) {
        return null;
    }

    const jobs = getJobNames(config, mdtKey, mdt.config.defaultPermissions);

    return (
        <div className="flex flex-col gap-5">
            <Alert color="brand" title="Grades decide who can do what" icon={ShieldCheckIcon}>
                Each cell is a grade threshold. <span className="font-semibold">All grades</span> means everyone,{" "}
                <span className="font-semibold">Min grade</span> requires that rank or higher, and{" "}
                <span className="font-semibold">Specific grades</span> targets an explicit list. Tab-level permissions override these defaults.
            </Alert>

            <SectionCard
                title="Default permissions"
                description="Applied to every tab unless the tab defines its own permissions."
                actions={
                    <Badge size="sm" type="pill-color" color="gray">
                        {jobs.length} role{jobs.length === 1 ? "" : "s"}
                    </Badge>
                }
            >
                <PermissionsMatrix
                    jobs={jobs}
                    columns={MDT_PERMISSION_KEYS}
                    permissions={mdt.config.defaultPermissions}
                    onChange={(job, permission, value) => updateDefaultPermission(mdtKey, job, permission, value)}
                    onAddJob={(job) => addJob(mdtKey, job)}
                    onRemoveJob={(job) => removeJob(mdtKey, job)}
                />
            </SectionCard>
        </div>
    );
};

const EditorEmptyState = () => {
    const hasInitialized = useConfigStore((state) => state.hasInitialized);
    const openMdtDialog = useConfigStore((state) => state.openMdtDialog);
    const setLauncherOpen = useConfigStore((state) => state.setLauncherOpen);

    return (
        <div className="flex min-h-[60vh] items-center justify-center">
            <div className="flex max-w-md flex-col items-center gap-3 rounded-2xl bg-primary px-8 py-12 text-center shadow-xs ring-1 ring-secondary">
                <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-primary text-brand-secondary ring-1 ring-brand-200 ring-inset">
                    <BrowserIcon weight="duotone" className="size-7" />
                </span>

                <h1 className="text-lg font-semibold text-primary">{hasInitialized ? "No MDT selected" : "No project yet"}</h1>
                <p className="text-sm text-tertiary">
                    {hasInitialized
                        ? "Pick a department in the sidebar, or add a new MDT to start building."
                        : "Start with an empty project, load the starter template, or import an existing mdts.json."}
                </p>

                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {hasInitialized ? (
                        <Button size="sm" color="primary" iconLeading={PlusIcon} onPress={() => openMdtDialog("create")}>
                            Add MDT
                        </Button>
                    ) : (
                        <Button size="sm" color="primary" onPress={() => setLauncherOpen(true)}>
                            Start a project
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export const MdtEditorShell = () => {
    const config = useConfigStore((state) => state.config);
    const selectedMdtKey = useConfigStore((state) => state.selectedMdtKey);
    const activeSection = useConfigStore((state) => state.activeSection);
    const setActiveSection = useConfigStore((state) => state.setActiveSection);

    const mdt = selectedMdtKey ? resolveMdt(config, selectedMdtKey) : null;

    if (!mdt || !selectedMdtKey) {
        return <EditorEmptyState />;
    }

    const sharedTabs = mdt.tabs.filter((tab) => tab.shared).length;

    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                    <span className="mt-1 h-10 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: mdt.colorTheme }} />

                    <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-display-xs font-semibold text-primary">{mdt.name}</h1>
                            <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-xs text-tertiary ring-1 ring-secondary ring-inset">
                                {mdt.key}
                            </span>
                            {mdt.inheritedFrom && (
                                <Badge size="sm" type="pill-color" color="purple">
                                    copies {mdt.inheritedFrom}
                                </Badge>
                            )}
                        </div>

                        <p className="text-sm text-tertiary">{mdt.department || "No department set yet"}</p>

                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <Badge size="sm" type="pill-color" color="gray">
                                {mdt.tabs.length} tabs
                            </Badge>
                            {sharedTabs > 0 && (
                                <Badge size="sm" type="pill-color" color="blue">
                                    {sharedTabs} shared
                                </Badge>
                            )}
                            <Badge size="sm" type="pill-color" color="gray">
                                <span className="inline-flex items-center gap-1">
                                    <UsersThreeIcon className="size-3" />
                                    {mdt.jobs.join(", ")}
                                </span>
                            </Badge>
                        </div>
                    </div>
                </div>
            </div>

            <Tabs
                selectedKey={activeSection}
                onSelectionChange={(key) => key && setActiveSection(String(key) as EditorSection)}
                className="gap-5"
            >
                <Tabs.List aria-label="MDT sections" type="underline" className="border-b border-secondary pb-px">
                    <Tabs.Item id="general" label="General & branding" icon={<GearSixIcon className="size-4" />} />
                    <Tabs.Item id="permissions" label="Jobs & permissions" icon={<ShieldCheckIcon className="size-4" />} />
                    <Tabs.Item id="tabs" label="Tabs" icon={<BrowserIcon className="size-4" />} badge={mdt.tabs.length} />
                </Tabs.List>

                <Tabs.Panel id="general" className="outline-hidden">
                    <GeneralSettingsForm mdtKey={selectedMdtKey} />
                </Tabs.Panel>

                <Tabs.Panel id="permissions" className="outline-hidden">
                    <PermissionsSection mdtKey={selectedMdtKey} />
                </Tabs.Panel>

                <Tabs.Panel id="tabs" className="outline-hidden">
                    <TabsBuilder mdtKey={selectedMdtKey} />
                </Tabs.Panel>
            </Tabs>
        </div>
    );
};
