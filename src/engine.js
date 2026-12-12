// Business rules. Weights are starting assumptions, to be tuned in a pilot.
export const CAPACITY = 3; // check-ins an advisor can do per day

const clamp = (x) => Math.max(0, Math.min(1, x));

const SIGNALS = [
  {
    key: "portal",
    label: "Portal drop",
    w: 25,
    sev: (s) => clamp(((s.normal - s.logins[3]) / Math.max(1, s.normal) - 0.2) / 0.5),
    action: "Ask what is getting in the way of study time",
  },
  {
    key: "classes",
    label: "Missed classes",
    w: 30,
    cohort: true,
    sev: (s) => clamp(s.missed / 3),
    action: "Share lab catch-up options",
  },
  {
    key: "deadline",
    label: "Deadlines",
    w: 25,
    cohort: true,
    sev: (s) => clamp(s.late / 2),
    action: "Offer a deadline plan with the course tutor",
  },
  {
    key: "hardship",
    label: "Hardship or missed meeting",
    w: 20,
    sev: (s) => clamp(s.hard),
    action: "Point to the money and housing help desk",
  },
];

export function score(s, all) {
  const course = all.filter((x) => x.course === s.course);
  const parts = [];

  for (const g of SIGNALS) {
    const sev = g.sev(s);
    if (!sev) continue;
    const share = course.filter((x) => g.sev(x) > 0).length / Math.max(1, course.length);
    const factor = g.cohort && share > 0.4 ? 1 - 0.6 * share : 1;
    const fresh = 0.5 ** (Math.max(0, s.age - 3) / 10);
    parts.push({
      ...g,
      pts: Math.round(g.w * sev * factor * fresh),
      classWide: factor < 1,
    });
  }

  const strong = parts.filter((p) => p.pts >= 8).length;
  const [, a, b, c] = s.logins;
  if (a > b && b > c) {
    parts.push({ key: "trend", label: "Getting worse", pts: 8 });
  }

  const total = Math.min(100, parts.reduce((n, p) => n + p.pts, 0));
  const level = total >= 65 && strong >= 2 ? "red" : total >= 40 ? "watch" : "ok";
  const top = parts.filter((p) => p.action).sort((x, y) => y.pts - x.pts)[0];

  return { total, level, parts, action: top?.action };
}

// Today's plan: overdue first, then highest score, limited by advisor capacity.
export function plan(all, now) {
  const open = all
    .filter((s) => s.stage === "new" && !s.contacted && score(s, all).level === "red")
    .sort(
      (x, y) =>
        (y.due < now) - (x.due < now) ||
        score(y, all).total - score(x, all).total ||
        x.due - y.due
    );

  return {
    today: open.slice(0, CAPACITY),
    next: open.slice(CAPACITY),
  };
}