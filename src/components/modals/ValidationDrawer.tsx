import { ArrowUpRightIcon, CheckCircleIcon, SealWarningIcon } from "@phosphor-icons/react";
import { SlideoutMenu } from "@/components/application/slideout-menus/slideout-menu";
import { Badge } from "@/components/base/badges/badges";
import { useConfigStore } from "@/store/useConfigStore";
import type { ValidationIssue } from "@/utils/schemaValidator";
import { cx } from "@/utils/cx";

interface ValidationDrawerProps {
    issues: ValidationIssue[];
    isChecking: boolean;
}

export const ValidationDrawer = ({ issues, isChecking }: ValidationDrawerProps) => {
    const isOpen = useConfigStore((state) => state.isValidationOpen);
    const setValidationOpen = useConfigStore((state) => state.setValidationOpen);
    const focusIssue = useConfigStore((state) => state.focusIssue);

    return (
        <SlideoutMenu isOpen={isOpen} onOpenChange={setValidationOpen} className="z-50">
            <SlideoutMenu.Header onClose={() => setValidationOpen(false)}>
                <div className="flex flex-col gap-1 pr-10">
                    <h2 className="text-lg font-semibold text-primary">Schema validation</h2>
                    <p className="text-sm text-tertiary">
                        {isChecking
                            ? "Checking against mdts.schema.json…"
                            : issues.length === 0
                              ? "No problems found."
                              : `${issues.length} issue${issues.length === 1 ? "" : "s"} must be fixed before shipping.`}
                    </p>
                </div>
            </SlideoutMenu.Header>

            <SlideoutMenu.Content>
                {issues.length === 0 ? (
                    <div className="flex flex-col items-start gap-3 rounded-xl bg-utility-green-50 px-4 py-5 ring-1 ring-utility-green-200 ring-inset">
                        <span className="flex size-10 items-center justify-center rounded-full bg-utility-green-100 text-utility-green-700">
                            <CheckCircleIcon weight="fill" className="size-5" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-utility-green-800">
                                {isChecking ? "Running validation" : "Configuration is valid"}
                            </p>
                            <p className="mt-1 text-sm text-utility-green-700">
                                The current project matches the schema. Export when you are ready.
                            </p>
                        </div>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {issues.map((issue, index) => (
                            <li key={`${issue.pointer}-${index}`}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        focusIssue({ mdtKey: issue.mdtKey, section: issue.section, tabIndex: issue.tabIndex })
                                    }
                                    className={cx(
                                        "flex w-full items-start gap-3 rounded-xl bg-primary px-3.5 py-3 text-left ring-1 ring-secondary transition",
                                        "hover:bg-primary_hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                                    )}
                                >
                                    <SealWarningIcon weight="fill" className="mt-0.5 size-5 shrink-0 text-utility-red-500" />

                                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                                        <span className="flex flex-wrap items-center gap-2">
                                            <span className="text-sm font-semibold text-primary">{issue.friendlyPath}</span>
                                            <Badge size="sm" type="pill-color" color="gray">
                                                {issue.section}
                                            </Badge>
                                        </span>
                                        <span className="text-sm text-tertiary">{issue.message}</span>
                                    </span>

                                    <ArrowUpRightIcon className="mt-0.5 size-4 shrink-0 text-fg-quaternary" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </SlideoutMenu.Content>
        </SlideoutMenu>
    );
};
