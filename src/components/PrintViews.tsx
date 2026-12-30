import { Fragment, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, DragEvent as ReactDragEvent, PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type {
  CommentBox,
  DailyBoard,
  Employee,
  ExtraKind,
  LineSlot,
  ListSection,
  PrintAssignSettings,
  SchedulePrintSettings,
  WorkOrder,
} from "../types";
import { EXTRA_KIND_LABELS } from "../types";
import { boxFitCqw, commentText, fitFontCqw } from "../dailyQuote";
import { defaultSchedulePrintSettings } from "../seedData";
import {
  groupByLine,
  percentActual,
  bottlesRemaining,
  changeoverInto,
  shownRemarks,
  isAllergenRow,
  isOilRow,
  isBulkHighlightRow,
  lineStatusLabel,
  orderedScheduleColumns,
  printColumnTitle,
} from "../scheduleLogic";
import type { ScheduleColumnKey } from "../scheduleLogic";
import {
  buildRoleMap,
  chunk,
  nameRoleClass,
  pageBoxKeys,
  printedScheduleHeightsPx,
  printedScheduleWidthPx,
  resolveBoxLayout,
  scheduleCssVars,
  sectionHeaderStyle,
  sectionItemStyle,
  SLOTS_PER_BAND,
  sortByRole,
  statusKey,
} from "../printLayout";
import ProgressBar from "./ProgressBar";
import { ScheduleBoxes } from "./ScheduleBoxes";
import type { BoxesView } from "../scheduleBoxes";
import { HolidayScene, HolidayStrip, HolidayTitle } from "./HolidayDecor";
import { activeHolidayTheme, sceneSizeFor } from "../holidayThemes";
import {
  compactRows,
  crewBadgeTone,
  dutyCrew,
  extraCounts,
  extraGroups,
  isRunning,
  lineCrew,
  lineLead,
  noteWithoutZbs,
  slotRoleMap,
  staffingOff,
  zbsCount,
  zbsRange,
  zbsTarget,
} from "../assignmentLogic";
import type { ExtraCount } from "../assignmentLogic";

// Print layouts that mirror the original workbook's printed pages as
// closely as HTML/CSS allows: same title, same column set and order as
// the "JDE Template (2)" sheet's print area (A1:P16 - Line Status was
// outside that print area, so it's left out here too), plus a Desiccant
// column (also part of the original sheet, but outside its print area)
// alongside % Actual Complete, the same pastel conditional-formatting
// fills, and the same thick navy divider between production lines that
// "Add Line Dividers" used to draw.

const FORMULA_COLUMN_KEYS = new Set<ScheduleColumnKey>(["percentActual", "bottlesRemaining", "changeover"]);

// Percentages of the table's width - don't need to add up to exactly
// 100 (the browser distributes fixed-layout columns proportionally
// either way), just to reflect each column's typical content width.
const DEFAULT_SCHEDULE_COLUMN_WIDTHS: Record<ScheduleColumnKey, number> = {
  // Wide enough for the line name in bold plus its READY / PM tag.
  line: 6.5,
  wo: 5,
  seq: 3,
  item: 5,
  description: 14,
  count: 3,
  bulkItem: 5,
  bottleSize: 4,
  capDescription: 10,
  allergen: 3,
  remarks: 12.5,
  woQuantity: 4,
  percentComplete: 4,
  desiccant: 4,
  percentActual: 5,
  bottlesRemaining: 4,
  changeover: 6,
};

const MIN_COLUMN_PCT = 2;

// A draggable divider on a header cell's right edge - hoisted to module
// scope (rather than defined inside PrintSchedule's render) so it keeps
// a stable component identity across renders.
function ColResizeHandle({
  show,
  activePct,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onDoubleClick,
}: {
  show: boolean;
  // The column's width while it's being dragged, shown in a small tip.
  activePct: number | null;
  onPointerDown: (e: ReactPointerEvent) => void;
  onPointerMove: (e: ReactPointerEvent) => void;
  onPointerUp: () => void;
  onDoubleClick: () => void;
}) {
  if (!show) return null;
  return (
    <span
      className={`col-resize-handle ${activePct !== null ? "active" : ""}`}
      title="Drag to resize · double-click to fit"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onDoubleClick}
      onDragStart={(e) => e.preventDefault()}
    >
      {activePct !== null && <span className="col-resize-tip">{activePct.toFixed(1)}%</span>}
    </span>
  );
}

// Widest a column can be made by dragging or fitting, as a share of the table.
const MAX_COLUMN_SHARE = 0.6;
// Fitting never lets one long column (e.g. Remarks) take more than this.
const MAX_FIT_SHARE = 0.3;

interface PrintScheduleProps {
  workOrders: WorkOrder[];
  scheduledLines?: string[];
  columnWidths?: Record<string, number>;
  hiddenColumns?: string[];
  // Omit to render a plain, non-interactive table (used for the actual
  // print output) - pass it to get draggable column resize handles (used
  // by the live preview).
  setColumnWidths?: (updater: (widths: Record<string, number>) => Record<string, number>) => void;
  columnOrder?: string[];
  // Pass to let column headers be dragged to new positions (live preview).
  setColumnOrder?: (order: string[]) => void;
  design?: SchedulePrintSettings;
  // Estimated changeover time by line, shown on each line's running work
  // order (its first), whose Changeover cell is otherwise empty.
  changeoverTimes?: Record<string, string>;
  // The line statuses, estimated times and summary, for the Line boxes design.
  boxes?: BoxesView;
}

