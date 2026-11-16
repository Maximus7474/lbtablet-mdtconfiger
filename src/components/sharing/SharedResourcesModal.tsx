import { useMemo } from "react";
import { ArrowUpRightIcon, LinkSimpleIcon, ShareNetworkIcon } from "@phosphor-icons/react";
import { Badge, type BadgeColor } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ModalShell } from "@/components/common/ModalShell";
import { getIoniconPreview } from "@/data/ioniconPresets";
import { useConfigStore } from "@/store/useConfigStore";
import { getSharedResources, type AccessTone } from "@/utils/sharingHelpers";

const TONE_COLORS: Record<AccessTone, BadgeColor<"pill-color">> = {
    full: "success",
    view: "blue",
    custom: "orange",
    none: "gray",
};

export const SharedResourcesModal = () => {
    const config = useConfigStore((state) => state.config);
    const isOpen = useConfigStore((state) => state.isSharingOpen);
    const setSharingOpen = useConfigStore((state) => state.setSharingOpen);
    const focusIssue = useConfigStore((state) => state.focusIssue);

    const resources = useMemo(() => getSharedResources(config), [config]);
    const totalConsumers = resources.reduce((total, resource) => total + resource.consumers.length, 0);

    const jumpToConsumer = (mdtKey: string, tab: { id?: string; type: string }) => {
        const mdt = config[mdtKey];
        const tabs = typeof mdt === "string" || !mdt ? [] : (mdt.tabs ?? []);
        const index = tabs.findIndex((candidate) => candidate === tab || (candidate.id && candidate.id === tab.id && candidate.type === tab.type));

        focusIssue({ mdtKey, section: "tabs", tabIndex: index >= 0 ? index : undefined });
        setSharingOpen(false);
    };

    return (
        <ModalShell
            open={isOpen}
            onOpenChange={setSharingOpen}
            title="Cross-MDT sharing map"
            description={
                resources.length === 0
                    ? "No tab is shared between departments yet."
                    : `${resources.length} shared resource${resources.length === 1 ? "" : "s"} consumed by ${totalConsumers} department${totalConsumers === 1 ? "" : "s"}.`
            }
            size="xl"
            footer={
                <Button color="secondary" onPress={() => setSharingOpen(false)}>
                    Close
                </Button>
            }
        >
            {resources.length === 0 ? (
                <div className="flex flex-col items-start gap-3 rounded-xl bg-secondary px-5 py-10 ring-1 ring-secondary ring-inset">
                    <span className="flex size-11 items-center justify-center rounded-full bg-primary text-fg-brand-primary ring-1 ring-secondary">
                        <ShareNetworkIcon className="size-5" />
                    </span>
                    <div>
                        <p className="text-sm font-semibold text-primary">Nothing shared yet</p>
                        <p className="mt-1 max-w-lg text-sm text-tertiary">
                            Open a reports or catalog tab and enable <span className="font-medium text-secondary">Shared tab from another
                            MDT</span>. The owning department keeps full control; consumers get their own permission matrix.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    {resources.map((resource) => {
                        const ResourceIcon = getIoniconPreview(resource.icon);

                        return (
                            <div key={resource.key} className="overflow-hidden rounded-xl bg-primary ring-1 ring-secondary">
                                <div className="flex flex-wrap items-center gap-3 border-b border-secondary bg-secondary/60 px-4 py-3">
                                    <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-fg-brand-primary ring-1 ring-secondary ring-inset">
                                        <ResourceIcon className="size-4" />
                                    </span>

                                    <div className="flex min-w-0 flex-col">
                                        <span className="truncate text-sm font-semibold text-primary">{resource.label}</span>
                                        <span className="font-mono text-xs text-tertiary">
                                            {resource.type} · id: {resource.id}
                                        </span>
                                    </div>

                                    <div className="ml-auto flex flex-wrap items-center gap-2">
                                        <Badge size="sm" type="pill-color" color="purple">
                                            Owner: {resource.ownerMdt}
                                        </Badge>
                                        <Badge size="sm" type="pill-color" color="gray">
                                            Full control
                                        </Badge>
                                    </div>
                                </div>

                                <div className="divide-y divide-border-secondary">
                                    {resource.consumers.map((consumer) => (
                                        <div key={`${consumer.mdtKey}-${consumer.tab.id ?? consumer.tab.type}`} className="flex flex-wrap items-center gap-3 px-4 py-3">
                                            <span className="flex min-w-0 flex-1 items-center gap-2">
                                                <LinkSimpleIcon className="size-4 shrink-0 text-fg-quaternary" />
                                                <span className="truncate text-sm font-medium text-secondary">{consumer.mdtName}</span>
                                                <span className="truncate text-xs text-tertiary">
                                                    {consumer.tab.label ?? consumer.tab.id ?? consumer.tab.type}
                                                </span>
                                            </span>

                                            <Badge size="sm" type="pill-color" color={TONE_COLORS[consumer.access.tone]}>
                                                {consumer.access.label}
                                            </Badge>

                                            <Button
                                                size="sm"
                                                color="link-gray"
                                                iconTrailing={ArrowUpRightIcon}
                                                onPress={() => jumpToConsumer(consumer.mdtKey, consumer.tab)}
                                            >
                                                Edit access
                                            </Button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    <p className="text-xs text-tertiary">
                        Access summaries use the first job role on each consuming tab. Each department&rsquo;s matrix is applied at runtime.
                    </p>
                </div>
            )}
        </ModalShell>
    );
};
