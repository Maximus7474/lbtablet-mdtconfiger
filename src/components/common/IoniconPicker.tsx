import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { IONICON_PRESETS, getIoniconPreview } from "@/data/ioniconPresets";
import { cx } from "@/utils/cx";

const items = IONICON_PRESETS.map((preset) => ({
    id: preset.name,
    label: preset.name,
    supportingText: preset.label,
    icon: preset.icon,
}));

interface IoniconPickerProps {
    value: string | undefined;
    onChange: (value: string) => void;
    label?: string;
    hint?: string;
    className?: string;
}

export const IoniconPicker = ({ value, onChange, label = "Icon", hint, className }: IoniconPickerProps) => {
    const PreviewIcon = getIoniconPreview(value);

    return (
        <div className={cx("flex flex-col gap-3", className)}>
            <div className="flex items-end gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-secondary ring-1 ring-secondary ring-inset">
                    <PreviewIcon className="size-5 text-fg-brand-primary" />
                </div>

                <Select
                    label={label}
                    className="flex-1"
                    size="md"
                    placeholder="Select an Ionicon"
                    selectedKey={value ?? null}
                    onSelectionChange={(key) => key && onChange(String(key))}
                    items={items}
                    hint={hint}
                >
                    {(item) => <Select.Item id={item.id} label={item.label} supportingText={item.supportingText} icon={item.icon} />}
                </Select>
            </div>

            <Input
                label="Custom Ionicon name"
                placeholder="IoFolder"
                value={value ?? ""}
                onChange={onChange}
                hint="Exact Ionicon export name used by the MDT runtime. Overrides the preset above."
            />
        </div>
    );
};
