import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, FilePlusIcon, SparkleIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { Alert } from "@/components/common/Alert";
import { useConfigStore } from "@/store/useConfigStore";
import { cx } from "@/utils/cx";
import { parseJsonText } from "@/utils/importJson";

const cardClass =
    "group flex h-full flex-col items-start gap-3 rounded-xl bg-primary p-5 text-left ring-1 ring-secondary transition duration-100 ease-linear hover:ring-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

const iconClass = "flex size-11 items-center justify-center rounded-xl bg-secondary text-fg-brand-primary ring-1 ring-secondary ring-inset";

const footerActionClass = "mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-brand-secondary";

export const StartProjectModal = () => {
    const hasInitialized = useConfigStore((state) => state.hasInitialized);
    const isLauncherOpen = useConfigStore((state) => state.isLauncherOpen);
    const setLauncherOpen = useConfigStore((state) => state.setLauncherOpen);
    const initEmptyProject = useConfigStore((state) => state.initEmptyProject);
    const initFromTemplate = useConfigStore((state) => state.initFromTemplate);
    const importProject = useConfigStore((state) => state.importProject);

    const [error, setError] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const open = !hasInitialized || isLauncherOpen;

    useEffect(() => {
        if (open) {
            setError(null);
        }
    }, [open]);

    const handleFile = async (file: File | undefined) => {
        if (!file) {
            return;
        }

        try {
            const parsed = parseJsonText(await file.text());

            if (!parsed.success) {
                setError(parsed.error);
                return;
            }

            const result = importProject(parsed.value);

            if (!result.success) {
                setError(result.error ?? "That file could not be imported.");
            }
        } catch {
            setError("That file could not be read.");
        }
    };

    return (
        <ModalOverlay
            isOpen={open}
            onOpenChange={(next) => {
                if (hasInitialized) {
                    setLauncherOpen(next);
                }
            }}
            isDismissable={hasInitialized}
            className="p-4 sm:p-8"
        >
            <Modal className="max-w-4xl">
                <Dialog aria-label="Start a project" className="flex flex-col gap-6 px-5 py-6 sm:px-8 sm:py-8">
                    <div className="flex flex-col gap-1.5">
                        <h2 className="text-display-xs font-semibold text-primary">Start a project</h2>
                        <p className="max-w-2xl text-md text-tertiary">
                            Build a validated <span className="font-mono text-sm">mdts.json</span> visually. Everything stays in your
                            browser until you export it.
                        </p>
                    </div>

                    {hasInitialized && (
                        <Alert color="warning" title="This replaces the configuration saved in this browser">
                            Export your current <span className="font-mono text-xs">mdts.json</span> first if you want to keep it.
                        </Alert>
                    )}

                    {error && (
                        <Alert color="error" title="Import failed">
                            {error}
                        </Alert>
                    )}

                    <div className="grid gap-4 md:grid-cols-3">
                        <button type="button" className={cardClass} onClick={initEmptyProject}>
                            <span className={iconClass}>
                                <FilePlusIcon weight="duotone" className="size-6" />
                            </span>
                            <span className="text-md font-semibold text-primary">Empty project</span>
                            <span className="text-sm text-tertiary">
                                Start from a clean schema reference and add your departments manually.
                            </span>
                            <span className={footerActionClass}>
                                Start empty
                                <ArrowRightIcon className="size-4" />
                            </span>
                        </button>

                        <button type="button" className={cardClass} onClick={initFromTemplate}>
                            <span className={cx(iconClass, "bg-brand-primary text-brand-secondary ring-brand-200")}>
                                <SparkleIcon weight="duotone" className="size-6" />
                            </span>
                            <span className="text-md font-semibold text-primary">Starter template</span>
                            <span className="text-sm text-tertiary">
                                Police, Justice (owner of Warrants and the Offences catalog), Sheriff, Ambulance, Fire and Mechanic, with sharing wired up.
                            </span>
                            <span className={footerActionClass}>
                                Load template
                                <ArrowRightIcon className="size-4" />
                            </span>
                        </button>

                        <label
                            className={cx(cardClass, "cursor-pointer", isDragging && "ring-2 ring-brand")}
                            onDragOver={(event) => {
                                event.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(event) => {
                                event.preventDefault();
                                setIsDragging(false);
                                void handleFile(event.dataTransfer.files?.[0]);
                            }}
                        >
                            <span className={iconClass}>
                                <UploadSimpleIcon weight="duotone" className="size-6" />
                            </span>
                            <span className="text-md font-semibold text-primary">Import mdts.json</span>
                            <span className="text-sm text-tertiary">
                                Drop an existing file here or browse. Unknown top-level values are ignored.
                            </span>
                            <span className={footerActionClass}>
                                Choose file
                                <ArrowRightIcon className="size-4" />
                            </span>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="application/json,.json"
                                className="sr-only"
                                onChange={(event) => void handleFile(event.target.files?.[0])}
                            />
                        </label>
                    </div>

                    <p className="text-xs text-tertiary">
                        Tip: use <span className="font-medium text-secondary">Shared tabs</span> for cross-department records such as
                        warrants and offence catalogs, and <span className="font-medium text-secondary">copy</span> inheritance for
                        near-identical departments.
                    </p>
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
};
