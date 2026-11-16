import { useMemo } from "react";
import { CheckIcon, CopyIcon, DownloadSimpleIcon } from "@phosphor-icons/react";
import { Button } from "@/components/base/buttons/button";
import { ModalShell } from "@/components/common/ModalShell";
import { useClipboard } from "@/hooks/use-clipboard";
import { useConfigStore } from "@/store/useConfigStore";
import { downloadConfig, serialiseConfig } from "@/utils/cleanExport";

export const RawJsonModal = () => {
    const config = useConfigStore((state) => state.config);
    const isOpen = useConfigStore((state) => state.isRawJsonOpen);
    const setRawJsonOpen = useConfigStore((state) => state.setRawJsonOpen);
    const { copied, copy } = useClipboard();

    const json = useMemo(() => serialiseConfig(config), [config]);

    return (
        <ModalShell
            open={isOpen}
            onOpenChange={setRawJsonOpen}
            title="Raw mdts.json"
            description="Exactly what Export writes to disk, with empty optional keys removed."
            size="xl"
            footer={
                <>
                    <Button color="secondary" iconLeading={copied ? CheckIcon : CopyIcon} onPress={() => void copy(json, "json")}>
                        {copied ? "Copied" : "Copy JSON"}
                    </Button>
                    <Button color="primary" iconLeading={DownloadSimpleIcon} onPress={() => downloadConfig(config)}>
                        Export mdts.json
                    </Button>
                </>
            }
        >
            <pre className="max-h-[55vh] overflow-auto rounded-xl bg-secondary p-4 font-mono text-xs leading-relaxed whitespace-pre text-secondary ring-1 ring-secondary ring-inset">
                {json}
            </pre>
        </ModalShell>
    );
};
