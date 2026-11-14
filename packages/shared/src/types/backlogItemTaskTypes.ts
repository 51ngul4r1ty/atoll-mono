// interfaces/types
import type { BaseModelItem } from "../types/dataModelTypes";

// consts/enums
import { BacklogItemStatus } from "./backlogItemEnums";

export interface BacklogItemTask extends BaseModelItem {
    friendlyId: string | null;
    title: string;
    backlogItemId: string;
    hours: number | null;
    status: BacklogItemStatus | null;
    notes: string | null;
    startedAt: Date | null;
    finishedAt: Date | null;
    instanceId?: number | null;
}
