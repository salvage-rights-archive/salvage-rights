// The note a ready-made design carries where its book's print is wrong and no errata covers it (owner rule: the figure the rules need is
// stored, and the unit says what the print had). One string, so a slip that is a correction and a slip that keeps the printed figure
// can be told apart: a `slips` line made with `corrected` is shown as a correction, any other as a figure kept as printed.
export const PRINT_CORRECTION_NOTE = "Corrected from the original print";

/** A slip line for a design whose stored figure departs from the print. */
export const corrected = (text: string): string => `${PRINT_CORRECTION_NOTE}: ${text}`;

/** Whether a slip line was made with `corrected`. */
export const isPrintCorrection = (slip: string): boolean => slip.startsWith(`${PRINT_CORRECTION_NOTE}: `);

// Where the rules do not settle a misprint, the printed figure stays and the slip says so: the figure is kept as printed, with the open
// question stated ("Undetermined: ...").
export const UNDETERMINED_NOTE = "Undetermined";

/** A slip line for a figure kept as printed because the rules do not say which reading is right. */
export const undetermined = (text: string): string => `${UNDETERMINED_NOTE}: ${text}`;

/** Whether a slip line was made with `undetermined`. */
export const isUndetermined = (slip: string): boolean => slip.startsWith(`${UNDETERMINED_NOTE}: `);
