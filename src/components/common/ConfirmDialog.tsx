import { Button } from "@/components/base/buttons/button";
import { ModalShell } from "@/components/common/ModalShell";

interface ConfirmDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => void;
    destructive?: boolean;
}

export const ConfirmDialog = ({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel = "Confirm",
    onConfirm,
    destructive = false,
}: ConfirmDialogProps) => {
    return (
        <ModalShell
            open={open}
            onOpenChange={onOpenChange}
            title={title}
            description={description}
            size="sm"
            footer={
                <>
                    <Button color="secondary" onPress={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        color={destructive ? "primary-destructive" : "primary"}
                        onPress={() => {
                            onConfirm();
                            onOpenChange(false);
                        }}
                    >
                        {confirmLabel}
                    </Button>
                </>
            }
        >
            <p className="text-sm text-tertiary">This action cannot be undone.</p>
        </ModalShell>
    );
};
