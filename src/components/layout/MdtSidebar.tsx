import { useState } from "react";
import { CopyIcon, FilesIcon, LinkSimpleIcon, PencilSimpleIcon, PlusIcon, ShareNetworkIcon, TrashIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import { ConfirmDialog } from "@/components/common/ConfirmDialog";
import { useConfigStore } from "@/store/useConfigStore";
import { getMdtEntries } from "@/types/mdt.types";
import { getIncomingShareCount, getOwnedShareCount, resolveMdt } from "@/utils/sharingHelpers";
import { cx } from "@/utils/cx";

export const MdtSidebar = () => {
    const config = useConfigStore((state) => state.config);
    const selectedMdtKey = useConfigStore((state) => state.selectedMdtKey);
    const selectMdt = useConfigStore((state) => state.selectMdt);
    const deleteMdt = useConfigStore((state) => state.deleteMdt);
    const openMdtDialog = useConfigStore((state) => state.openMdtDialog);

    const [pendingDelete, setPendingDelete] = useState<string | null>(null);

    const entries = getMdtEntries(config);

    return (
        <aside className="flex h-full w-70 shrink-0 flex-col border-r border-secondary bg-primary max-lg:w-64 max-md:hidden">
            <div className="flex items-center justify-between gap-2 border-b border-secondary px-4 py-3">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold text-primary">MDTs</h2>
                    <Badge size="sm" type="pill-color" color="gray">
                        {entries.length}
                    </Badge>
                </div>

                <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={() => openMdtDialog("create")} aria-label="Add MDT">
                    Add
                </Button>
            </div>

            <div className="flex flex-1 flex-col gap-2 overflow-y-auto px-3 py-3">
                {entries.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border-primary px-4 py-8 text-center">
                        <p className="text-sm font-medium text-secondary">No MDTs yet</p>
                        <p className="mt-1 text-xs text-tertiary">Add your first department to start building.</p>
                        <Button size="sm" color="secondary" iconLeading={PlusIcon} className="mt-3" onPress={() => openMdtDialog("create")}>
                            Add MDT
                        </Button>
                    </div>
                )}

                {entries.map(([key]) => {
                    const mdt = resolveMdt(config, key);

                    if (!mdt) {
                        return null;
                    }

                    const isSelected = selectedMdtKey === key;
                    const ownedShares = getOwnedShareCount(config, key);
                    const incomingShares = getIncomingShareCount(config, key);

                    return (
                        <div
                            key={key}
                            className={cx(
                                "group relative overflow-hidden rounded-xl ring-1 transition duration-100 ease-linear",
                                isSelected ? "bg-primary ring-brand" : "bg-primary ring-secondary hover:bg-primary_hover",
                            )}
                        >
                            <span
                                aria-hidden="true"
                                className="absolute inset-y-2 left-0 w-[3px] rounded-r-full"
                                style={{ backgroundColor: mdt.colorTheme }}
                            />

                            <div className="flex items-start gap-1 py-2.5 pr-1.5 pl-3">
                                <button
                                    type="button"
                                    onClick={() => selectMdt(key)}
                                    className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <span className="w-full truncate text-sm font-semibold text-primary">{mdt.name}</span>

                                    <span className="w-full truncate text-xs text-tertiary">
                                        {mdt.department || `${mdt.tabs.length} tab${mdt.tabs.length === 1 ? "" : "s"}`}
                                    </span>

                                    <span className="mt-1 flex flex-wrap items-center gap-1">
                                        <Badge size="sm" type="pill-color" color="gray">
                                            {mdt.tabs.length} tabs
                                        </Badge>

                                        {mdt.inheritedFrom && (
                                            <Badge size="sm" type="pill-color" color="purple" className="inline-flex items-center gap-1">
                                                <CopyIcon className="size-3" />
                                                Copies {mdt.inheritedFrom}
                                            </Badge>
                                        )}

                                        {ownedShares > 0 && (
                                            <Badge size="sm" type="pill-color" color="blue" className="inline-flex items-center gap-1">
                                                <ShareNetworkIcon className="size-3" />
                                                Shares {ownedShares}
                                            </Badge>
                                        )}

                                        {incomingShares > 0 && (
                                            <Badge size="sm" type="pill-color" color="brand" className="inline-flex items-center gap-1">
                                                <LinkSimpleIcon className="size-3" />
                                                {incomingShares} shared
                                            </Badge>
                                        )}
                                    </span>
                                </button>

                                <Dropdown.Root>
                                    <Dropdown.DotsButton className="rounded-md p-1" />

                                    <Dropdown.Popover>
                                        <Dropdown.Menu
                                            onAction={(action) => {
                                                switch (action) {
                                                    case "duplicate":
                                                        openMdtDialog("duplicate", key);
                                                        break;
                                                    case "copy":
                                                        openMdtDialog("copy", key);
                                                        break;
                                                    case "rename":
                                                        openMdtDialog("rename", key);
                                                        break;
                                                    case "delete":
                                                        setPendingDelete(key);
                                                        break;
                                                }
                                            }}
                                        >
                                            <Dropdown.Item id="duplicate" label="Duplicate MDT" icon={FilesIcon} />
                                            <Dropdown.Item id="copy" label="Create inherited MDT" icon={CopyIcon} />
                                            <Dropdown.Item id="rename" label="Rename key" icon={PencilSimpleIcon} />
                                            <Dropdown.Separator />
                                            <Dropdown.Item id="delete" label="Delete MDT" icon={TrashIcon} className="text-error-primary" />
                                        </Dropdown.Menu>
                                    </Dropdown.Popover>
                                </Dropdown.Root>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="border-t border-secondary px-4 py-3">
                <p className="text-xs leading-relaxed text-tertiary">
                    Everything is stored in this browser. Export <span className="font-mono">mdts.json</span> to ship changes.
                </p>
            </div>

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => !open && setPendingDelete(null)}
                title={`Delete ${pendingDelete ?? "MDT"}?`}
                description="Shared tabs and copy inheritance pointing at this MDT will need to be updated."
                confirmLabel="Delete MDT"
                destructive
                onConfirm={() => pendingDelete && deleteMdt(pendingDelete)}
            />
        </aside>
    );
};
