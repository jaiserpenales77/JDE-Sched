// Core data model for the JDE production scheduling app.
// Mirrors the original "JDE Sched" Excel workbook: a production line
// work-order schedule, a daily shift/line-assignment board, and an
// employee skills & roles roster.

export interface WorkOrder {
  id: string;
  line: string;
  wo: string;
  seq: string;
  item: string;
  description: string;
  count: string;
  bulkItem: string;
  bottleSize: string;
  capDescription: string;
  allergen: string;
  remarks: string;
  woQuantity: number | "";
  percentComplete: number | "";
  lineStatus: string;
  desiccant: string;
  // The COT column: Y / Yes / X = cotton, N or blank = none, else what it
  // says. Shown only in the changeover notes (Add / Remove / Change Cotton).
  cotton?: string;
}

// A line's status on the printed Production Schedule, this shift and next
// shift (the JDE Schedule workbook's 3. Lines). RUNNING, PARTIAL SHIFT and
// OVERTIME lines get estimated times.
export const RUN_STATUSES = ["RUNNING", "PARTIAL SHIFT", "OVERTIME", "READY LINE", "PM / CLEANING", "NOT SCHEDULED"] as const;
export type RunStatus = (typeof RUN_STATUSES)[number];
// "" = not picked: this shift takes the file's Line Status (Ready / PM / OT),
// else NOT SCHEDULED; next shift is NOT SCHEDULED. "NONE" = no status at all.
export type LineStatusPick = RunStatus | "NONE" | "";

export interface ScheduleLineSetup {
  // The line's name on the printout ("LINE 5"). It's matched to the
  // schedule by its number, so VPKL05 is LINE 5.
  name: string;
  thisShift: LineStatusPick;
  nextShift: LineStatusPick;
  // Stops for breaks and lunch: those hours make fewer bottles.
  breaks: boolean;
  // People on the line (EE); null = not given.
  crew: number | null;
  // A note for the line, printed across the top of its box ("" = none).
  note: string;
  // The week plan's shift (planShiftKey) this shift's and next shift's
  // picks were made on: when the week plan covers a shift, a pick counts
  // only on the shift it was made, so yesterday's picks don't hide today's
  // plan ("" = before the week plan).
  pickedFor: string;
}

// The estimated times and the washroom prep list (the workbook's 5. Settings).
export interface ScheduleRunSettings {
  // Share of the line rate the lines really make (1 = 100%).
  efficiency: number;
  changeoverMinutes: { s1: number; count: number; s3: number; s4: number };
  // Share of a full hour's bottles made in a break hour / the lunch hour.
  breakShare: number;
  lunchShare: number;
  // Line numbers, with commas: "1, 5, 9, 10, 12".
  cremerLines: string;
  merrillLines: string;
  // An item whose description has one of these words is oily (a softgel).
  oilyWords: string[];
}

// "OT" replaced the original workbook's "Trial" status.
export const LINE_STATUS_OPTIONS = ["", "Ready", "PM", "OT"] as const;

export type ChangeoverCode = "" | "S1" | "S1 Count Change" | "S3" | "S4";

export interface LineSlot {
  id: string;
  line: string;
  status: "" | "Scheduled" | "Not Scheduled" | "PM";
  subNote: string;
  assigned: string;
  // People on this line for training, dumping or overtime, and which. They
  // stay in assigned (so the rest of the app still sees them on the line);
  // this lists them separately, after the crew. Overtime counts toward the
  // ZBS; training and dumping don't. (Saved as "trainees": training was the
  // first kind.)
  trainees?: ExtraPerson[];
  // The line's lead, picked in its panel ("" / absent = from Skills & Roles).
  lead?: string;
}

// Why someone extra is on a line.
export const EXTRA_KINDS = ["training", "dumping", "overtime"] as const;
export type ExtraKind = (typeof EXTRA_KINDS)[number];
export const EXTRA_KIND_LABELS: Record<ExtraKind, string> = {
  training: "Training",
  dumping: "Dumping",
  overtime: "Overtime",
};

export interface ExtraPerson {
  name: string;
  // What they're training on: "Cremer", "MLL", ... ("" = not said). Only
  // used for training.
  skill: string;
  // Absent = training (everyone marked before dumping and overtime).
  kind?: ExtraKind;
}

export interface ListSection {
  id: string;
  title: string;
  items: string[];
  // Only used by Room & Duty sections; absent = the standard report look.
  style?: SectionStyle;
  // Room & Duty sections: show a 👥 crew count badge on the box, and how
  // many people it needs (null / absent = a "Min 2" in the title, if any).
  crewBadge?: boolean;
  crewNeeded?: number | null;
}

export interface SectionStyle {
  fontFamily: string;
  headerFontSize: number; // pt
  headerTextColor: string;
  headerFillColor: string;
  headerAlign: "left" | "center" | "right";
  textFontSize: number; // pt
  textColor: string;
  textBold: boolean;
  textAlign: "left" | "center" | "right";
}

