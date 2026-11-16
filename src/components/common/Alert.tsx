import type { Icon as PhosphorIcon, IconProps } from "@phosphor-icons/react";
import { InfoIcon, SealCheckIcon, SealWarningIcon, WarningCircleIcon } from "@phosphor-icons/react";
import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export type AlertColor = "brand" | "purple" | "warning" | "error" | "success" | "gray";

const alertStyles: Record<AlertColor, { root: string; icon: string; title: string; body: string }> = {
    brand: {
        root: "bg-utility-brand-50 ring-utility-brand-200",
        icon: "text-utility-brand-600",
        title: "text-utility-brand-800",
        body: "text-utility-brand-700",
    },
    purple: {
        root: "bg-utility-purple-50 ring-utility-purple-200",
        icon: "text-utility-purple-600",
        title: "text-utility-purple-800",
        body: "text-utility-purple-700",
    },
    warning: {
        root: "bg-utility-yellow-50 ring-utility-yellow-200",
        icon: "text-utility-yellow-600",
        title: "text-utility-yellow-800",
        body: "text-utility-yellow-700",
    },
    error: {
        root: "bg-utility-red-50 ring-utility-red-200",
        icon: "text-utility-red-600",
        title: "text-utility-red-800",
        body: "text-utility-red-700",
    },
    success: {
        root: "bg-utility-green-50 ring-utility-green-200",
        icon: "text-utility-green-600",
        title: "text-utility-green-800",
        body: "text-utility-green-700",
    },
    gray: {
        root: "bg-secondary ring-secondary",
        icon: "text-fg-quaternary",
        title: "text-secondary",
        body: "text-tertiary",
    },
};

const defaultIcons: Record<AlertColor, PhosphorIcon> = {
    brand: InfoIcon,
    purple: InfoIcon,
    warning: WarningCircleIcon,
    error: WarningCircleIcon,
    success: SealCheckIcon,
    gray: SealWarningIcon,
};

interface AlertProps {
    color?: AlertColor;
    title: string;
    children?: ReactNode;
    actions?: ReactNode;
    icon?: PhosphorIcon;
    iconProps?: IconProps;
    className?: string;
}

export const Alert = ({ color = "brand", title, children, actions, icon, iconProps, className }: AlertProps) => {
    const styles = alertStyles[color];
    const Icon = icon ?? defaultIcons[color];

    return (
        <div
            role="note"
            className={cx("flex w-full items-start gap-3 rounded-xl px-4 py-3.5 ring-1 ring-inset", styles.root, className)}
        >
            <Icon weight="fill" className={cx("mt-0.5 size-5 shrink-0", styles.icon)} {...iconProps} />

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className={cx("text-sm font-semibold", styles.title)}>{title}</p>
                {children && <div className={cx("text-sm", styles.body)}>{children}</div>}
            </div>

            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
    );
};
