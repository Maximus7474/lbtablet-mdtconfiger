import type { ReactNode } from "react";
import { CloseButton } from "@/components/base/buttons/close-button";
import { Dialog, Modal, ModalOverlay } from "@/components/application/modals/modal";
import { cx } from "@/utils/cx";

const widths = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
    "2xl": "max-w-7xl",
};

interface ModalShellProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: ReactNode;
    description?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    size?: keyof typeof widths;
    isDismissable?: boolean;
    bodyClassName?: string;
}

export const ModalShell = ({
    open,
    onOpenChange,
    title,
    description,
    children,
    footer,
    size = "md",
    isDismissable = true,
    bodyClassName,
}: ModalShellProps) => {
    return (
        <ModalOverlay isOpen={open} onOpenChange={onOpenChange} isDismissable={isDismissable} className="p-4 sm:p-6">
            <Modal className={cx("w-full", widths[size])}>
                <Dialog aria-label={typeof title === "string" ? title : "Dialog"} className="flex max-h-[inherit] flex-col">
                    {(title || description) && (
                        <header className="relative flex shrink-0 items-start justify-between gap-6 border-b border-secondary px-5 py-4 sm:px-6">
                            <div className="flex min-w-0 flex-col gap-1">
                                {title && <h2 className="text-lg font-semibold text-primary">{title}</h2>}
                                {description && <p className="text-sm text-tertiary">{description}</p>}
                            </div>

                            <CloseButton size="sm" className="-mr-2 -mt-1" onPress={() => onOpenChange(false)} />
                        </header>
                    )}

                    <div className={cx("flex-1 overflow-y-auto px-5 py-5 sm:px-6", bodyClassName)}>{children}</div>

                    {footer && <footer className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-secondary px-5 py-4 sm:px-6">{footer}</footer>}
                </Dialog>
            </Modal>
        </ModalOverlay>
    );
};
