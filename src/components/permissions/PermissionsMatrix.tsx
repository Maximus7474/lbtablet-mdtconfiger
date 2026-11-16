import { useState } from "react";
import { PlusIcon, XIcon } from "@phosphor-icons/react";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { PERMISSION_LABELS } from "@/data/tabDefinitions";
import type { PermissionKey, PermissionMap, PermissionValue } from "@/types/mdt.types";
import { cx } from "@/utils/cx";

const MODE_ITEMS = [
    { id: "disabled", label: "Disabled" },
    { id: "all", label: "All grades (0+)" },
    { id: "min", label: "Min grade" },
    { id: "specific", label: "Specific grades" },
];

type PermissionMode = "disabled" | "all" | "min" | "specific";

/** A grade no player can reach, used instead of `false` for disabled actions. */
export const DISABLED_GRADE = 999;

function modeFor(value: PermissionValue | undefined): PermissionMode {
    if (value === undefined || value === false || value === DISABLED_GRADE) {
        return "disabled";
    }

    if (value === true || value === 0) {
        return "all";
    }

    return Array.isArray(value) ? "specific" : "min";
}

function parseGrades(raw: string): number[] {
    const grades = raw
        .split(",")
        .map((part) => Number.parseInt(part.trim(), 10))
        .filter((grade) => Number.isInteger(grade) && grade >= 0);

    return [...new Set(grades)].sort((a, b) => a - b);
}

interface PermissionCellProps {
    value: PermissionValue | undefined;
    onChange: (value: PermissionValue | undefined) => void;
    label: string;
}

const PermissionCell = ({ value, onChange, label }: PermissionCellProps) => {
    const mode = modeFor(value);

    const handleModeChange = (nextMode: PermissionMode) => {
        switch (nextMode) {
            case "disabled":
                onChange(DISABLED_GRADE);
                break;
            case "all":
                onChange(true);
                break;
            case "min":
                onChange(typeof value === "number" && !Array.isArray(value) && value !== DISABLED_GRADE ? value : 0);
                break;
            case "specific":
                onChange(Array.isArray(value) ? value : [0]);
                break;
        }
    };

    return (
        <div className="flex flex-col gap-1.5">
            <Select
                aria-label={`${label} permission`}
                size="sm"
                selectedKey={mode}
                onSelectionChange={(key) => key && handleModeChange(String(key) as PermissionMode)}
                items={MODE_ITEMS}
            >
                {(item) => <Select.Item id={item.id} label={item.label} />}
            </Select>

            {mode === "min" && (
                <Input
                    key={`min-${String(value)}`}
                    aria-label={`${label} minimum grade`}
                    size="sm"
                    type="number"
                    defaultValue={String(typeof value === "number" ? value : 0)}
                    onBlur={(event) => {
                        const parsed = Number.parseInt(event.target.value, 10);
                        onChange(Number.isInteger(parsed) && parsed >= 0 ? parsed : 0);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            (event.target as HTMLInputElement).blur();
                        }
                    }}
                    className="[&_input]:text-xs"
                />
            )}

            {mode === "specific" && (
                <Input
                    key={`specific-${Array.isArray(value) ? value.join(",") : ""}`}
                    aria-label={`${label} specific grades`}
                    size="sm"
                    placeholder="1, 3, 5"
                    defaultValue={Array.isArray(value) ? value.join(", ") : ""}
                    onBlur={(event) => {
                        const grades = parseGrades(event.target.value);
                        onChange(grades.length > 0 ? grades : [0]);
                    }}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            (event.target as HTMLInputElement).blur();
                        }
                    }}
                    className="[&_input]:text-xs"
                />
            )}
        </div>
    );
};

interface PermissionsMatrixProps {
    permissions: Record<string, PermissionMap> | undefined;
    jobs: string[];
    columns: PermissionKey[];
    onChange: (job: string, permission: PermissionKey, value: PermissionValue | undefined) => void;
    onAddJob?: (job: string) => void;
    onRemoveJob?: (job: string) => void;
    emptyMessage?: string;
    className?: string;
}

export const PermissionsMatrix = ({
    permissions,
    jobs,
    columns,
    onChange,
    onAddJob,
    onRemoveJob,
    emptyMessage = "No job roles yet. Add one to start granting access.",
    className,
}: PermissionsMatrixProps) => {
    const [newJob, setNewJob] = useState("");

    const handleAddJob = () => {
        const trimmed = newJob.trim().toLowerCase();

        if (!trimmed || !onAddJob) {
            return;
        }

        onAddJob(trimmed);
        setNewJob("");
    };

    return (
        <div className={cx("flex flex-col gap-4", className)}>
            <div className="overflow-x-auto rounded-lg ring-1 ring-secondary">
                <table className="w-full border-collapse text-left">
                    <thead>
                        <tr className="bg-secondary">
                            <th
                                scope="col"
                                className="sticky left-0 z-10 min-w-36 border-b border-secondary bg-secondary px-4 py-3 text-xs font-semibold tracking-wide text-tertiary uppercase"
                            >
                                Job role
                            </th>
                            {columns.map((permission) => (
                                <th
                                    key={permission}
                                    scope="col"
                                    className="min-w-44 border-b border-l border-secondary px-3 py-3 text-xs font-semibold text-tertiary"
                                >
                                    <Tooltip title={PERMISSION_LABELS[permission].label} description={PERMISSION_LABELS[permission].description}>
                                        <TooltipTrigger className="cursor-help text-left text-xs font-semibold whitespace-nowrap text-tertiary outline-focus-ring focus-visible:outline-2">
                                            {PERMISSION_LABELS[permission].label}
                                        </TooltipTrigger>
                                    </Tooltip>
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-border-secondary bg-primary">
                        {jobs.length === 0 && (
                            <tr>
                                <td colSpan={columns.length + 1} className="px-4 py-8 text-center text-sm text-tertiary">
                                    {emptyMessage}
                                </td>
                            </tr>
                        )}

                        {jobs.map((job) => (
                            <tr key={job} className="align-top">
                                <th
                                    scope="row"
                                    className="sticky left-0 z-10 min-w-36 border-r border-secondary bg-primary px-4 py-3 text-left align-middle"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="truncate font-mono text-xs font-medium text-primary">{job}</span>

                                        {onRemoveJob && (
                                            <ButtonUtility
                                                size="xs"
                                                color="tertiary"
                                                icon={XIcon}
                                                tooltip="Remove job role"
                                                onPress={() => onRemoveJob(job)}
                                            />
                                        )}
                                    </div>
                                </th>

                                {columns.map((permission) => (
                                    <td key={permission} className="border-l border-secondary px-3 py-3">
                                        <PermissionCell
                                            label={`${job} ${PERMISSION_LABELS[permission].label}`}
                                            value={permissions?.[job]?.[permission]}
                                            onChange={(value) => onChange(job, permission, value)}
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {onAddJob && (
                <div className="flex flex-wrap items-end gap-3">
                    <Input
                        label="Add job role"
                        placeholder="e.g. doj, sheriff, ambulance"
                        value={newJob}
                        onChange={setNewJob}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                                handleAddJob();
                            }
                        }}
                        className="max-w-xs"
                        hint="Job names must match the ones used by your server."
                    />

                    <Button color="secondary" iconLeading={PlusIcon} onPress={handleAddJob} isDisabled={!newJob.trim()}>
                        Add role
                    </Button>
                </div>
            )}
        </div>
    );
};
