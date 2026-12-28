import type { CommentBox } from "./types";

// Encouraging lines (one or two full sentences each) for a comment box set
// to "Daily quote". One is picked per calendar day (the board's date), so
// every shift's board for that day shows the same one, and the next day
// shows the next one.
export const DAILY_QUOTES = [
  "Do your best with what's in front of you today. The results will take care of themselves.",
  "Every big accomplishment starts with the decision to try. Give today your honest effort and be proud of it.",
  "You don't have to be perfect to make a difference. Showing up and doing your part matters more than you know.",
  "Hard days build strong people. Keep going, one task at a time, and you'll be surprised how far you get.",
  "The way you treat the people around you is the mark you leave behind. Be patient, be kind, and help where you can.",
  "Small improvements made every day turn into big results over time. Look for one thing you can do a little better today.",
  "Confidence comes from doing the work, not from waiting until you feel ready. Start, and the courage will follow.",
  "A good attitude won't solve every problem, but it makes every problem easier to face. Bring yours to work today.",
  "Mistakes don't define you; what you do next does. Learn from them, fix what you can, and keep moving forward.",
  "Nobody gets far alone. Lean on your team when you need to, and be the person others can lean on.",
  "Be proud of the work you do with your hands and your heart. Someone, somewhere, depends on it being done right.",
  "Progress is still progress, even when it's slow. Keep putting one foot in front of the other.",
  "Your effort today is an investment in the person you're becoming. Make it count, even in the small moments.",
  "Kind words cost nothing and can change someone's whole day. Say thank you today, and mean it.",
  "When things get tough, remember how much you've already handled. You are stronger than you think.",
  "Focus on what you can control and let go of what you can't. Your energy is too valuable to waste on worry.",
  "Great teams aren't built on talent alone; they're built on trust. Keep your word and help each other win.",
  "Every shift is a chance to start fresh. Leave yesterday behind and give today your best.",
  "Success is the sum of small efforts repeated day after day. Keep showing up, and it will add up.",
  "The best way to feel good about your work is to do work you can feel good about. Take pride in every detail.",
  "Be the coworker you would want to work beside. A little patience and a helping hand go a long way.",
  "Don't wait for the perfect moment to do something good. Take the moment you have and make it better.",
  "Growth happens just outside your comfort zone. Try something new today, ask a question, or learn a new skill.",
  "Your attitude is contagious, so make it one worth catching. A smile and a good word can lift the whole line.",
  "You were trusted with this work because you can do it. Believe in yourself the way your team believes in you.",
  "Rest when you need to, but don't give up. Every finish line is reached by people who kept going.",
  "Good things take time, care and patience. Do it right today, and tomorrow will thank you.",
  "There is no small job when it is done with care. Everything you do today helps the whole team succeed.",
  "Celebrate your wins, even the little ones. They are proof that your hard work is paying off.",
  "Respect is earned in everyday moments. Listen well, keep your promises, and treat everyone fairly.",
  "Courage isn't the absence of doubt; it's doing the right thing anyway. Speak up when something isn't safe.",
  "Look out for each other today. Going home safe to the people who love you is the most important goal.",
  "You can't change yesterday, but you can make today a little better than it was. Start right now.",
  "Success doesn't belong to people who never fall. It belongs to the ones who get back up every time.",
  "Be patient with yourself while you learn. Every expert you admire was once a beginner, too.",
  "Being thankful makes a hard day lighter. Take a moment today to notice what's going right.",
  "Caring about what you do turns ordinary work into something meaningful. Find one thing to care about today.",
  "Your best looks different every day, and that's okay. Give what you have today with an honest heart.",
  "Encouragement is fuel for the people around you. Tell someone they're doing a good job today.",
  "A strong finish matters as much as a strong start. Stay focused right through to the end of the shift.",
  "Every shift you put in is a step toward the life you're building. Keep stepping forward with purpose.",
  "Teamwork means no one has to carry the load alone. Share the work, share the credit and share the success.",
  "Patience and persistence can move mountains. Keep at it, and the hard parts will get easier.",
  "Quality comes from people who care about getting it right. Thank you for caring about what we make.",
  "A small act of kindness can mean more than a big promise. Help someone today without being asked.",
  "Change can feel uncomfortable, but it's how we get better. Stay open and keep learning together.",
  "You don't have to see the whole road ahead to take the next step. Take it with confidence.",
  "Bring your best self to work, and you'll take home a sense of pride that no paycheck can buy.",
  "Every expert was once unsure. Ask questions, keep practicing, and trust that you are getting better.",
  "Choose to be positive today. It won't change the work, but it will change how the work feels.",
  "Strength grows in the moments when you think you can't go on, but you keep going anyway.",
  "Honest work done well is something to be proud of. Hold your head high for what you do here.",
  "When you lift others up, you rise too. Share what you know and help a teammate succeed today.",
  "Make every hour of this shift count. Effort you can be proud of is never wasted.",
  "A calm mind makes better decisions. Take a breath, take your time, and do it right the first time.",
  "Believing in yourself is the first step. The next one is showing up and putting in the work.",
  "Your presence here matters. The team is better, safer and stronger because you showed up today.",
  "Some days are harder than others, and that's okay. Do what you can, ask for help, and be proud you tried.",
  "Doing good work once is nice; doing it every day is excellence. Build good habits today, and they will carry you.",
  "Thank you for the work you do. Every case, every bottle and every helping hand makes a difference.",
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

// A Daily quote box starts with this, then the day's quote on the same line
// ("REMINDER: Do your best ..."), which keeps it big enough to read.
export const DAILY_QUOTE_LABEL = "REMINDER:";

// What a comment box shows: "REMINDER:" and today's quote when it's set to
// Daily quote, else its own text.
export function commentText(comment: CommentBox, date: string): string {
  return comment.dailyQuote ? `${DAILY_QUOTE_LABEL} ${quoteForDate(date)}` : comment.text;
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
