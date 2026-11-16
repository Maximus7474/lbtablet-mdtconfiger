import { useState } from "react";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Select } from "@/components/base/select/select";
import { Alert } from "@/components/common/Alert";
import { ModalShell } from "@/components/common/ModalShell";
import { useConfigStore, type MdtDialogState } from "@/store/useConfigStore";
import { getMdtEntries } from "@/types/mdt.types";
import { slugify } from "@/utils/id";

const COPY_NONE = "__none";

const copyFor = {
    create: "Add department",
    rename: "Rename MDT key",
    duplicate: "Duplicate MDT",
    copy: "Create inherited MDT",
} as const;

const descriptionFor = {
    create: "The key becomes the top-level object key in mdts.json.",
    rename: "Every copy reference and shared tab pointing at this key is updated automatically.",
    duplicate: "Creates an independent copy of the MDT, its tabs and its permissions.",
    copy: "The new MDT inherits settings and tabs from the source, with default permissions re-listed for its own job.",
} as const;

const confirmFor = {
    create: "Add MDT",
    rename: "Rename key",
    duplicate: "Duplicate",
    copy: "Create inherited MDT",
} as const;

const MdtDialogForm = ({ dialog }: { dialog: MdtDialogState }) => {
    const config = useConfigStore((state) => state.config);
    const addMdt = useConfigStore((state) => state.addMdt);
    const duplicateMdt = useConfigStore((state) => state.duplicateMdt);
    const renameMdtKey = useConfigStore((state) => state.renameMdtKey);
    const closeMdtDialog = useConfigStore((state) => state.closeMdtDialog);

    const entries = getMdtEntries(config);
    const [key, setKey] = useState(() => {
        if (dialog.sourceKey && dialog.mode !== "rename") {
            return `${slugify(dialog.sourceKey)}_copy`;
        }

        return dialog.sourceKey ?? "";
    });
    const [copySource, setCopySource] = useState<string>(COPY_NONE);

    const trimmed = key.trim();
    const isReserved = trimmed === "$schema";
    const isTaken = trimmed !== dialog.sourceKey && Boolean(config[trimmed]);
    const keyError = !trimmed
        ? "A key is required."
        : isReserved
          ? "$schema is reserved."
          : isTaken
            ? "Another MDT already uses this key."
            : undefined;

    const handleSubmit = () => {
        if (keyError) {
            return;
        }

        switch (dialog.mode) {
            case "create":
                addMdt(trimmed, copySource === COPY_NONE ? undefined : copySource);
                break;
            case "rename":
                if (dialog.sourceKey) {
                    renameMdtKey(dialog.sourceKey, trimmed);
                }
                break;
            case "duplicate":
                if (dialog.sourceKey) {
                    duplicateMdt(dialog.sourceKey, trimmed);
                }
                break;
            case "copy":
                if (dialog.sourceKey) {
                    addMdt(trimmed, dialog.sourceKey);
                }
                break;
        }

        closeMdtDialog();
    };

    return (
        <ModalShell
            open
            onOpenChange={(open) => !open && closeMdtDialog()}
            title={copyFor[dialog.mode]}
            description={descriptionFor[dialog.mode]}
            size="sm"
            footer={
                <>
                    <Button color="secondary" onPress={closeMdtDialog}>
                        Cancel
                    </Button>
                    <Button color="primary" onPress={handleSubmit} isDisabled={Boolean(keyError)}>
                        {confirmFor[dialog.mode]}
                    </Button>
                </>
            }
        >
            <div className="flex flex-col gap-4">
                {dialog.sourceKey && (
                    <Alert color="gray" title={`Source: ${dialog.sourceKey}`}>
                        {dialog.mode === "rename"
                            ? "Tab IDs, copy references and shared tabs are migrated for you."
                            : "Everything is copied as-is; the two MDTs are independent afterwards."}
                    </Alert>
                )}

                <Input
                    label="MDT key"
                    placeholder="Sheriff"
                    value={key}
                    onChange={setKey}
                    isInvalid={Boolean(keyError)}
                    hint={keyError ?? "Case-sensitive. Used as the top-level key in mdts.json."}
                    autoFocus
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            event.preventDefault();
                            handleSubmit();
                        }
                    }}
                />

                {dialog.mode === "create" && entries.length > 0 && (
                    <Select
                        label="Inherit settings from"
                        hint="Creates a copy MDT. Leave empty for a standard MDT."
                        placeholder="No inheritance"
                        items={[{ id: COPY_NONE, label: "No inheritance" }, ...entries.map(([entryKey, mdt]) => ({ id: entryKey, label: mdt.name ?? entryKey, supportingText: entryKey }))]}
                        selectedKey={copySource}
                        onSelectionChange={(selection) => selection && setCopySource(String(selection))}
                    >
                        {(item) => <Select.Item id={item.id} label={item.label} supportingText={"supportingText" in item ? item.supportingText : undefined} />}
                    </Select>
                )}
            </div>
        </ModalShell>
    );
};

export const MdtDialog = () => {
    const dialog = useConfigStore((state) => state.mdtDialog);

    if (!dialog) {
        return null;
    }

    return <MdtDialogForm key={`${dialog.mode}-${dialog.sourceKey ?? "new"}`} dialog={dialog} />;
};