// Matches the report's built-in Room & Duty look (see .print-assign-room-header).
export const DEFAULT_SECTION_STYLE: SectionStyle = {
  fontFamily: "Calibri, Arial, sans-serif",
  headerFontSize: 10.5,
  headerTextColor: "#ffffff",
  headerFillColor: "#44546a",
  headerAlign: "left",
  textFontSize: 10,
  textColor: "#000000",
  textBold: false,
  textAlign: "center",
};

export const COMMENT_FONT_OPTIONS = [
  { label: "Calibri", value: "Calibri, Arial, sans-serif" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Times New Roman", value: "'Times New Roman', Times, serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "Courier New", value: "'Courier New', Courier, monospace" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Comic Sans MS", value: "'Comic Sans MS', 'Comic Sans', cursive" },
  { label: "Impact", value: "Impact, sans-serif" },
] as const;

export interface CommentBox {
  id: string;
  title: string; // short label, also identifies the box's saved print position
  text: string;
  fontSize: number; // px
  fontFamily: string;
  fontColor: string;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number; // px
  bold: boolean;
  italic: boolean;
  textAlign: "left" | "center" | "right";
  includeInPrint: boolean;
  // Shows the day's quote (dailyQuote.ts) instead of `text`; typing in the
  // box turns it off.
  dailyQuote?: boolean;
}

export interface DailyBoard {
  id: string;
  date: string; // YYYY-MM-DD
  shiftLabel: string;
  deptLeader: string;
  lineSlots: LineSlot[];
  // Room/duty assignments (Label Room, Wash Room, Maintenance Mechs, ...) -
  // structurally part of the same line-assignment grid in the original
  // sheet (same 6-column band layout, just below the numbered lines), so
  // these print alongside lineSlots.
  roomSections: ListSection[];
  // PTO, Sick/Unscheduled, Training Plan, Leads, etc. - a separate side
  // panel in the original sheet. Editable on screen, excluded from print.
  listSections: ListSection[];
  // Free-standing styled comment/note boxes - fully custom appearance,
  // optionally included on the print report.
  comments: CommentBox[];
}

export const SKILL_KEYS = [
  "utility",
  "casePacker",
  "labeler",
  "merrill",
  "cremer",
  "washroom",
] as const;
export type SkillKey = (typeof SKILL_KEYS)[number];

export const SKILL_LABELS: Record<SkillKey, string> = {
  utility: "Utility",
  casePacker: "Case Packer",
  labeler: "Labeler",
  merrill: "Merrill",
  cremer: "Cremer",
  washroom: "Washroom",
};

export const SKILL_MARK_OPTIONS = ["", "✓", "Ҳ", "NEXT", "IP", "PAUSED", "X"] as const;

export interface Employee {
  id: string;
  name: string;
  reportsTo: string;
  role: string;
  primaryLine: string;
  restricted: boolean;
  skills: Record<SkillKey, string>;
}

// A box's position and size on the print page, all as percentages of the
// page area (0-100) so the same layout scales across paper sizes.
export interface BoxLayout {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Designs for a line's crew count and ZBS on Line Assignments:
// "badge" - the 👥 badge in the name bar (overtime counted in it, and a "+1"
//   half for the people on top of the ZBS: gold training, light blue
//   dumping), with the ZBS row below;
// "bubble" - the same badge with training and dumping as "+1" bubbles on its corner;
// "tally" - no badge; the ZBS row shows a block per ZBS spot and the count;
// "badgeOnly" - the badge, without the ZBS row (more room for names).
export const CREW_STYLES = ["badge", "bubble", "tally", "badgeOnly"] as const;
export type CrewStyle = (typeof CREW_STYLES)[number];

export interface PrintAssignSettings {
  orientation: "landscape" | "portrait";
  showBanner: boolean;
  bannerText: string;
  includeRoomSections: boolean;
  highlightRoles: boolean;
  // The 👥 crew count (assigned / ZBS target) in each line's header.
  showCrewCount: boolean;
  // How each line shows its crew and ZBS (see CREW_STYLES).
  crewStyle: CrewStyle;
  titleColor: string;
  bannerColor: string;
  bannerTextColor: string;
  scheduledColor: string;
  notScheduledColor: string;
  pmColor: string;
  leaderColor: string;
  mllColor: string;
  mltColor: string;
  // When true, line/room boxes are drawn at their saved boxLayouts
  // position instead of the automatic flowing grid.
  freeFormLayout: boolean;
  boxLayouts: Record<string, BoxLayout>;
  // Compact layout: the lines in rows of six, in board order, sized for
  // you (no custom positions); lines that are down shrink (see
  // compactRows). Off by default.
  compactLayout: boolean;
  // "fit": shrink only if the report won't fit one page. "fixed": always
  // print at printScalePercent, even if that runs onto a second page.
  printScaleMode: "fit" | "fixed";
  printScalePercent: number;
  // Page margin on every side of the printed Line Assignments report.
  printMarginMm: number;
}

// Which shift a device is currently showing - chosen once at the top of
// the page (next to the tabs) and remembered per device. Every tab's data
// (Production Schedule, Line Assignments, Skills & Roles) is kept in a
// completely separate synced record per shift, so a device on one shift
// never even fetches another shift's data - only the other shifts' roster
// names, to pick people for overtime (shiftNames.ts).
export const SHIFT_KEYS = ["1st", "2nd", "3rd"] as const;
export type ShiftKey = (typeof SHIFT_KEYS)[number];
export const SHIFT_LABELS: Record<ShiftKey, string> = {
  "1st": "1st Shift",
  "2nd": "2nd Shift",
  "3rd": "3rd Shift",
};

// Everything one shift owns: its own production schedule, roster, print
// settings and Line Assignments boards. Each shift syncs a completely
// separate record of this shape - nothing here is shared across shifts.
export interface AppData {
  workOrders: WorkOrder[];
  employees: Employee[];
  printSettings: PrintAssignSettings;
  // Production lines checked in the "Scheduled Lines" panel - highlighted
  // with a green border around the line's whole block on the print report.
  scheduledLines: string[];
  // Column widths (percentages) for the Production Schedule print report -
  // dragged in its live preview, shared with the actual printed table.
  printScheduleColumnWidths: Record<string, number>;
  // Column keys checked off in the print preview's "Hide columns" list -
  // omitted entirely from the printed Production Schedule report.
  printScheduleHiddenColumns: string[];
  // Column order for the printed Production Schedule (column keys, set by
  // dragging headers in the preview). Empty = the standard order; LINE
  // always stays first.
  printScheduleColumnOrder: string[];
  boards: DailyBoard[];
  timeOff: TimeOffEntry[];
  schedulePrintSettings: SchedulePrintSettings;
  // Column choices remembered from past Excel imports: a column title
  // (letters and digits only, upper case) -> the schedule field it goes
  // into, or "" for a column that should be left out.
  importColumnMap: Record<string, string>;
  // When the shift starts and which of its hours have a break or lunch -
  // for the estimated times.
  changeoverClock: ChangeoverClock;
  // Each line's status this shift and next, breaks and crew (matched to the
  // schedule by line number), and the time the schedule is from
  // ("2026-11-04T16:00"; "" = now).
  scheduleLines: ScheduleLineSetup[];
  scheduleAsOf: string;
  scheduleRunSettings: ScheduleRunSettings;
}

export interface ChangeoverClock {
  // "HH:MM" (24-hour); "" = the shift's usual start.
  start: string;
  // Hours of the shift (1 = the first hour) that have a break / lunch.
  breakHours: number[];
  lunchHour: number; // 0 = none
}

// Designs for the printed Production Schedule: "boxes" is the JDE Schedule
// workbook's look (each line a box in its status color, with estimated
// times); "classic" is the original spreadsheet's; the others are lighter.
export const SCHEDULE_TABLE_STYLES = ["boxes", "classic", "clean", "bands", "striped"] as const;
export type ScheduleTableStyle = (typeof SCHEDULE_TABLE_STYLES)[number];

// Look of the printed Production Schedule report. Page options mirror the
// Line Assignments ones; colors are the original workbook's by default.
export interface SchedulePrintSettings {
  tableStyle: ScheduleTableStyle;
  // "off", "auto" (the holiday whose dates include today) or a theme's id
  // from holidayThemes.ts.
  holidayTheme: string;
  // The theme's scene under the schedule, when there's room for it.
  holidayScene: boolean;
  // Which starting theme the saved settings have had (see
  // normalizeSchedulePrintSettings): 2 = Automatic.
  holidayDefaultVersion: number;
  // Which starting design the saved settings have had: 1 = Line boxes.
  tableStyleDefaultVersion: number;
  orientation: "landscape" | "portrait";
  printScaleMode: "fit" | "fixed";
  printScalePercent: number;
  printMarginMm: number;
  title: string;
  showDate: boolean;
  titleFontSize: number; // pt
  headerFontSize: number; // pt
  textFontSize: number; // pt
  // Printed column titles by column key; blank = the column's full name.
  columnTitles: Record<string, string>;
  headerFillColor: string;
  formulaColColor: string;
  allergenColor: string;
  oilColor: string;
  bulkColor: string;
  readyColor: string;
  pmColor: string;
  otColor: string;
  dividerColor: string;
  scheduledBorderColor: string;
  countChangedColor: string;
}

// "Call Out": an unscheduled same-day absence - the employee called in.
export const TIME_OFF_TYPES = ["PTO", "Call Out", "Sick", "LOA", "Bereavement", "Other"] as const;
export type TimeOffType = (typeof TIME_OFF_TYPES)[number];

// One stretch of scheduled time off. Dates are YYYY-MM-DD, inclusive.
export interface TimeOffEntry {
  id: string;
  name: string;
  start: string;
  end: string;
  type: TimeOffType;
  note: string;
}
