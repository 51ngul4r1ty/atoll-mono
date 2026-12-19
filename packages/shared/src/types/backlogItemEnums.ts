export enum BacklogItemStatus {
    None = 0,
    NotStarted = 1, // DB: null
    InProgress = 2, // DB: 'P' = in progress
    Done = 3, // DB: 'D' = done
    CodeReviewed = 4, // DB: 'C' = code reviewed
    Tested = 5, // DB: 'T' = tested
    Accepted = 6, // DB: 'A' = accepted
    Released = 7 // DB: 'R' = released
}
