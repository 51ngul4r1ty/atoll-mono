// interfaces/types
import type { ApiBacklogItemStatus } from "../types/apiModelTypes";

// consts/enums
import { BacklogItemStatus } from "../types/backlogItemEnums";

export const mapBacklogItemStatusToApi = (
    status: BacklogItemStatus | null | undefined
): ApiBacklogItemStatus | null | undefined => {
    switch (status) {
        case BacklogItemStatus.NotStarted: {
            return "N";
        }
        case BacklogItemStatus.InProgress: {
            return "P";
        }
        case BacklogItemStatus.Done: {
            return "D";
        }
        case BacklogItemStatus.CodeReviewed: {
            return "C";
        }
        case BacklogItemStatus.Accepted: {
            return "A";
        }
        case BacklogItemStatus.Released: {
            return "R";
        }
        case BacklogItemStatus.Tested: {
            return "T";
        }
        case null: {
            return null;
        }
        case undefined: {
            return undefined;
        }
        default: {
            throw new Error(`Unknown backlog item status "${status}"`);
        }
    }
};

export const mapApiStatusToBacklogItem = (status: string | null): BacklogItemStatus => {
    switch (status) {
        case undefined:
        case null:
        case "N": {
            return BacklogItemStatus.NotStarted;
        }
        case "P": {
            return BacklogItemStatus.InProgress;
        }
        case "D": {
            return BacklogItemStatus.Done;
        }
        case "C": {
            return BacklogItemStatus.CodeReviewed;
        }
        case "T": {
            return BacklogItemStatus.Tested;
        }
        case "A": {
            return BacklogItemStatus.Accepted;
        }
        case "R": {
            return BacklogItemStatus.Released;
        }
        default: {
            throw new Error(`Unknown backlog item status "${status}"`);
        }
    }
};
