import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, CaretDownIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/base/badges/badges";
import { Button } from "@/components/base/buttons/button";
import { ButtonUtility } from "@/components/base/buttons/button-utility";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { TextArea } from "@/components/base/textarea/textarea";
import { Toggle } from "@/components/base/toggle/toggle";
import { Alert } from "@/components/common/Alert";
import { COLOR_ITEMS } from "@/components/common/ColorDot";
import { NumberField } from "@/components/common/NumberField";
import { SectionCard } from "@/components/common/SectionCard";
import { FIELD_DEFINITIONS, FIELD_TYPE_ORDER, LOCKED_FIELD_IDS, type FieldGroup } from "@/data/fieldDefinitions";
import { useConfigStore } from "@/store/useConfigStore";
import type { DropdownOption, FieldObject, FieldType, LinkType, StatusColor } from "@/types/mdt.types";
import { getMdtEntries } from "@/types/mdt.types";
import { slugify, uniqueId } from "@/utils/id";
import { resolveMdt } from "@/utils/sharingHelpers";
import { cx } from "@/utils/cx";

const GROUP_ORDER: FieldGroup[] = ["Inputs", "Relations", "Media", "System"];

const FIELD_TYPE_ITEMS = GROUP_ORDER.flatMap((group) =>
    FIELD_TYPE_ORDER.filter((type) => !FIELD_DEFINITIONS[type].hidden && FIELD_DEFINITIONS[type].group === group).map((type) => ({
        id: type,
        label: FIELD_DEFINITIONS[type].label,
        supportingText: FIELD_DEFINITIONS[type].description,
    })),
);

const LINK_TYPE_ITEMS: { id: LinkType; label: string }[] = [
    { id: "reports", label: "Reports" },
    { id: "vehicles", label: "Vehicles" },
    { id: "properties", label: "Properties" },
    { id: "weapons", label: "Weapons" },
];

const MULTI_CAPABLE: FieldType[] = ["tag", "photo", "weapon", "employee", "person", "linked", "vehicle", "target", "charges", "licenses"];

function optionLabel(option: string | DropdownOption): string {
    return typeof option === "string" ? option : option.label;
}

function optionId(option: string | DropdownOption, index: number): string {
    return typeof option === "string" ? `${slugify(option)}_${index}` : option.id;
}

interface FieldCardProps {
    field: FieldObject;
    index: number;
    canMoveUp: boolean;
    canMoveDown: boolean;
    onPatch: (updater: (field: FieldObject) => void) => void;
    onMove: (direction: -1 | 1) => void;
    onDelete: () => void;
    reportTabOptions: { id: string; label: string; supportingText: string }[];
}

