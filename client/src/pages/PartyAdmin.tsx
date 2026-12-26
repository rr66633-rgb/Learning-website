import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { slotHasStarted, todayInSaudi } from "@shared/birthdayCatalog";
import { Button } from "@/components/ui/button";
const labels = {
  pending: "بانتظار التأكيد",
  confirmed: "مؤكد",
  cancelled: "ملغي",
};
export function PartyAdmin() {
  const today = todayInSaudi();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [filter, setFilter] = useState("");
  const bookings = trpc.party.month.useQuery(month, {
    refetchInterval: 60000,
    retry: false,
  });
  const change = trpc.party.update.useMutation({
    onSettled: async () => {
      await bookings.refetch();
    },
  });
  const first = new Date(month + "-01T00:00:00Z");
  const count = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)
  ).getUTCDate();
  function move(n: number) {
    first.setUTCMonth(first.getUTCMonth() + n);
    setMonth(first.toISOString().slice(0, 7));
    setFilter("");
    change.reset();
  }
  const rows = bookings.data ?? [];
  const shown = rows.filter(r => !filter || r.partyDate === filter);
  return (
    <section
      dir="rtl"
      className="bg-white rounded-2xl p-4 sm:p-6 mb-8 shadow-sm"
    >
      <header className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold">تقويم الحفلات</h2>
        <button onClick={() => bookings.refetch()}>تحديث</button>
        <div className="flex gap-4 items-center">
          <button onClick={() => move(-1)}>السابق</button>
          <strong>
            {first.toLocaleDateString("ar-SA-u-ca-gregory", {
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </strong>
          <button onClick={() => move(1)}>التالي</button>
        </div>
      </header>
      <div className="grid grid-cols-7 gap-1 text-center text-xs sm:text-sm">
        {[
          "الأحد",
          "الاثنين",
          "الثلاثاء",
          "الأربعاء",
          "الخميس",
          "الجمعة",
          "السبت",
        ].map(d => (
          <span key={d}>{d}</span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const day = month + "-" + String(i + 1).padStart(2, "0");
          const active = rows.filter(
            r => r.partyDate === day && r.status !== "cancelled"
          );
          return (
            <button
              key={day}
              style={{
                gridColumnStart: i === 0 ? first.getUTCDay() + 1 : undefined,
              }}
              aria-pressed={filter === day}
              onClick={() => setFilter(filter === day ? "" : day)}
              className={
                "min-h-14 rounded-lg border " +
                (day === filter
                  ? "bg-slate-800 text-white"
                  : day === today
                    ? "border-emerald-700"
                    : "border-gray-100")
              }
            >
              {i + 1}
              <span className="flex justify-center gap-1 mt-1">
                {(["pending", "confirmed"] as const).map(status => {
                  const n = active.filter(r => r.status === status).length;
                  return n ? (
                    <span
                      key={status}
                      aria-label={labels[status] + " " + n}
                      className={
                        "rounded-full px-1.5 text-xs text-white " +
                        (status === "pending"
                          ? "bg-amber-700"
                          : "bg-emerald-700")
                      }
                    >
                      {n}
                    </span>
                  ) : null;
                })}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-4 my-4 text-sm">
        <span className="text-amber-800">● بانتظار التأكيد</span>
        <span className="text-emerald-800">● مؤكد</span>
        <button className="underline" onClick={() => setFilter("")}>
          كل طلبات الشهر
        </button>
      </div>
      {bookings.isError ? (
        <p role="alert">
          تعذّر تحميل الحجوزات.{" "}
          <button onClick={() => bookings.refetch()}>إعادة المحاولة</button>
        </p>
      ) : bookings.isLoading ? (
        <p>جارٍ التحميل…</p>
      ) : !shown.length ? (
        <p>لا توجد طلبات في هذه الفترة.</p>
      ) : null}
      {change.error && (
        <p role="alert">تعذّر التحديث. تحققي من توفر الفترة وحالة الطلب.</p>
      )}
      {shown.map(r => (
        <article key={r.id} className="border-t py-4 space-y-2">
          <div className="flex gap-3 flex-wrap font-bold">
            <bdi>{r.partyDate}</bdi>
            <bdi dir="ltr">{r.slot}</bdi>
            {labels[r.status]}
          </div>
          <p>
            #{r.id} · {r.name} ·{" "}
            <a
              className="underline"
              href={"https://wa.me/966" + r.phone.slice(-9)}
              target="_blank"
              rel="noreferrer"
            >
              <bdi dir="ltr">{r.phone}</bdi>
            </a>
          </p>
          <p>
            {r.details} · الإجمالي {r.total / 100} ريال · العربون{" "}
            {r.deposit / 100} ريال · المتبقي {(r.total - r.deposit) / 100} ريال
          </p>
          <div className="flex gap-5">
            {r.status === "pending" && !slotHasStarted(r.partyDate, r.slot) && (
              <button
                className="text-emerald-800 font-bold"
                disabled={change.isPending}
                onClick={() => change.mutate({ id: r.id, status: "confirmed" })}
              >
                تأكيد الحجز
              </button>
            )}
            {r.status !== "cancelled" && (
              <button
                className="text-red-800"
                disabled={change.isPending}
                onClick={() => {
                  if (
                    window.confirm(
                      "إلغاء طلب " + r.name + " يوم " + r.partyDate + "؟"
                    )
                  )
                    change.mutate({ id: r.id, status: "cancelled" });
                }}
              >
                إلغاء الطلب
              </button>
            )}
          </div>
        </article>
      ))}
    </section>
  );
}
export function LocalLogin() {
  const [password, setPassword] = useState("");
  const login = trpc.auth.login.useMutation({
    onSuccess: () => window.location.reload(),
  });
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        login.mutate({ password });
      }}
    >
      <input
        required
        type="password"
        autoComplete="current-password"
        aria-label="كلمة المرور"
        placeholder="كلمة المرور"
        className="w-full border p-3 mb-3 rounded-lg"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />
      {login.isError && <p role="alert">تعذّر الدخول، تحققي من كلمة المرور.</p>}
      <Button disabled={login.isPending}>تسجيل الدخول</Button>
    </form>
  );
}
