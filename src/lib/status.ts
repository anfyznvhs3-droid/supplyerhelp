const SEOUL_TIMEZONE = "Asia/Seoul";
const SEOUL_CUTOFF_HOUR = 17;
const SEOUL_CUTOFF_MINUTE = 0;

const seoulPartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: SEOUL_TIMEZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  weekday: "short",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export type SubmissionStatus = "pending" | "missing" | "on-time" | "late";

function getSeoulDateParts(at: Date) {
  const parts = seoulPartsFormatter.formatToParts(at);
  const values = Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );

  return {
    year: values.year,
    month: values.month,
    day: values.day,
    weekday: values.weekday,
  };
}

function getSeoulDateKey(at: Date) {
  const { year, month, day } = getSeoulDateParts(at);
  return `${year}-${month}-${day}`;
}

function getSeoulCutoff(at: Date) {
  const { year, month, day } = getSeoulDateParts(at);
  return new Date(
    `${year}-${month}-${day}T${String(SEOUL_CUTOFF_HOUR).padStart(2, "0")}:${String(SEOUL_CUTOFF_MINUTE).padStart(2, "0")}:00+09:00`,
  );
}

function isSameSeoulDay(left: Date, right: Date) {
  return getSeoulDateKey(left) === getSeoulDateKey(right);
}

export function isBusinessDayInSeoul(at: Date) {
  const { weekday } = getSeoulDateParts(at);
  return weekday !== "Sat" && weekday !== "Sun";
}

export function getSubmissionTimingStatus(
  submittedAt: Date,
): Extract<SubmissionStatus, "on-time" | "late"> {
  return submittedAt.getTime() <= getSeoulCutoff(submittedAt).getTime()
    ? "on-time"
    : "late";
}

export function getCurrentSubmissionStatus({
  latestSubmissionAt,
  now = new Date(),
}: {
  latestSubmissionAt?: Date | null;
  now?: Date;
}): SubmissionStatus {
  if (latestSubmissionAt && isSameSeoulDay(latestSubmissionAt, now)) {
    return getSubmissionTimingStatus(latestSubmissionAt);
  }

  if (!isBusinessDayInSeoul(now)) {
    return "pending";
  }

  return now.getTime() <= getSeoulCutoff(now).getTime()
    ? "pending"
    : "missing";
}
