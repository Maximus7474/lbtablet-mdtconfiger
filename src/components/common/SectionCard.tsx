import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

interface SectionCardProps {
    title?: string;
    description?: ReactNode;
    actions?: ReactNode;
    children: ReactNode;
    className?: string;
    contentClassName?: string;
}

export const SectionCard = ({ title, description, actions, children, className, contentClassName }: SectionCardProps) => {
    return (
        <section className={cx("overflow-hidden rounded-xl bg-primary shadow-xs ring-1 ring-secondary", className)}>
            {(title || description || actions) && (
                <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 border-b border-secondary px-5 py-4">
                    <div className="flex min-w-0 flex-col gap-1">
                        {title && <h2 className="text-md font-semibold text-primary">{title}</h2>}
                        {description && <p className="max-w-2xl text-sm text-tertiary">{description}</p>}
                    </div>

                    {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
                </header>
            )}

            <div className={cx("px-5 py-5", contentClassName)}>{children}</div>
        </section>
    );
};
