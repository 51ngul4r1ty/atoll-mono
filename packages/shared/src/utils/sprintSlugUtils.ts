/**
 * Normalizes a sprint name into a URL-friendly slug (e.g., "Sprint 26" -> "sprint-26").
 */
export const slugifySprintName = (name: string | null | undefined): string => {
    if (!name) {
        return "";
    }
    return name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
};
