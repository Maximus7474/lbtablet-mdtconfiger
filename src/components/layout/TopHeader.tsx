import {
    CheckCircleIcon,
    CloudCheckIcon,
    CodeIcon,
    DesktopTowerIcon,
    DownloadSimpleIcon,
    FolderPlusIcon,
    ShareNetworkIcon,
    WarningCircleIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useConfigStore } from "@/store/useConfigStore";
import { downloadConfig } from "@/utils/cleanExport";
import { formatTime } from "@/utils/id";
import type { ValidationIssue } from "@/utils/schemaValidator";
import { cx } from "@/utils/cx";

interface TopHeaderProps {
    issues: ValidationIssue[];
    isChecking: boolean;
}

export const TopHeader = ({ issues, isChecking }: TopHeaderProps) => {
    const config = useConfigStore((state) => state.config);
    const hasInitialized = useConfigStore((state) => state.hasInitialized);
    const lastSavedAt = useConfigStore((state) => state.lastSavedAt);
    const storageError = useConfigStore((state) => state.storageError);
    const dismissStorageError = useConfigStore((state) => state.dismissStorageError);
    const setLauncherOpen = useConfigStore((state) => state.setLauncherOpen);
    const setRawJsonOpen = useConfigStore((state) => state.setRawJsonOpen);
    const setSharingOpen = useConfigStore((state) => state.setSharingOpen);
    const setValidationOpen = useConfigStore((state) => state.setValidationOpen);

    const hasIssues = issues.length > 0;
    const canExport = hasInitialized && Object.keys(config).some((key) => key !== "$schema");

    return (
        <header className="sticky top-0 z-30 border-b border-secondary bg-primary/95 backdrop-blur">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-brand-primary text-brand-secondary ring-1 ring-brand-200 ring-inset">
                        <DesktopTowerIcon weight="duotone" className="size-5" />
                    </span>

                    <div className="flex flex-col leading-tight">
                        <span className="text-sm font-semibold text-primary">MDT Config Studio</span>
                        <span className="text-xs text-tertiary max-sm:hidden">LB Tablet · mdts.json builder</span>
                    </div>
                </div>

                <div className="mx-2 hidden h-6 w-px bg-border-secondary lg:block" />

                <div className="hidden items-center gap-2 lg:flex">
                    <button
                        type="button"
                        onClick={() => setLauncherOpen(true)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-tertiary outline-focus-ring transition hover:bg-primary_hover hover:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                        <FolderPlusIcon className="size-3.5" />
                        New / reset
                    </button>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-utility-green-50 px-2.5 py-1 text-xs font-medium text-utility-green-700 ring-1 ring-utility-green-200 ring-inset">
                        <CloudCheckIcon className="size-3.5" />
                        Saved locally
                        <span className="text-utility-green-600/80">{lastSavedAt ? `· ${formatTime(lastSavedAt)}` : "· not yet"}</span>
                    </span>

                    {storageError && (
                        <Tooltip title="Storage unavailable" description={storageError}>
                            <TooltipTrigger
                                className={cx("rounded-full bg-utility-yellow-50 px-2.5 py-1 text-xs font-medium text-utility-yellow-700")}
                                onPress={dismissStorageError}
                            >
                                Storage full
                            </TooltipTrigger>
                        </Tooltip>
                    )}
                </div>

                <div className="ml-auto flex items-center gap-2">
                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={isChecking ? CloudCheckIcon : hasIssues ? WarningCircleIcon : CheckCircleIcon}
                        onPress={() => setValidationOpen(true)}
                        isDisabled={!hasInitialized}
                        aria-label="Validation status"
                        className={cx(!isChecking && (hasIssues ? "text-utility-red-700" : "text-utility-green-700"))}
                    >
                        <span className="max-md:hidden">
                            {isChecking ? "Checking…" : hasIssues ? `${issues.length} issue${issues.length === 1 ? "" : "s"}` : "Valid"}
                        </span>
                    </Button>

                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={ShareNetworkIcon}
                        onPress={() => setSharingOpen(true)}
                        isDisabled={!hasInitialized}
                        aria-label="Cross-MDT sharing"
                    >
                        <span className="max-lg:hidden">Sharing map</span>
                    </Button>

                    <Button
                        color="secondary"
                        size="sm"
                        iconLeading={CodeIcon}
                        onPress={() => setRawJsonOpen(true)}
                        isDisabled={!canExport}
                        aria-label="View raw JSON"
                    >
                        <span className="max-md:hidden">Raw JSON</span>
                    </Button>

                    <Button
                        color="primary"
                        size="sm"
                        iconLeading={DownloadSimpleIcon}
                        onPress={() => downloadConfig(config)}
                        isDisabled={!canExport}
                    >
                        Export mdts.json
                    </Button>
                </div>
            </div>
        </header>
    );
};
