// externals
import * as React from "react";
import { useEffect, useRef, useState } from "react";

// styles
import styles from "./SprintPermalinkDialog.module.css";

export interface SprintPermalinkDialogProps {
    isOpen: boolean;
    permalinkUrl: string;
    onClose: () => void;
}

type CopyStatus = "idle" | "copied" | "failed";

export const SprintPermalinkDialog: React.FC<SprintPermalinkDialogProps> = ({ isOpen, permalinkUrl, onClose }) => {
    const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
    const inputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        if (!isOpen) {
            setCopyStatus("idle");
            return;
        }
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                onClose();
            }
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    useEffect(() => {
        setCopyStatus("idle");
    }, [permalinkUrl]);

    if (!isOpen) {
        return null;
    }

    const handleCopy = async () => {
        try {
            if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(permalinkUrl);
                setCopyStatus("copied");
                return;
            }
        } catch {
            // Fall through to manual copy hint
        }
        if (inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
        setCopyStatus("failed");
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className={styles.backdrop} data-testid="sprint-permalink-backdrop" onClick={handleBackdropClick}>
            <div
                className={styles.dialog}
                role="dialog"
                aria-modal="true"
                aria-labelledby="sprint-permalink-title"
                data-testid="sprint-permalink-dialog"
            >
                <div className={styles.header}>
                    <h2 id="sprint-permalink-title" className={styles.title}>
                        Sprint Permalink
                    </h2>
                    <button
                        type="button"
                        aria-label="Close"
                        className={styles.closeIconButton}
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>
                <p className={styles.description}>Use this permanent link to open or share this sprint directly:</p>
                <div className={styles.inputRow}>
                    <input
                        ref={inputRef}
                        type="text"
                        readOnly
                        value={permalinkUrl}
                        aria-label="Sprint permalink URL"
                        data-testid="sprint-permalink-input"
                        className={styles.urlInput}
                        onFocus={(e) => e.currentTarget.select()}
                        onClick={(e) => e.currentTarget.select()}
                    />
                    <button
                        type="button"
                        data-testid="sprint-permalink-copy"
                        className={styles.copyButton}
                        onClick={handleCopy}
                    >
                        {copyStatus === "copied" ? "Copied!" : "Copy"}
                    </button>
                </div>
                {copyStatus === "copied" && (
                    <div className={styles.statusSuccess} role="status" data-testid="sprint-permalink-status">
                        Copied to clipboard!
                    </div>
                )}
                {copyStatus === "failed" && (
                    <div className={styles.statusFallback} role="status" data-testid="sprint-permalink-status">
                        Clipboard unavailable — press Ctrl+C / Cmd+C to copy.
                    </div>
                )}
                <div className={styles.footer}>
                    <button
                        type="button"
                        data-testid="sprint-permalink-close"
                        className={styles.closeButton}
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