const FieldCard = ({ field, index, canMoveUp, canMoveDown, onPatch, onMove, onDelete, reportTabOptions }: FieldCardProps) => {
    const [expanded, setExpanded] = useState(false);
    const definition = FIELD_DEFINITIONS[field.type];
    const lockedId = LOCKED_FIELD_IDS[field.type];

    const setStringOption = (optionIndex: number, value: string) => {
        onPatch((draft) => {
            const list = [...(draft.options ?? [])];
            const current = list[optionIndex];

            list[optionIndex] = typeof current === "string" ? value : { ...current, label: value, id: current.id || slugify(value) };
            draft.options = list;
        });
    };

    const setOptionColor = (optionIndex: number, color: StatusColor | "none") => {
        onPatch((draft) => {
            const list = [...(draft.options ?? [])];
            const current = list[optionIndex];
            const base: DropdownOption =
                typeof current === "string" ? { id: slugify(current), label: current } : { ...current };

            if (color === "none") {
                delete base.color;
            } else {
                base.color = color;
            }

            list[optionIndex] = base;
            draft.options = list;
        });
    };

    const sliderLabels = Object.entries(field.sliderLabels ?? {});

    return (
        <div className="overflow-hidden rounded-xl bg-primary ring-1 ring-secondary">
            <div className="flex items-center gap-2 px-3 py-2.5">
                <button
                    type="button"
                    onClick={() => setExpanded((value) => !value)}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left outline-focus-ring focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                    <CaretDownIcon className={cx("size-4 shrink-0 text-fg-quaternary transition-transform", !expanded && "-rotate-90")} />

                    <span className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-semibold text-primary">{field.label || field.id}</span>
                        <span className="flex items-center gap-1.5 text-xs text-tertiary">
                            <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[11px]">{field.id}</span>
                            {field.multiple && "multiple"}
                        </span>
                    </span>
                </button>

                <Badge size="sm" type="pill-color" color="gray">
                    {definition?.label ?? field.type}
                </Badge>

                <ButtonUtility size="xs" color="tertiary" icon={ArrowUpIcon} tooltip="Move up" isDisabled={!canMoveUp} onPress={() => onMove(-1)} />
                <ButtonUtility size="xs" color="tertiary" icon={ArrowDownIcon} tooltip="Move down" isDisabled={!canMoveDown} onPress={() => onMove(1)} />
                <ButtonUtility size="xs" color="tertiary" icon={TrashIcon} tooltip="Delete field" onPress={onDelete} />
            </div>

            {expanded && (
                <div className="flex flex-col gap-5 border-t border-secondary bg-secondary/40 px-4 py-4">
                    <div className="grid gap-4 md:grid-cols-2">
                        <Input
                            label="Label"
                            value={field.label}
                            onChange={(value) => onPatch((draft) => void (draft.label = value))}
                            hint="Plain text or a locale key."
                        />

                        <Input
                            label="Field ID"
                            value={field.id}
                            onChange={(value) => onPatch((draft) => void (draft.id = value))}
                            isDisabled={Boolean(lockedId)}
                            hint={lockedId ? `Locked to "${lockedId}" by the schema.` : "Referenced by the backend data model."}
                            inputClassName="font-mono text-xs"
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                        {MULTI_CAPABLE.includes(field.type) && (
                            <Toggle
                                label="Allow multiple"
                                size="sm"
                                isSelected={field.multiple === true}
                                onChange={(isSelected) => onPatch((draft) => void (draft.multiple = isSelected))}
                            />
                        )}

                        <Toggle
                            label="Editable"
                            size="sm"
                            isSelected={field.editable !== false}
                            onChange={(isSelected) => onPatch((draft) => void (draft.editable = isSelected))}
                        />

                        <Toggle
                            label="Show in list"
                            size="sm"
                            isSelected={field.showInList === true}
                            onChange={(isSelected) => onPatch((draft) => void (draft.showInList = isSelected))}
                        />

                        <Input
                            aria-label="Field color"
                            placeholder="green or #22c55e"
                            value={field.color ?? ""}
                            onChange={(value) => onPatch((draft) => void (draft.color = value || undefined))}
                            className="w-44"
                            inputClassName="text-xs"
                        />
                    </div>

                    {field.type === "text" && (
                        <div className="grid gap-4 md:grid-cols-[1fr_200px]">
                            <TextArea
                                label="Markdown template"
                                value={field.template ?? ""}
                                onChange={(value) => onPatch((draft) => void (draft.template = value))}
                                rows={6}
                                hint="Pre-filled when a new entry is created."
                            />

                            <div className="flex flex-col gap-4">
                                <Select
                                    label="Display size"
                                    items={[
                                        { id: "short", label: "Short" },
                                        { id: "medium", label: "Medium" },
                                        { id: "long", label: "Long" },
                                    ]}
                                    selectedKey={field.size ?? "medium"}
                                    onSelectionChange={(key) => key && onPatch((draft) => void (draft.size = String(key) as FieldObject["size"]))}
                                >
                                    {(item) => <Select.Item id={item.id} label={item.label} />}
                                </Select>

                                <Toggle
                                    label="Live edit"
                                    hint="Edit markdown inline instead of a modal."
                                    isSelected={field.liveEdit === true}
                                    onChange={(isSelected) => onPatch((draft) => void (draft.liveEdit = isSelected))}
                                />
                            </div>
                        </div>
                    )}

                    {field.type === "dropdown" && (
                        <div className="flex flex-col gap-3">
                            <p className="text-sm font-semibold text-secondary">Options</p>

                            <div className="flex flex-col gap-2">
                                {(field.options ?? []).map((option, optionIndex) => {
                                    const isPlain = typeof option === "string";

                                    return (
                                        <div key={optionId(option, optionIndex)} className="flex items-end gap-2">
                                            <Input
                                                aria-label={`Option ${optionIndex + 1}`}
                                                size="sm"
                                                value={optionLabel(option)}
                                                onChange={(value) => setStringOption(optionIndex, value)}
                                                className="flex-1"
                                            />

                                            <Select
                                                aria-label="Option color"
                                                size="sm"
                                                className="w-32"
                                                items={[{ id: "none", label: "No color" }, ...COLOR_ITEMS]}
                                                selectedKey={isPlain ? "none" : (option.color ?? "none")}
                                                onSelectionChange={(key) => key && setOptionColor(optionIndex, String(key) as StatusColor | "none")}
                                            >
                                                {(item) => <Select.Item id={item.id} label={item.label} />}
                                            </Select>

                                            {!isPlain && (
                                                <Toggle
                                                    aria-label="Default option"
                                                    size="sm"
                                                    isSelected={option.default === true}
                                                    onChange={(isSelected) =>
                                                        onPatch((draft) => {
                                                            const list = [...(draft.options ?? [])];
                                                            const current = list[optionIndex];

                                                            if (typeof current !== "string") {
                                                                list[optionIndex] = { ...current, default: isSelected };
                                                                draft.options = list;
                                                            }
                                                        })
                                                    }
                                                />
                                            )}

                                            <ButtonUtility
                                                size="sm"
                                                color="tertiary"
                                                icon={TrashIcon}
                                                tooltip="Remove option"
                                                onPress={() =>
                                                    onPatch((draft) => {
                                                        draft.options = (draft.options ?? []).filter((_, itemIndex) => itemIndex !== optionIndex);
                                                    })
                                                }
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Button
                                    size="sm"
                                    color="secondary"
                                    iconLeading={PlusIcon}
                                    onPress={() =>
                                        onPatch((draft) => {
                                            draft.options = [...(draft.options ?? []), `Option ${(draft.options?.length ?? 0) + 1}`];
                                        })
                                    }
                                >
                                    Add option
                                </Button>

                                <Button
                                    size="sm"
                                    color="secondary"
                                    iconLeading={PlusIcon}
                                    onPress={() =>
                                        onPatch((draft) => {
                                            const existing = (draft.options ?? []).map((option, itemIndex) => optionId(option, itemIndex));
                                            draft.options = [
                                                ...(draft.options ?? []),
                                                { id: uniqueId("option", existing), label: `Option ${(draft.options?.length ?? 0) + 1}`, color: "green" },
                                            ];
                                        })
                                    }
                                >
                                    Add colored option
                                </Button>
                            </div>
                        </div>
                    )}

                    {field.type === "linked" && (
                        <div className="grid gap-4 md:grid-cols-2">
                            <Select
                                label="Link type"
                                items={LINK_TYPE_ITEMS}
                                selectedKey={field.linkType ?? "reports"}
                                onSelectionChange={(key) => key && onPatch((draft) => void (draft.linkType = String(key) as LinkType))}
                            >
                                {(item) => <Select.Item id={item.id} label={item.label} />}
                            </Select>

                            {field.linkType === "reports" ? (
                                <Select
                                    label="Report tab"
                                    placeholder="Select a report tab"
                                    items={reportTabOptions}
                                    selectedKey={field.linkId ?? null}
                                    onSelectionChange={(key) => key && onPatch((draft) => void (draft.linkId = String(key)))}
                                    hint="Links records from this reports tab ID."
                                >
                                    {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                                </Select>
                            ) : (
                                <Input
                                    label="Link ID"
                                    value={field.linkId ?? ""}
                                    onChange={(value) => onPatch((draft) => void (draft.linkId = value))}
                                    placeholder="Optional identifier"
                                />
                            )}
                        </div>
                    )}

                    {field.type === "target" && (
                        <div className="flex flex-col gap-4">
                            <div className="flex flex-wrap gap-x-6 gap-y-3">
                                <Toggle
                                    label="Allow person"
                                    size="sm"
                                    isSelected={field.person !== false}
                                    onChange={(isSelected) => onPatch((draft) => void (draft.person = isSelected))}
                                />
                                <Toggle
                                    label="Allow vehicle"
                                    size="sm"
                                    isSelected={field.vehicle !== false}
                                    onChange={(isSelected) => onPatch((draft) => void (draft.vehicle = isSelected))}
                                />
                            </div>

                            <Input
                                label="Subtitle path"
                                value={typeof field.subtitle === "string" ? field.subtitle : ""}
                                onChange={(value) => onPatch((draft) => void (draft.subtitle = value))}
                                placeholder="dob or id+color.label"
                                hint="Dot paths into the entry data. Use `false` to hide."
                                inputClassName="font-mono text-xs"
                            />
                        </div>
                    )}

                    {field.type === "person" && (
                        <Toggle
                            label="Criminal catalog lookup"
                            hint="Lets officers look up charges for this person."
                            isSelected={field.catalog === true}
                            onChange={(isSelected) => onPatch((draft) => void (draft.catalog = isSelected))}
                        />
                    )}

                    {field.type === "slider" && (
                        <div className="flex flex-col gap-4">
                            <div className="grid gap-4 md:grid-cols-3">
                                <NumberField label="Minimum" value={field.min} onChange={(value) => onPatch((draft) => void (draft.min = value))} />
                                <NumberField label="Maximum" value={field.max} onChange={(value) => onPatch((draft) => void (draft.max = value))} />
                                <NumberField label="Step" value={field.step} onChange={(value) => onPatch((draft) => void (draft.step = value))} min={0.01} />
                            </div>

                            <div className="flex flex-col gap-2">
                                <p className="text-sm font-semibold text-secondary">Slider labels</p>

                                {sliderLabels.map(([key, value]) => (
                                    <div key={key} className="flex items-end gap-2">
                                        <Input aria-label="Slider position" size="sm" value={key} onChange={(next) => onPatch((draft) => {
                                            const labels = { ...(draft.sliderLabels ?? {}) };
                                            delete labels[key];
                                            labels[next] = value;
                                            draft.sliderLabels = labels;
                                        })} className="w-28 font-mono" />
                                        <Input aria-label="Slider label" size="sm" value={value} onChange={(next) => onPatch((draft) => {
                                            draft.sliderLabels = { ...(draft.sliderLabels ?? {}), [key]: next };
                                        })} className="flex-1" />
                                        <ButtonUtility size="sm" color="tertiary" icon={TrashIcon} tooltip="Remove label" onPress={() => onPatch((draft) => {
                                            const labels = { ...(draft.sliderLabels ?? {}) };
                                            delete labels[key];
                                            draft.sliderLabels = labels;
                                        })} />
                                    </div>
                                ))}

                                <Button
                                    size="sm"
                                    color="secondary"
                                    iconLeading={PlusIcon}
                                    className="w-max"
                                    onPress={() => onPatch((draft) => {
                                        draft.sliderLabels = { ...(draft.sliderLabels ?? {}), [String((draft.min ?? 0) + (draft.step ?? 1) * (Object.keys(draft.sliderLabels ?? {}).length + 1))]: "Label" };
                                    })}
                                >
                                    Add label
                                </Button>
                            </div>
                        </div>
                    )}

                    {field.type === "date" && (
                        <Input
                            label="Date format"
                            value={field.dateFormat ?? ""}
                            onChange={(value) => onPatch((draft) => void (draft.dateFormat = value))}
                            placeholder="YYYY-MM-DD"
                            inputClassName="font-mono"
                        />
                    )}

                    <p className="text-xs text-tertiary">Field #{index + 1} · type {field.type}</p>
                </div>
            )}
        </div>
    );
};

export const FieldsAccordionList = ({ mdtKey, tabIndex }: { mdtKey: string; tabIndex: number }) => {
    const config = useConfigStore((state) => state.config);
    const addField = useConfigStore((state) => state.addField);
    const updateField = useConfigStore((state) => state.updateField);
    const deleteField = useConfigStore((state) => state.deleteField);
    const moveField = useConfigStore((state) => state.moveField);

    const [newType, setNewType] = useState<FieldType>("text");

    const fields = resolveMdt(config, mdtKey)?.tabs[tabIndex]?.fields ?? [];
    const editable = fields.map((field, index) => ({ field, index })).filter(({ field }) => field.type !== "entity");
    const hiddenCount = fields.length - editable.length;

    const reportTabOptions = Array.from(
        new Map(
            getMdtEntries(config)
                .flatMap(([key, mdt]) =>
                    (mdt.tabs ?? [])
                        .filter((candidate) => candidate.type === "reports" && candidate.id)
                        .map((candidate) => [
                            candidate.id as string,
                            { id: candidate.id as string, label: candidate.label ?? candidate.id ?? "Reports", supportingText: key },
                        ] as const),
                )
                .reverse(),
        ).values(),
    );

    const handleAdd = () => {
        const definition = FIELD_DEFINITIONS[newType];
        const field = definition.create();
        const existing = fields.map((entry) => entry.id);

        field.id = uniqueId(field.label, existing);
        addField(mdtKey, tabIndex, field);
    };

    return (
        <SectionCard
            title="Fields"
            description="Custom fields shown when viewing or editing entries in this tab."
            actions={
                <div className="flex items-end gap-2">
                    <Select aria-label="New field type" size="sm" className="w-44" items={FIELD_TYPE_ITEMS} selectedKey={newType} onSelectionChange={(key) => key && setNewType(String(key) as FieldType)}>
                        {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} />}
                    </Select>

                    <Button size="sm" color="secondary" iconLeading={PlusIcon} onPress={handleAdd}>
                        Add field
                    </Button>
                </div>
            }
            contentClassName="px-4 py-4"
        >
            <div className="flex flex-col gap-3">
                <Alert color="warning" title="Backend integration notice">
                    Base entity data bindings are managed automatically and hidden here. Adding custom fields or properties not listed in
                    the editor is supported by the MDT engine, but requires custom backend code integration.
                </Alert>

                {hiddenCount > 0 && (
                    <p className="text-xs text-tertiary">
                        {hiddenCount} engine-managed <span className="font-mono">entity</span> binding{hiddenCount === 1 ? "" : "s"} hidden
                        from this editor and preserved in the exported JSON.
                    </p>
                )}

                {editable.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border-primary px-4 py-8 text-center text-sm text-tertiary">
                        No custom fields yet. Add a field type above.
                    </div>
                )}

                {editable.map(({ field, index }, position) => (
                    <FieldCard
                        key={`${field.id}-${index}`}
                        field={field}
                        index={index}
                        canMoveUp={position > 0}
                        canMoveDown={position < editable.length - 1}
                        onPatch={(updater) => updateField(mdtKey, tabIndex, index, updater)}
                        onMove={(direction) => moveField(mdtKey, tabIndex, index, index + direction)}
                        onDelete={() => deleteField(mdtKey, tabIndex, index)}
                        reportTabOptions={reportTabOptions}
                    />
                ))}
            </div>
        </SectionCard>
    );
};
