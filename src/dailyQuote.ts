import type { CommentBox } from "./types";

// Short, work-friendly lines for a comment box set to "Daily quote". One is
// picked per calendar day (the board's date), so every shift's board for
// that day shows the same one, and the next day shows the next one.
export const DAILY_QUOTES = [
  "Do your best with what's in front of you today. The results will take care of themselves.",
  "Safety first, quality always.",
  "Small steps every day add up to big results.",
  "Teamwork makes the work lighter.",
  "Do it right the first time.",
  "A clean line is a safe line.",
  "Every bottle counts. Every person matters.",
  "Stay focused, stay safe, finish strong.",
  "Good habits make good days.",
  "Ask questions. Share ideas. Help each other.",
  "Quality is everyone's job.",
  "Slow down to do it right; speed comes from doing it right.",
  "When one of us does well, we all do well.",
  "Leave your station better than you found it.",
  "Progress, not perfection.",
  "A positive attitude is contagious. Pass it on.",
  "Look out for each other today.",
  "Great work is many small things done well.",
  "If you see something, say something.",
  "Be the reason someone's shift goes smoothly.",
  "Communication keeps the line moving.",
  "Pride in our work shows in every case we ship.",
  "Take care of the details and the big picture takes care of itself.",
  "Respect the process. Trust the team.",
  "Every shift is a fresh start.",
  "Working together, we get it done.",
  "Do the job safely, or don't do it at all.",
  "Consistency beats intensity.",
  "Celebrate the small wins today.",
  "Your effort makes a difference.",
  "Clear the jam, check the line, keep it safe.",
  "Kindness costs nothing and means a lot.",
  "Keep calm and run the line.",
  "Know your job, do your job, help your team.",
  "Mistakes are lessons. Learn, fix, move forward.",
  "A good start makes a good shift.",
  "Help is a strength, not a weakness. Ask for it, offer it.",
  "Be on time, be ready, be safe.",
  "Today's effort is tomorrow's success.",
  "Teamwork divides the task and multiplies the success.",
  "Check twice, run once.",
  "Every job is a self-portrait of the person who did it.",
  "Focus on what you can control.",
  "Smile. It makes the shift go faster.",
  "Strong teams talk early and often.",
  "Good enough rarely is. Aim for right.",
  "Take pride in the little things.",
  "Safe hands, steady line, happy team.",
  "One team, one goal.",
  "The best time to fix a problem is when you first see it.",
  "Make today count.",
  "We rise by lifting others.",
  "Hard work beats talent when talent doesn't work hard.",
  "Keep learning. Every day teaches something new.",
  "A thank-you goes a long way. Say it today.",
  "Plan the work, then work the plan.",
  "Clean as you go.",
  "Be patient with the process and with each other.",
  "Good things happen when we all pull together.",
  "Finish the shift the way you started it: safe and strong.",
] as const;

// Days since 2026-01-01 for "YYYY-MM-DD" (a date's own calendar day, so the
// same everywhere and in every time zone).
function dayNumber(date: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date.trim());
  if (!m) return 0;
  return Math.floor((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(2026, 0, 1)) / 864e5);
}

// The quote for a calendar day ("YYYY-MM-DD"): the list in order, a new one
// each day, starting over after the last.
export function quoteForDate(date: string): string {
  const n = DAILY_QUOTES.length;
  return DAILY_QUOTES[((dayNumber(date) % n) + n) % n];
}

// What a comment box shows: today's quote when it's set to Daily quote,
// else its own text.
export function commentText(comment: CommentBox, date: string): string {
  return comment.dailyQuote ? quoteForDate(date) : comment.text;
}

// The largest font size (in cqw: hundredths of the page canvas's width) at
// which `text` should fit a box `width` x `height` (also in cqw), wrapping
// on spaces. An estimate from the text's length (a character is about half
// a font size wide, a bit more in bold), with room for the box's padding
// and border, so the box's own size is never too small for its text.
export function fitFontCqw(text: string, width: number, height: number, bold: boolean): number {
  const w = Math.max(1, width - 3);
  const h = Math.max(1, height - 2.5);
  const charW = bold ? 0.56 : 0.52;
  const lineH = 1.25;
  const paragraphs = text.split("\n").map((p) => p.trim().split(/\s+/).filter(Boolean));
  const fits = (f: number) => {
    const perLine = w / (charW * f);
    let lines = 0;
    for (const words of paragraphs) {
      if (!words.length) {
        lines++;
        continue;
      }
      let used = 0;
      lines++;
      for (const word of words) {
        if (word.length > perLine) return false;
        const need = used ? used + 1 + word.length : word.length;
        if (need > perLine) {
          lines++;
          used = word.length;
        } else used = need;
      }
    }
    return lines * lineH * f <= h;
  };
  let f = h / lineH;
  while (f > 0.3 && !fits(f)) f *= 0.95;
  return Math.round(f * 100) / 100;
}


// A free-form box's size in cqw, for a comment box's fit: its height is
// a share of the page's height, which is the page's width x its aspect.
export function boxFitCqw(rect: { width: number; height: number }, orientation: "landscape" | "portrait") {
  return { width: rect.width, height: rect.height * (orientation === "landscape" ? 8.5 / 11 : 11 / 8.5) };
}