const COLUMN_DRAG_MIME = "application/x-jde-sched-column";

export function PrintSchedule({
  workOrders,
  scheduledLines = [],
  columnWidths = {},
  hiddenColumns = [],
  setColumnWidths,
  columnOrder = [],
  setColumnOrder,
  design = defaultSchedulePrintSettings,
  changeoverTimes = {},
  boxes,
}: PrintScheduleProps) {
  const groups = groupByLine(workOrders);
  const now = new Date();
  const today = now.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const theme = activeHolidayTheme(design.holidayTheme, now);
  const showScene = !!theme && design.holidayScene;
  const classic = design.tableStyle === "classic";
  // The newer designs print big numbers with commas (19,056).
  const quantity = (n: number | "") => (!classic && typeof n === "number" ? n.toLocaleString("en-US") : n);
  const rootRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);
  const [drag, setDrag] = useState<{
    key: ScheduleColumnKey;
    startX: number;
    startShare: number;
    othersSum: number;
    tableWidthPx: number;
    share: number;
  } | null>(null);
  // Height of the table from the column-header row down, so the resize
  // strips run the full height of the columns.
  const [resizeH, setResizeH] = useState(0);

  const hiddenSet = new Set(hiddenColumns);
  const orderedKeys = orderedScheduleColumns(columnOrder);
  const visibleKeys = orderedKeys.filter((key) => !hiddenSet.has(key));
  // Dragging a header to move its column - LINE stays put. Tracks where it
  // would land, to draw the drop marker.
  const [dropAt, setDropAt] = useState<{ key: ScheduleColumnKey; side: "before" | "after" } | null>(null);
  const resizing = useRef(false);
  const isHidden = (key: ScheduleColumnKey) => hiddenSet.has(key);

  function widthOf(key: ScheduleColumnKey): number {
    return columnWidths[key] ?? DEFAULT_SCHEDULE_COLUMN_WIDTHS[key];
  }

  // Columns fill the page: each one's printed share is its stored width
  // over the total of the visible columns.
  const visibleSum = visibleKeys.reduce((sum, key) => sum + widthOf(key), 0);
  const shareOf = (key: ScheduleColumnKey) => widthOf(key) / visibleSum;

  // The stored width that gives `key` this share of the table while every
  // other column keeps its size relative to the rest.
  function widthForShare(key: ScheduleColumnKey, share: number): number {
    const others = visibleSum - widthOf(key);
    const clamped = Math.min(MAX_COLUMN_SHARE, Math.max(MIN_COLUMN_PCT / 100, share));
    return (clamped * others) / (1 - clamped);
  }

  // The preview shows the holiday scene the printout would get. (When
  // printing, the print effect in App.tsx works it out on the page itself.)
  useLayoutEffect(() => {
    const root = rootRef.current;
    // Line boxes draws its own table.
    const table = tableRef.current ?? root?.querySelector<HTMLElement>("table.sb-table");
    if (!setColumnWidths || !root || !table) return;
    if (showScene) {
      root.dataset.scene = sceneSizeFor(table, printedScheduleHeightsPx(design), design.printScaleMode === "fit");
    } else {
      delete root.dataset.scene;
    }
  });

  useLayoutEffect(() => {
    if (!setColumnWidths || !tableRef.current) return;
    const table = tableRef.current;
    const measure = () => {
      const header = table.querySelector(".print-col-headers") as HTMLElement | null;
      if (header) setResizeH(table.offsetHeight - header.offsetTop);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(table);
    return () => observer.disconnect();
  }, [setColumnWidths]);

  function beginResize(e: ReactPointerEvent, key: ScheduleColumnKey) {
    if (!setColumnWidths || !tableRef.current) return;
    resizing.current = true;
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setDrag({
      key,
      startX: e.clientX,
      startShare: shareOf(key),
      othersSum: visibleSum - widthOf(key),
      tableWidthPx: tableRef.current.getBoundingClientRect().width,
      share: shareOf(key),
    });
  }

  function onResizeMove(e: ReactPointerEvent) {
    if (!drag || !setColumnWidths) return;
    const share = Math.min(
      MAX_COLUMN_SHARE,
      Math.max(MIN_COLUMN_PCT / 100, drag.startShare + (e.clientX - drag.startX) / drag.tableWidthPx),
    );
    const width = (share * drag.othersSum) / (1 - share);
    setDrag({ ...drag, share });
    setColumnWidths((w) => ({ ...w, [drag.key]: width }));
  }

  function endResize() {
    resizing.current = false;
    setDrag(null);
  }

  // How wide each column's contents want to be, in px: its widest cell on
  // one line, or the longest word of its printed title (titles wrap). The
  // cells are measured on a hidden copy of the table that's free to size
  // itself, so a column that's wider than its contents can shrink back.
  function contentWidths(): Map<ScheduleColumnKey, number> {
    const widths = new Map<ScheduleColumnKey, number>();
    const table = tableRef.current;
    if (!table) return widths;
    const atLeast = (key: ScheduleColumnKey, px: number) => widths.set(key, Math.max(widths.get(key) ?? 0, px));

    const copy = table.cloneNode(true) as HTMLTableElement;
    copy.querySelector("colgroup")?.remove();
    copy.querySelector("thead")?.remove();
    Object.assign(copy.style, {
      position: "absolute",
      left: "0",
      top: "0",
      visibility: "hidden",
      width: "max-content",
      tableLayout: "auto",
    });
    table.after(copy);
    copy.querySelectorAll<HTMLElement>("td[data-col]").forEach((td) => {
      // A little slack, so no cell ends in "…" on the printout.
      atLeast(td.dataset.col as ScheduleColumnKey, td.getBoundingClientRect().width + 4);
    });
    copy.remove();

    const ctx = document.createElement("canvas").getContext("2d");
    table.querySelectorAll<HTMLElement>("th[data-col]").forEach((th) => {
      if (!ctx) return;
      const key = th.dataset.col as ScheduleColumnKey;
      const cs = getComputedStyle(th);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const words = printColumnTitle(key, design.columnTitles).toUpperCase().split(/\s+/);
      const longest = Math.max(...words.map((w) => ctx.measureText(w).width));
      atLeast(key, longest + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4);
    });
    return widths;
  }

  // Fitting sizes columns for the printed page, which is usually narrower
  // than this preview (the text is the same size on both).
  function fitColumn(key: ScheduleColumnKey) {
    if (!setColumnWidths || !tableRef.current) return;
    const tableW = printedScheduleWidthPx(design);
    const share = Math.min(MAX_FIT_SHARE, (contentWidths().get(key) ?? 0) / tableW);
    setColumnWidths((w) => ({ ...w, [key]: widthForShare(key, share) }));
  }

  // Short columns (Seq, Count, Item...) get their full width first; the
  // long text columns (Description, Cap, Remarks) share what's left
  // evenly. If everything fits, the spare room is spread in proportion.
  function fitAllColumns() {
    if (!setColumnWidths || !tableRef.current) return;
    const tableW = printedScheduleWidthPx(design);
    const content = contentWidths();
    const minW = (tableW * MIN_COLUMN_PCT) / 100;
    const wanted = visibleKeys.map((key) => Math.max(minW, Math.min(content.get(key) ?? 0, tableW * MAX_FIT_SHARE)));
    const given = new Array<number>(wanted.length).fill(0);
    let remaining = tableW;
    let open = wanted.map((_, i) => i);
    while (open.length) {
      const fair = remaining / open.length;
      const fits = open.filter((i) => wanted[i] <= fair);
      if (!fits.length) {
        for (const i of open) given[i] = fair;
        break;
      }
      for (const i of fits) {
        given[i] = wanted[i];
        remaining -= wanted[i];
      }
      open = open.filter((i) => wanted[i] > fair);
    }
    const total = given.reduce((sum, v) => sum + v, 0) || 1;
    setColumnWidths((w) => {
      const next = { ...w };
      visibleKeys.forEach((key, i) => (next[key] = Math.max(MIN_COLUMN_PCT, (given[i] / total) * 100)));
      return next;
    });
  }

  function resizeHandleProps(columnKey: ScheduleColumnKey) {
    return {
      show: !!setColumnWidths,
      activePct: drag?.key === columnKey ? drag.share * 100 : null,
      onPointerDown: (e: ReactPointerEvent) => beginResize(e, columnKey),
      onPointerMove: onResizeMove,
      onPointerUp: endResize,
      onDoubleClick: () => fitColumn(columnKey),
    };
  }

  const canMove = (key: ScheduleColumnKey) => !!setColumnOrder && key !== "line";

  function onHeaderDragStart(e: ReactDragEvent, key: ScheduleColumnKey) {
    // A drag that starts on the resize handle resizes instead.
    if (resizing.current || !canMove(key)) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData(COLUMN_DRAG_MIME, key);
    e.dataTransfer.effectAllowed = "move";
  }

  function onHeaderDragOver(e: ReactDragEvent, key: ScheduleColumnKey) {
    if (!setColumnOrder || !e.dataTransfer.types.includes(COLUMN_DRAG_MIME)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    // Nothing can go in front of LINE.
    const side = key === "line" || e.clientX > rect.left + rect.width / 2 ? "after" : "before";
    if (dropAt?.key !== key || dropAt.side !== side) setDropAt({ key, side });
  }

  function onHeaderDrop(e: ReactDragEvent, target: ScheduleColumnKey) {
    const moved = e.dataTransfer.getData(COLUMN_DRAG_MIME) as ScheduleColumnKey;
    const side = dropAt?.key === target ? dropAt.side : "after";
    setDropAt(null);
    if (!setColumnOrder || !moved || moved === target || moved === "line") return;
    e.preventDefault();
    // Reorder the full list (hidden columns keep their relative place).
    const next = orderedKeys.filter((k) => k !== moved);
    const at = next.indexOf(target) + (side === "after" ? 1 : 0);
    next.splice(Math.max(1, at), 0, moved);
    setColumnOrder(next);
  }

  // The JDE Schedule workbook's look: its own columns, no resizing.
  if (design.tableStyle === "boxes" && boxes) {
    return (
      <div ref={rootRef} className="print-schedule sched-style-boxes" style={scheduleCssVars(design, theme)}>
        <ScheduleBoxes
          view={boxes}
          title={design.title}
          hidden={hiddenColumns}
          theme={theme}
          stripCount={design.orientation === "landscape" ? 36 : 27}
        />
        {showScene && <HolidayScene theme={theme} />}
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      className={`print-schedule sched-style-${design.tableStyle}${classic ? "" : " sched-modern"}`}
      style={scheduleCssVars(design, theme)}
    >
      {setColumnWidths && (
        <div className="print-preview-tools">
          <button type="button" className="btn small" onClick={fitAllColumns} title="Size every column to what's in it">
            ↔ Fit all columns
          </button>
          {Object.keys(columnWidths).length > 0 && (
            <button type="button" className="btn small" onClick={() => setColumnWidths(() => ({}))}>
              Reset column widths
            </button>
          )}
        </div>
      )}
      <table
        className="print-table"
        ref={tableRef}
        style={resizeH ? ({ "--resize-h": `${resizeH}px` } as CSSProperties) : undefined}
      >
        <colgroup>
          {visibleKeys.map((key) => (
            <col key={key} style={{ width: `${shareOf(key) * 100}%` }} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th colSpan={visibleKeys.length} className="print-title-row">
              {theme ? (
                <>
                  <HolidayTitle theme={theme} title={design.title} today={now} date={design.showDate ? today : null} />
                  <HolidayStrip theme={theme} count={design.orientation === "landscape" ? 36 : 27} />
                </>
              ) : (
                <>
                  {design.title}
                  {design.showDate && <span className="print-title-date">{today}</span>}
                </>
              )}
            </th>
          </tr>
          <tr className="print-col-headers">
            {visibleKeys.map((key) => (
              <th
                key={key}
                data-col={key}
                className={[
                  FORMULA_COLUMN_KEYS.has(key) ? "print-formula-col" : "",
                  canMove(key) ? "col-movable" : "",
                  dropAt?.key === key ? `col-drop-${dropAt.side}` : "",
                ].join(" ")}
                draggable={canMove(key)}
                title={canMove(key) ? "Drag to move this column" : undefined}
                onDragStart={(e) => onHeaderDragStart(e, key)}
                onDragOver={(e) => onHeaderDragOver(e, key)}
                onDragLeave={() => dropAt?.key === key && setDropAt(null)}
                onDrop={(e) => onHeaderDrop(e, key)}
                onDragEnd={() => setDropAt(null)}
              >
                {printColumnTitle(key, design.columnTitles)}
                <ColResizeHandle {...resizeHandleProps(key)} />
              </th>
            ))}
          </tr>
        </thead>
        {groups.length === 0 && (
          <tbody>
            <tr>
              <td colSpan={visibleKeys.length} style={{ textAlign: "center", padding: 20 }}>
                No work orders scheduled.
              </td>
            </tr>
          </tbody>
        )}
        {groups.map((group, groupIdx) => {
          const isScheduled = scheduledLines.includes(group.line);
          // The line's name is printed once, in a tall cell down the left of
          // its block, with a READY / PM / OT tag when any of its work
          // orders has that status.
          const status = lineStatusLabel(group.rows);
          const showLine = !isHidden("line");
          return (
            <tbody key={group.line} className="print-line-group">
              {group.rows.map((row, idx) => {
                const chg = changeoverInto(group.rows, idx);
                // On an "S1 Count Change" the count that changed is this
                // row's own Count cell.
                const countChanged = chg === "S1 Count Change";
                const isFirstOfGroup = idx === 0;
                const isLastOfGroup = idx === group.rows.length - 1;
                let hl = "";
                if (isAllergenRow(row)) hl = "print-hl-allergen";
                else if (isOilRow(row)) hl = "print-hl-oil";
                else if (isBulkHighlightRow(row)) hl = "print-hl-bulk";
                const cells: Record<Exclude<ScheduleColumnKey, "line">, ReactNode> = {
                  wo: <td data-col="wo">{row.wo}</td>,
                  seq: <td data-col="seq">{row.seq}</td>,
                  item: <td data-col="item">{row.item}</td>,
                  description: <td data-col="description" className="print-left">{row.description}</td>,
                  count: <td data-col="count" className={countChanged ? "print-count-changed" : ""}>{row.count}</td>,
                  bulkItem: <td data-col="bulkItem">{row.bulkItem}</td>,
                  bottleSize: <td data-col="bottleSize">{row.bottleSize}</td>,
                  capDescription: <td data-col="capDescription" className="print-left">{row.capDescription}</td>,
                  allergen: <td data-col="allergen">{row.allergen}</td>,
                  remarks: <td data-col="remarks" className="print-left">{shownRemarks(group.rows, idx)}</td>,
                  woQuantity: <td data-col="woQuantity" className="print-num">{quantity(row.woQuantity)}</td>,
                  percentComplete: <td data-col="percentComplete" className="print-num">{row.percentComplete}</td>,
                  desiccant: <td data-col="desiccant">{row.desiccant}</td>,
                  percentActual: (
                    <td data-col="percentActual" className="print-formula-col print-progress-cell">
                      <ProgressBar value={percentActual(row)} />
                    </td>
                  ),
                  bottlesRemaining: (
                    <td data-col="bottlesRemaining" className="print-num print-formula-col">
                      {quantity(bottlesRemaining(row))}
                    </td>
                  ),
                  changeover: (
                    <td data-col="changeover" className="print-formula-col">
                      {chg ||
                        (isFirstOfGroup && changeoverTimes[group.line] ? (
                          <span className="co-estimate" title="Estimated changeover">
                            Est. {changeoverTimes[group.line]}
                          </span>
                        ) : (
                          ""
                        ))}
                    </td>
                  ),
                };
                const scheduledCls = isScheduled
                  ? `print-line-scheduled ${isFirstOfGroup ? "print-line-scheduled-first" : ""} ${isLastOfGroup ? "print-line-scheduled-last" : ""}`
                  : "";
                return (
                  <tr
                    key={row.id}
                    className={`${hl} ${isLastOfGroup ? "print-divider" : ""} ${scheduledCls} ${showLine ? "print-merged" : ""}`}
                  >
                    {visibleKeys.map((key) => {
                      if (key !== "line") return <Fragment key={key}>{cells[key]}</Fragment>;
                      // The line's cell spans all its rows - only the first row has it.
                      if (!isFirstOfGroup) return null;
                      return (
                        <td
                          key={key}
                          data-col="line"
                          rowSpan={group.rows.length}
                          className={`print-line-cell ${status ? `print-line-${status.toLowerCase()}` : ""}`}
                        >
                          <span className="print-line-name">{group.line}</span>
                          {status && <span className="print-status-tag">{status.toUpperCase()}</span>}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {groupIdx < groups.length - 1 && (
                <tr className="print-line-spacer" aria-hidden="true">
                  <td colSpan={visibleKeys.length} />
                </tr>
              )}
            </tbody>
          );
        })}
      </table>
      {showScene && <HolidayScene theme={theme} />}
    </div>
  );
}

// The ZBS row as a block per ZBS spot (the "ZBS blocks" design): white =
// filled, light green = filled by someone on overtime, outlined = open, red
// = more than the ZBS; then crew / ZBS and a "+1" for each kind of extra
// people on top of it (gold training, light blue dumping). A line without a
// ZBS shows its note and its 👥 count. Light red / grey follow the same
// rules as the badge.
export function TallyRow({ slot, children }: { slot: LineSlot; children?: ReactNode }) {
  const zbs = zbsRange(slot.subNote);
  const crew = zbsCount(slot);
  const rest = noteWithoutZbs(slot.subNote);
  const tone = crewBadgeTone(slot);
  const plus = <ExtraParts extras={extraCounts(slot)} className="tally-plus" />;
  const classes = ["tally", isRunning(slot) ? "" : "tally-idle", slot.status === "Scheduled" ? "tally-scheduled" : "", tone === "off" ? "tally-off" : ""];
  if (!zbs) {
    return (
      <span className={classes.join(" ")}>
        {rest && <span className="tally-note">{rest}</span>}
        <span className="tally-count">
          <PeopleIcon />
          {crew}
        </span>
        {plus}
        {children}
      </span>
    );
  }
  const filled = Math.min(crew, zbs.max);
  // The crew's spots first, then the ones filled by overtime.
  const overtime = filled - Math.min(lineCrew(slot).length, filled);
  const open = Math.max(0, zbs.min - crew);
  const extra = Math.max(0, crew - zbs.max);
  return (
    <span className={classes.join(" ")}>
      <span className="tally-blocks" aria-hidden="true">
        {Array.from({ length: filled }, (_, i) => (
          <span className={`tally-block${i >= filled - overtime ? " tally-ot" : ""}`} key={`f${i}`} />
        ))}
        {Array.from({ length: open }, (_, i) => (
          <span className="tally-block tally-open" key={`o${i}`} />
        ))}
        {Array.from({ length: extra }, (_, i) => (
          <span className="tally-block tally-extra" key={`x${i}`} />
        ))}
      </span>
      <span className="tally-count">
        {crew}/{zbs.min}
      </span>
      {plus}
      {rest && <span className="tally-note">{rest}</span>}
      {children}
    </span>
  );
}

// Drawn icons for the extra people (so they print the same on every
// computer): a graduation cap for training, a tray with an arrow going in
// for dumping, a clock for overtime.
export function ExtraIcon({ kind }: { kind: ExtraKind }) {
  if (kind === "dumping")
    return (
      <svg className="extra-icon" viewBox="0 0 24 18" aria-hidden="true">
        <path d="M12 0.5v8" stroke="currentColor" strokeWidth="2.2" />
        <path d="M7.6 5.4 12 9.8l4.4-4.4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M2 9.5h4.5l2 3h7l2-3H22V17H2z" fill="currentColor" />
      </svg>
    );
  if (kind === "overtime")
    return (
      <svg className="extra-icon" viewBox="0 0 24 18" aria-hidden="true">
        <circle cx="12" cy="9" r="7.6" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 4.6V9l3.2 2.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg className="extra-icon" viewBox="0 0 24 18" aria-hidden="true">
      <path d="M12 1 1 6l11 5 11-5z" fill="currentColor" />
      <path d="M5 8.2v4.3c0 1.8 3.1 3.3 7 3.3s7-1.5 7-3.3V8.2L12 11.4z" fill="currentColor" />
      <path d="M21.6 6.6v5.6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

// The badge's "+1" halves, one per kind of extra people on top of the ZBS:
// gold "+1🎓" training, light blue dumping. (Overtime is in the count.)
export function ExtraParts({ extras, className }: { extras: ExtraCount[]; className: string }) {
  return (
    <>
      {extras.map((e) => (
        <span className={`${className} extra-${e.kind}`} key={e.kind}>
          +{e.count}
          <ExtraIcon kind={e.kind} />
        </span>
      ))}
    </>
  );
}

// "Badge + bubble": the extra people as "+1" bubbles on the badge's corner,
// in the same colors.
export function ExtraBubbles({ extras }: { extras: ExtraCount[] }) {
  return (
    <span className="crew-bubbles">
      {extras.map((e) => (
        <span className={`crew-bubble extra-${e.kind}`} key={e.kind}>
          +{e.count}
        </span>
      ))}
    </span>
  );
}

// The row above a line's extra people: "TRAINING · CREMER" in gold,
// "DUMPING" in light blue, "OVERTIME" in light green.
export function ExtraDivider({ kind, skill }: { kind: ExtraKind; skill: string }) {
  const label = EXTRA_KIND_LABELS[kind];
  return (
    <div className={`print-extra-divider extra-divider-${kind}`}>
      <ExtraIcon kind={kind} />
      {skill ? `${label} · ${skill}` : label}
    </div>
  );
}

// Two people, for the crew count badge (drawn, so it prints the same on
// every computer).
function PeopleIcon() {
  return (
    <svg viewBox="0 0 20 16" aria-hidden="true">
      <circle cx="13" cy="4.2" r="3.2" fill="#8b7fb8" />
      <path d="M7.4 15.5c0-3.6 2.5-6 5.6-6s5.6 2.4 5.6 6z" fill="#8b7fb8" />
      <circle cx="7" cy="5" r="3.4" fill="#5b4f8f" />
      <path d="M1 15.8c0-3.8 2.7-6.3 6-6.3s6 2.5 6 6.3z" fill="#5b4f8f" />
    </svg>
  );
}

export function LineBoxContent({
  slot,
  roleMap: allRoles,
  settings,
}: {
  slot: LineSlot;
  roleMap: Map<string, string>;
  settings: PrintAssignSettings;
}) {
  // Roles on this line: a lead picked in its panel counts as its Line Leader.
  const roleMap = slotRoleMap(slot, allRoles);
  // The crew, then the extra people (training, dumping, overtime) listed last.
  const rawNames = lineCrew(slot);
  const groups = extraGroups(slot);
  const extras = extraCounts(slot);
  // MLL > Line Leader > MLT > everyone else - same "highlight roles"
  // toggle that colors these names also controls whether they're
  // reordered to put the crew hierarchy first.
  const names = settings.highlightRoles ? sortByRole(rawNames, roleMap, lineLead(slot)) : rawNames;
  const key = statusKey(slot.status);
  const target = zbsTarget(slot.subNote);
  // Light red when a scheduled line has fewer or more people than its ZBS,
  // greyed out when the line isn't running.
  const tone = crewBadgeTone(slot);
  const off = tone === "off" ? staffingOff(slot) : null;
  // The chosen design (Customize Print Design); with the crew counts turned
  // off, just the line name and its note, as before.
  const style = settings.crewStyle;
  const showBadge = settings.showCrewCount && style !== "tally";
  const crew = (
    <>
      <PeopleIcon />
      {zbsCount(slot)}
      {target !== null ? `/${target}` : ""}
    </>
  );
  let badge: ReactNode = null;
  if (showBadge && extras.length > 0 && style === "bubble") {
    // The badge, with the extra people as "+1" bubbles on its corner.
    badge = (
      <span className={`print-crew-badge print-crew-badge-bubbled${tone ? ` print-crew-badge-${tone}` : ""}`}>
        {crew}
        <ExtraBubbles extras={extras} />
      </span>
    );
  } else if (showBadge && extras.length > 0) {
    // One pill: the crew (in its usual color), then a "+1" half per kind of
    // extra people, like a gold "+1🎓".
    badge = (
      <span className="print-crew-badge print-crew-badge-split">
        <span className={`print-crew-part${tone ? ` print-crew-badge-${tone}` : ""}`}>{crew}</span>
        <ExtraParts extras={extras} className="print-extra-part" />
      </span>
    );
  } else if (showBadge) {
    badge = (
      <span
        className={`print-crew-badge${tone ? ` print-crew-badge-${tone}` : ""}`}
        title={off ? (off === "under" ? "Understaffed" : "Overstaffed") : undefined}
      >
        {crew}
      </span>
    );
  }
  // The ZBS row: blocks in the "ZBS blocks" design; left out by "Badge only"
  // unless the note says more than the ZBS.
  const noteRest = noteWithoutZbs(slot.subNote);
  let note: ReactNode = <div className={`print-assign-note print-assign-${key}`}>{slot.subNote}</div>;
  if (settings.showCrewCount && style === "tally") {
    note = (
      <div className={`print-assign-note print-assign-${key}`}>
        <TallyRow slot={slot} />
      </div>
    );
  } else if (settings.showCrewCount && style === "badgeOnly") {
    note = noteRest ? <div className={`print-assign-note print-assign-${key}`}>{noteRest}</div> : null;
  }
  return (
    <>
      <div className={`print-assign-name print-assign-${key}`}>
        <span className="print-assign-line-name">{slot.line}</span>
        {badge}
      </div>
      <div className={`print-assign-status print-assign-${key}`}>{slot.status || "—"}</div>
      {note}
      <div className="print-assign-names">
        {names.map((name, i) => (
          <div className={`print-assign-name-row ${nameRoleClass(name, roleMap, settings.highlightRoles)}`} key={i}>
            {name}
          </div>
        ))}
        {groups.map((group) => (
          <Fragment key={`${group.kind}:${group.skill}`}>
            <ExtraDivider kind={group.kind} skill={group.skill} />
            {group.names.map((name) => (
              <div className={`print-assign-name-row print-assign-extra-${group.kind}`} key={name}>
                {name}
              </div>
            ))}
          </Fragment>
        ))}
      </div>
    </>
  );
}

export function RoomBoxContent({
  section,
  roleMap,
  settings,
}: {
  section: ListSection;
  roleMap: Map<string, string>;
  settings: PrintAssignSettings;
}) {
  // The 👥 badge, for a duty box that has it turned on.
  const crew = settings.showCrewCount ? dutyCrew(section) : null;
  return (
    <>
      <div className="print-assign-room-header" style={sectionHeaderStyle(section.style)}>
        <span className="print-assign-room-title">{section.title}</span>
        {crew && (
          <span className={`print-crew-badge${crew.tone ? ` print-crew-badge-${crew.tone}` : ""}`}>
            <PeopleIcon />
            {crew.count}
            {crew.needed !== null ? `/${crew.needed}` : ""}
          </span>
        )}
      </div>
      <div className="print-assign-names">
        {section.items.map((item, i) => {
          const roleClass = nameRoleClass(item, roleMap, settings.highlightRoles);
          return (
            <div className={`print-assign-name-row ${roleClass}`} style={sectionItemStyle(section.style, roleClass)} key={i}>
              {item}
            </div>
          );
        })}
      </div>
    </>
  );
}

// Compact layout: a line that's down, as a thin sideways strip (a busy row)
// or a slim upright bar.
export function CompactDownLine({ slot, kind }: { slot: LineSlot; kind: "strip" | "bar" }) {
  const status = slot.status === "PM" ? "PM" : "Not running";
  return kind === "strip" ? (
    <div className="print-compact-strip" title={`${slot.line}: ${status}`}>
      <span>
        {slot.line} · {status.toLowerCase() === "pm" ? "PM" : "not running"}
      </span>
    </div>
  ) : (
    <div className="print-compact-bar">
      <span className="print-compact-bar-name">{slot.line}</span>
      <span className="print-compact-bar-status">{status}</span>
    </div>
  );
}

// A free-standing note box - fully self-styled (font, colors, border), so
// unlike LineBoxContent/RoomBoxContent it ignores the shared print
// settings entirely and just renders the comment's own appearance.
// `date` is the board's ("YYYY-MM-DD"), for the daily quote. On the
// free-form page `fit` is the box's size in cqw (hundredths of the page's
// width): the text then shrinks to fit the box when it's too long for it.
export function CommentBoxContent({
  comment,
  date,
  fit,
}: {
  comment: CommentBox;
  date: string;
  fit?: { width: number; height: number };
}) {
  const text = commentText(comment, date);
  const fitted = fit ? fitFontCqw(text, fit.width, fit.height, comment.bold) : null;
  return (
    <div
      className={`print-comment-box${comment.dailyQuote ? " print-comment-quote" : ""}`}
      style={{
        fontSize: fitted !== null ? `min(${comment.fontSize}px, ${fitted}cqw)` : comment.fontSize,
        fontFamily: comment.fontFamily,
        color: comment.fontColor,
        backgroundColor: comment.backgroundColor,
        borderColor: comment.borderColor,
        borderWidth: comment.borderWidth,
        borderStyle: "solid",
        fontWeight: comment.bold ? 700 : 400,
        fontStyle: comment.italic ? "italic" : "normal",
        textAlign: comment.textAlign,
      }}
    >
      {text}
    </div>
  );
}

interface PrintAssignmentsProps {
  board: DailyBoard | undefined;
  employees: Employee[];
  settings: PrintAssignSettings;
}

export function PrintAssignments({ board, employees, settings }: PrintAssignmentsProps) {
  if (!board) {
    return (
      <div className="print-assignments">
        <p>No shift board selected.</p>
      </div>
    );
  }

  const roleMap = buildRoleMap(employees);
  const roomSections = settings.includeRoomSections ? board.roomSections : [];
  const printedComments = board.comments.filter((c) => c.includeInPrint);
  const boxKeys = pageBoxKeys(board.lineSlots, roomSections, printedComments);

  const cssVars = {
    "--print-title-color": settings.titleColor,
    "--print-banner-color": settings.bannerColor,
    "--print-banner-text-color": settings.bannerTextColor,
    "--print-scheduled-color": settings.scheduledColor,
    "--print-not-scheduled-color": settings.notScheduledColor,
    "--print-pm-color": settings.pmColor,
    "--print-leader-color": settings.leaderColor,
    "--print-mll-color": settings.mllColor,
    "--print-mlt-color": settings.mltColor,
  } as CSSProperties;

  return (
    <div className="print-assignments" style={cssVars}>
      <div className="print-assign-title">{board.shiftLabel} | Line Assignments</div>
      {settings.showBanner && (
        <div className="print-assign-banner">
          <span className="print-assign-banner-date">{board.date}</span>
          <span className="print-assign-banner-safety">{settings.bannerText}</span>
          <span className="print-assign-banner-leader">Dept. Leader: {board.deptLeader || "—"}</span>
        </div>
      )}
      {!settings.showBanner && (
        <div className="print-assign-banner print-assign-banner-minimal">
          <span className="print-assign-banner-date">{board.date}</span>
          <span className="print-assign-banner-leader">Dept. Leader: {board.deptLeader || "—"}</span>
        </div>
      )}

      {settings.freeFormLayout && !settings.compactLayout ? (
        <div
          className="print-layout-canvas"
          style={{ aspectRatio: settings.orientation === "landscape" ? "11 / 8.5" : "8.5 / 11" }}
        >
          {board.lineSlots.map((slot, i) => {
            const rect = resolveBoxLayout(boxKeys[i], i, settings.boxLayouts);
            return (
              <div
                className="print-assign-col print-assign-col-absolute"
                key={slot.id}
                style={{ left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.width}%`, height: `${rect.height}%` }}
              >
                <LineBoxContent slot={slot} roleMap={roleMap} settings={settings} />
              </div>
            );
          })}
          {roomSections.map((section, i) => {
            const index = board.lineSlots.length + i;
            const rect = resolveBoxLayout(boxKeys[index], index, settings.boxLayouts);
            return (
              <div
                className="print-assign-col print-assign-col-absolute"
                key={section.id}
                style={{ left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.width}%`, height: `${rect.height}%` }}
              >
                <RoomBoxContent section={section} roleMap={roleMap} settings={settings} />
              </div>
            );
          })}
          {printedComments.map((comment, i) => {
            const index = board.lineSlots.length + roomSections.length + i;
            const rect = resolveBoxLayout(boxKeys[index], index, settings.boxLayouts);
            return (
              <div
                className="print-assign-col-absolute print-comment-col-absolute"
                key={comment.id}
                style={{ left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.width}%`, height: `${rect.height}%` }}
              >
                <CommentBoxContent comment={comment} date={board.date} fit={boxFitCqw(rect, settings.orientation)} />
              </div>
            );
          })}
        </div>
      ) : (
        <>
          {settings.compactLayout
            ? compactRows(board.lineSlots, SLOTS_PER_BAND).map((row, rowIdx) => (
                <div className={`print-assign-band-row print-compact-row${row.flip ? " print-compact-flip" : ""}`} key={rowIdx}>
                  {row.items.map(({ slot, kind }) =>
                    kind === "box" ? (
                      <div className="print-assign-col print-compact-box" key={slot.id}>
                        <LineBoxContent slot={slot} roleMap={roleMap} settings={settings} />
                      </div>
                    ) : (
                      <CompactDownLine slot={slot} kind={kind} key={slot.id} />
                    ),
                  )}
                </div>
              ))
            : chunk(board.lineSlots, SLOTS_PER_BAND).map((band, bandIdx) => (
                <div className="print-assign-band-row" key={bandIdx}>
                  {band.map((slot) => (
                    <div className="print-assign-col" key={slot.id}>
                      <LineBoxContent slot={slot} roleMap={roleMap} settings={settings} />
                    </div>
                  ))}
                </div>
              ))}

          {chunk(roomSections, SLOTS_PER_BAND).map((band, bandIdx) => (
            <div className="print-assign-band-row print-assign-room-row" key={bandIdx}>
              {band.map((section) => (
                <div className="print-assign-col" key={section.id}>
                  <RoomBoxContent section={section} roleMap={roleMap} settings={settings} />
                </div>
              ))}
            </div>
          ))}

          {printedComments.length > 0 && (
            <div className="print-assign-comments-row">
              {printedComments.map((comment) => (
                <CommentBoxContent comment={comment} date={board.date} key={comment.id} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
