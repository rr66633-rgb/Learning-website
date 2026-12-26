import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function PartyAdmin() {
  const [page, setPage] = useState(0);
  const bookings = trpc.party.list.useQuery(page, { refetchInterval: 30000 });
  const update = trpc.party.update.useMutation({
    onSuccess: () => {
      bookings.refetch();
      toast.success("تم تحديث الحجز");
    },
    onError: () => {
      bookings.refetch();
      toast.error("تعذّر التحديث، راجعي حالة الحجز");
    },
  });
  return (
    <section className="mb-8 rounded-2xl bg-white border p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-xl">حجوزات الحفلات</h2>
        <Button variant="outline" onClick={() => bookings.refetch()}>
          تحديث
        </Button>
      </div>
      {bookings.isError
        ? "تعذّر تحميل الحجوزات"
        : !bookings.data
          ? "جارٍ التحميل…"
          : !bookings.data.length
            ? "لا توجد حجوزات حتى الآن"
            : bookings.data.slice(0, 20).map(b => (
                <article className="border-t py-4 space-y-2" key={b.id}>
                  <strong>
                    #{b.id} · {b.name} ·{" "}
                    <a dir="ltr" href={"tel:" + b.phone}>
                      {b.phone}
                    </a>
                  </strong>
                  <p>
                    <bdi>{b.partyDate}</bdi> · <bdi dir="ltr">{b.slot}</bdi> ·{" "}
                    <b>
                      {
                        {
                          pending: "بانتظار التأكيد",
                          confirmed: "مؤكد",
                          cancelled: "ملغي",
                        }[b.status]
                      }
                    </b>
                  </p>
                  <p>{b.details}</p>
                  <p>
                    الإجمالي {b.total / 100} ريال · العربون {b.deposit / 100}{" "}
                    ريال · المتبقي {(b.total - b.deposit) / 100} ريال
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {b.status === "pending" && (
                      <Button
                        disabled={update.isPending}
                        onClick={() =>
                          update.mutate({ id: b.id, status: "confirmed" })
                        }
                      >
                        تأكيد الحجز
                      </Button>
                    )}
                    {b.status !== "cancelled" && (
                      <Button
                        variant="outline"
                        disabled={update.isPending}
                        onClick={() => {
                          if (
                            confirm(
                              "إلغاء الحجز رقم " +
                                b.id +
                                " وإتاحة الفترة مجددًا؟"
                            )
                          )
                            update.mutate({ id: b.id, status: "cancelled" });
                        }}
                      >
                        إلغاء الحجز
                      </Button>
                    )}
                  </div>
                </article>
              ))}
      {page > 0 && <Button onClick={() => setPage(page - 1)}>السابق</Button>}
      {(bookings.data?.length ?? 0) > 20 && (
        <Button onClick={() => setPage(page + 1)}>التالي</Button>
      )}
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
