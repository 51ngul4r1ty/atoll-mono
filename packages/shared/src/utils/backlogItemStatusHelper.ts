// consts/enums
import { BacklogItemStatus } from "../types/backlogItemEnums";

/** "At Least Been" Functions */

export const hasBacklogItemAtLeastBeenReleased = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Released;

export const hasBacklogItemAtLeastBeenAccepted = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Accepted || hasBacklogItemAtLeastBeenReleased(backlogItemStatus);

export const hasBacklogItemAtLeastBeenTested = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Tested || hasBacklogItemAtLeastBeenAccepted(backlogItemStatus);

export const hasBacklogItemAtLeastBeenCodeReviewed = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.CodeReviewed || hasBacklogItemAtLeastBeenTested(backlogItemStatus);

export const hasBacklogItemAtLeastBeenFinished = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Done || hasBacklogItemAtLeastBeenCodeReviewed(backlogItemStatus);

export const hasBacklogItemAtLeastBeenStarted = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.InProgress || hasBacklogItemAtLeastBeenFinished(backlogItemStatus);

/** "At Most Been" Functions */

export const hasBacklogItemAtMostBeenNotStarted = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.None || backlogItemStatus === BacklogItemStatus.NotStarted;

export const hasBacklogItemAtMostBeenInProgress = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.InProgress || hasBacklogItemAtMostBeenNotStarted(backlogItemStatus);

export const hasBacklogItemAtMostBeenDone = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Done || hasBacklogItemAtMostBeenInProgress(backlogItemStatus);

export const hasBacklogItemAtMostBeenCodeReviewed = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.CodeReviewed || hasBacklogItemAtMostBeenDone(backlogItemStatus);

export const hasBacklogItemAtMostBeenTested = (backlogItemStatus: BacklogItemStatus) =>
    backlogItemStatus === BacklogItemStatus.Tested || hasBacklogItemAtMostBeenCodeReviewed(backlogItemStatus);
