import { Select } from "@/components/base/select/select";
import type { StatusColor } from "@/types/mdt.types";
import { STATUS_COLORS } from "@/types/mdt.types";
import { cx } from "@/utils/cx";

export const COLOR_DOT_CLASSES: Record<StatusColor, string> = {
    green: "bg-utility-green-500",
    red: "bg-utility-red-500",
    orange: "bg-utility-orange-500",
    blue: "bg-utility-blue-500",
    yellow: "bg-utility-yellow-400",
    gray: "bg-utility-neutral-400",
    purple: "bg-utility-purple-500",
    white: "bg-white ring-1 ring-secondary",
};

export const COLOR_LABELS: Record<StatusColor, string> = {
    green: "Green",
    red: "Red",
    orange: "Orange",
    blue: "Blue",
    yellow: "Yellow",
    gray: "Gray",
    purple: "Purple",
    white: "White",
};

export const COLOR_ITEMS = STATUS_COLORS.map((color) => ({ id: color, label: COLOR_LABELS[color] }));

interface ColorDotProps {
    color: StatusColor;
    className?: string;
    size?: "sm" | "md";
}

export const ColorDot = ({ color, size = "sm", className }: ColorDotProps) => (
    <span aria-hidden="true" className={cx("inline-block shrink-0 rounded-full", size === "sm" ? "size-2.5" : "size-3", COLOR_DOT_CLASSES[color], className)} />
);

interface ColorPickerProps {
    value: StatusColor;
    onChange: (color: StatusColor) => void;
    label?: string;
    className?: string;
}

export const ColorSelect = ({ value, onChange, label, className }: ColorPickerProps) => (
    <Select
        aria-label={label ?? "Color"}
        size="sm"
        className={className}
        selectedKey={value}
        onSelectionChange={(key) => key && onChange(key as StatusColor)}
        items={COLOR_ITEMS}
    >
        {(item) => <Select.Item id={item.id} label={item.label} />}
    </Select>
);
