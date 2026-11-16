import { MdtEditorShell } from "@/components/editor/MdtEditorShell";
import { MdtSidebar } from "@/components/layout/MdtSidebar";
import { TopHeader } from "@/components/layout/TopHeader";
import { StartProjectModal } from "@/components/launcher/StartProjectModal";
import { RawJsonModal } from "@/components/modals/RawJsonModal";
import { ValidationDrawer } from "@/components/modals/ValidationDrawer";
import { SharedResourcesModal } from "@/components/sharing/SharedResourcesModal";
import { useValidation } from "@/hooks/use-validation";
import { MdtDialog } from "@/components/layout/MdtDialog";

function App() {
    const { issues, isChecking } = useValidation();

    return (
        <div className="min-h-dvh bg-secondary text-primary">
            <TopHeader issues={issues} isChecking={isChecking} />

            <div className="flex items-start">
                <div className="sticky top-16 h-[calc(100dvh-4rem)] shrink-0">
                    <MdtSidebar />
                </div>

                <main className="min-w-0 flex-1">
                    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
                        <MdtEditorShell />
                    </div>
                </main>
            </div>

            <StartProjectModal />
            <MdtDialog />
            <RawJsonModal />
            <SharedResourcesModal />
            <ValidationDrawer issues={issues} isChecking={isChecking} />
        </div>
    );
}

export default App;
