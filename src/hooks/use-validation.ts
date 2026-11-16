import { useEffect, useState } from "react";
import { useConfigStore } from "@/store/useConfigStore";
import { validateMdtConfig, type ValidationIssue } from "@/utils/schemaValidator";

const VALIDATION_DEBOUNCE_MS = 300;

export interface ValidationState {
    issues: ValidationIssue[];
    isChecking: boolean;
}

export function useValidation(): ValidationState {
    const config = useConfigStore((state) => state.config);
    const [issues, setIssues] = useState<ValidationIssue[]>([]);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        setIsChecking(true);

        const timer = window.setTimeout(() => {
            setIssues(validateMdtConfig(config));
            setIsChecking(false);
        }, VALIDATION_DEBOUNCE_MS);

        return () => window.clearTimeout(timer);
    }, [config]);

    return { issues, isChecking };
}
