import {
  getCurrentSubmissionStatus,
  getSubmissionTimingStatus,
  isBusinessDayInSeoul,
} from "@/lib/status";

describe("submission status helpers", () => {
  it("returns pending before the Seoul business-day cutoff when no submission exists for today", () => {
    const now = new Date("2026-04-28T07:59:00.000Z");

    expect(getCurrentSubmissionStatus({ latestSubmissionAt: null, now })).toBe(
      "pending",
    );
  });

  it("returns missing after the Seoul business-day cutoff when no submission exists for today", () => {
    const now = new Date("2026-04-28T08:00:01.000Z");

    expect(getCurrentSubmissionStatus({ latestSubmissionAt: null, now })).toBe(
      "missing",
    );
  });

  it("returns on-time when today's submission is at or before the cutoff", () => {
    const now = new Date("2026-04-28T08:30:00.000Z");
    const submittedAt = new Date("2026-04-28T08:00:00.000Z");

    expect(
      getCurrentSubmissionStatus({ latestSubmissionAt: submittedAt, now }),
    ).toBe("on-time");
    expect(getSubmissionTimingStatus(submittedAt)).toBe("on-time");
  });

  it("returns late when today's submission is after the cutoff", () => {
    const now = new Date("2026-04-28T08:30:00.000Z");
    const submittedAt = new Date("2026-04-28T08:00:01.000Z");

    expect(
      getCurrentSubmissionStatus({ latestSubmissionAt: submittedAt, now }),
    ).toBe("late");
    expect(getSubmissionTimingStatus(submittedAt)).toBe("late");
  });

  it("does not count a prior business-day submission toward today's cutoff", () => {
    const now = new Date("2026-04-29T08:30:00.000Z");
    const yesterdaySubmission = new Date("2026-04-28T06:00:00.000Z");

    expect(
      getCurrentSubmissionStatus({
        latestSubmissionAt: yesterdaySubmission,
        now,
      }),
    ).toBe("missing");
  });

  it("treats weekends as non-business days for the pending or missing rule", () => {
    const saturdayEveningInSeoul = new Date("2026-05-02T09:00:00.000Z");

    expect(isBusinessDayInSeoul(saturdayEveningInSeoul)).toBe(false);
    expect(
      getCurrentSubmissionStatus({
        latestSubmissionAt: null,
        now: saturdayEveningInSeoul,
      }),
    ).toBe("pending");
  });
});
