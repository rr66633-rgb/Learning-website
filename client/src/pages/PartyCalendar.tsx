import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  partySlots,
  slotHasStarted,
  todayInSaudi,
} from "@shared/birthdayCatalog";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function PartyCalendar({
  en,
  date,
  slot,
  choose,
}: {
  en: boolean;
  date: string;
  slot: string;
  choose: (day: string, time: string) => void;
}) {
  const tr = (ar: string, enText: string) => (en ? enText : ar);
  const today = todayInSaudi();
  const [month, setMonth] = useState(today.slice(0, 7));
  const first = new Date(month + "-01T12:00:00Z");
  const shift = (by: number) =>
    new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + by, 1))
      .toISOString()
      .slice(0, 7);
  const count = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)
  ).getUTCDate();
  const query = trpc.party.availability.useQuery(month, {
    refetchInterval: 20000,
    retry: 1,
  });
  const booked = (day: string, time: string) =>
    query.data?.some(x => x.date === day && x.slot === time);
  const free = (day: string, time: string) =>
    !booked(day, time) && !slotHasStarted(day, time);
  function move(by: number) {
    setMonth(shift(by));
    choose("", "");
  }
  return (
    <div className="bc-calendar">
      <div className="bc-month">
        <button
          type="button"
          aria-label={tr("الشهر السابق", "Previous month")}
          disabled={month <= today.slice(0, 7)}
          onClick={() => move(-1)}
        >
          {en ? <ChevronLeft /> : <ChevronRight />}
        </button>
        <strong aria-live="polite">
          {first.toLocaleDateString(en ? "en" : "ar-SA-u-ca-gregory", {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
          })}
        </strong>
        <button
          type="button"
          aria-label={tr("الشهر التالي", "Next month")}
          onClick={() => move(1)}
        >
          {en ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>
      {query.isError ? (
        <button type="button" onClick={() => query.refetch()}>
          {tr(
            "تعذّر تحميل المواعيد، اضغطي للمحاولة مجددًا",
            "Availability unavailable. Retry"
          )}
        </button>
      ) : !query.data ? (
        <p>{tr("جارٍ تحميل المواعيد…", "Loading availability…")}</p>
      ) : (
        <>
          <div className="bc-days">
            {(en
              ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
              : ["أحد", "إثن", "ثلا", "أرب", "خمي", "جمعة", "سبت"]
            ).map(d => (
              <small key={d}>{d}</small>
            ))}
            {Array.from({ length: first.getUTCDay() }, (_, i) => (
              <span key={i} />
            ))}
            {Array.from({ length: count }, (_, i) => {
              const day = month + "-" + String(i + 1).padStart(2, "0");
              const n = partySlots.filter(t => free(day, t)).length;
              const past = slotHasStarted(day, partySlots[2]);
              return (
                <button
                  type="button"
                  key={day}
                  data-date={day}
                  aria-label={
                    day + " · " + n + tr(" فترات متاحة", " available slots")
                  }
                  disabled={!n}
                  aria-pressed={date === day}
                  className={
                    past
                      ? "past"
                      : n === 0
                        ? "full"
                        : n === 3
                          ? "free"
                          : "partial"
                  }
                  onClick={() => choose(day, "")}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
          <div className="bc-legend">
            <span className="free">{tr("متاح", "Open")}</span>
            <span className="partial">
              {tr("متاح جزئيًا", "Partly booked")}
            </span>
            <span className="full">{tr("محجوز", "Fully booked")}</span>
          </div>
          {date ? (
            <div className="bc-times">
              {partySlots.map(t => {
                const past = slotHasStarted(date, t);
                return (
                  <button
                    key={t}
                    type="button"
                    disabled={!free(date, t)}
                    aria-pressed={slot === t}
                    onClick={() => choose(date, t)}
                  >
                    <bdi dir="ltr">{t}</bdi>
                    <small>
                      {past
                        ? tr("انتهى", "Past")
                        : booked(date, t)
                          ? tr("محجوز", "Booked")
                          : tr("متاح", "Available")}
                    </small>
                  </button>
                );
              })}
            </div>
          ) : (
            <p>
              {tr(
                "اختاري يومًا لعرض الفترات بتوقيت السعودية",
                "Choose a day to see times in Saudi Arabia"
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}
