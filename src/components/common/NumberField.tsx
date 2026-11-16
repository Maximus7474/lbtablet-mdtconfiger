import { Input } from "@/components/base/input/input";

interface NumberFieldProps {
    label: string;
    value: number | undefined;
    onChange: (value: number) => void;
    min?: number;
    max?: number;
    step?: number;
    hint?: string;
    className?: string;
    placeholder?: string;
}

/**
 * Uncontrolled numeric field that commits a parsed value on blur or Enter.
 * The key resets the input when the store value changes elsewhere.
 */
export const NumberField = ({ label, value, onChange, min, max, step, hint, className, placeholder }: NumberFieldProps) => {
    const commit = (raw: string) => {
        const parsed = Number(raw);

        if (!Number.isFinite(parsed)) {
            return;
        }

        const clamped = Math.min(max ?? Number.MAX_SAFE_INTEGER, Math.max(min ?? Number.MIN_SAFE_INTEGER, parsed));
        const stepped = step ? Math.round(clamped / step) * step : clamped;

        onChange(Number(stepped.toFixed(4)));
    };

    return (
        <Input
            key={`${label}-${value ?? ""}`}
            label={label}
            hint={hint}
            className={className}
            type="number"
            placeholder={placeholder}
            defaultValue={value === undefined ? "" : String(value)}
            onBlur={(event) => commit(event.target.value)}
            onKeyDown={(event) => {
                if (event.key === "Enter") {
                    (event.target as HTMLInputElement).blur();
                }
            }}
        />
    );
};
