export type HiddenReason = "lead-in" | "objective" | "evaluation";
export declare const CLIENT_SECTIONS: string[];
export declare const COACH_LEAD_IN: RegExp;
export declare const COACH_OBJECTIVE: RegExp;
export declare const COACH_EVALUATION_IDS: Set<string>;
export declare function lineId(n: number, section: string, index: number): string;
export declare function hiddenReason(n: number, section: string, index: number, text: string): HiddenReason | null;
