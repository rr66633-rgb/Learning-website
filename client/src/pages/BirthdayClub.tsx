import { ArrowDown, Home } from "lucide-react";
import { useState } from "react";
import {
  todayInSaudi,
  partySlots,
  flavors,
  birthdayThemes,
  birthdayDecorSizes,
  themeDetails,
  cakeSizes,
  cakeStyles,
  birthdayExtras,
  previewPrices,
  calculateParty,
  type PartySelection,
  type ThemeId,
  type DecorId,
  type CakeId,
  type StyleId,
  type ExtraId,
} from "@shared/birthdayCatalog";
import "./birthdayClub.css";
import { PartyCalendar } from "./PartyCalendar";
import { trpc } from "@/lib/trpc";
const decorText = {
  petit: "خلفية واحدة وطاولة كيك ولوحة اسم",
  signature: "خلفيتان وطاولات عرض ومجسمات الثيم",
  grand: "خلفيات متعددة وطاولات منسقة وركن تصوير",
};
const initial: PartySelection = {
  date: "",
  kids: previewPrices.minKids,
  theme: "alice",
  decor: "none",
  cake: "own",
  style: "classic",
  quantities: {},
};
export default function BirthdayClub() {
  const [en, setEn] = useState(false),
    [s, setS] = useState<PartySelection>(initial),
    [slot, setSlot] = useState(""),
    [flavor, setFlavor] = useState<keyof typeof flavors>("vanilla"),
    [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notify, setNotify] = useState(false);
  const alerts = trpc.party.alerts.useQuery(undefined, { retry: false });
  const booking = trpc.party.reserve.useMutation();
  const utils = trpc.useUtils();
  const availability = trpc.party.availability.useQuery(s.date.slice(0, 7), {
    enabled: !!s.date,
  });
  const unavailable =
    availability.isError ||
    !availability.data ||
    availability.data.some(x => x.date === s.date && x.slot === slot);
  const lang = en ? "en" : "ar";
  const reset = () => {
    setCopied(false);
    booking.reset();
  };
  const tr = (ar: string, english: string) => (en ? english : ar);
  const theme = birthdayThemes.find(t => t.id === s.theme)!;
  const quote = calculateParty(s);
  const money = (n: number) =>
    new Intl.NumberFormat(en ? "en-SA" : "ar-SA", {
      style: "currency",
      currency: "SAR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n / 100);
  const set = <K extends keyof PartySelection>(
    key: K,
    value: PartySelection[K]
  ) => {
    reset();
    setS(old => ({ ...old, [key]: value }));
  };
  const qty = (id: ExtraId, n: number) => {
    reset();
    setS(old => ({ ...old, quantities: { ...old.quantities, [id]: n } }));
  };
  const whatsapp = (id: number) =>
    "https://wa.me/966546653383?text=" +
    encodeURIComponent(
      tr("طلب الحجز رقم ", "Booking request #") +
        id +
        "\n" +
        name.trim() +
        " · " +
        phone +
        "\n" +
        summary()
    );
  const submit = () => {
    const chosen = partySlots.find(t => t === slot);
    if (!chosen || booking.isPending || booking.isSuccess || unavailable)
      return;
    booking.mutate(
      {
        name,
        phone,
        notify: alerts.data === true && notify,
        party: {
          ...s,
          slot: chosen,
          flavor,
        },
        total: quote.total,
      },
      {
        onSuccess: ({ id }) => {
          utils.party.availability.invalidate();
          window.location.assign(whatsapp(id));
        },
        onError: () => {
          utils.party.availability.invalidate();
        },
      }
    );
  };
  const summary = () =>
    [
      "The Birthday Club by Learning Tree — " +
        tr("أرغب في تأكيد طلب الحفلة", "Please confirm my party request"),
      theme[lang],
      tr("عدد الأطفال", "Children") + ": " + s.kids,
      tr("التاريخ المطلوب", "Requested date") + ": " + (s.date || "—"),
      tr("الفترة المطلوبة", "Requested time") + ": " + (slot || "—"),
      tr("الديكور", "Decor") +
        ": " +
        (birthdayDecorSizes.find(d => d.id === s.decor)?.[lang] ??
          tr("بدون", "None")) +
        " / " +
        money(quote.decoration),
      tr("الكيك", "Cake") +
        ": " +
        cakeSizes.find(c => c.id === s.cake)![lang] +
        (s.cake === "own"
          ? ""
          : " / " +
            cakeStyles.find(c => c.id === s.style)![lang] +
            " / " +
            flavors[flavor][lang]) +
        " / " +
        money(quote.cake),
      ...quote.lines.map(
        l =>
          birthdayExtras.find(e => e.id === l.id)![en ? "en" : "ar"] +
          " × " +
          l.quantity +
          " = " +
          money(l.total)
      ),
      tr("الإجمالي التقديري", "Estimated total") + ": " + money(quote.total),
      tr("العربون", "Deposit") + " 30% · " + money(quote.deposit),
      tr("المتبقي", "Balance") + " · " + money(quote.balance),
    ].join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary());
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="bc" dir={en ? "ltr" : "rtl"} lang={en ? "en" : "ar"}>
      <div className="bc-top">
        <span>
          THE BIRTHDAY CLUB <small>BY LEARNING TREE</small>
        </span>
        <a href="/" aria-label={tr("العودة للرئيسية", "Home")} className="p-2">
          <Home size={22} />
        </a>
        <button
          type="button"
          onClick={() => {
            setCopied(false);
            setEn(v => !v);
          }}
        >
          {en ? "العربية" : "English"}
        </button>
      </div>
      <section className="bc-hero">
        <div>
          <p className="bc-kicker">
            {tr(
              "نادي أعياد الميلاد · ليرننغ تري",
              "LEARNING TREE  /  BIRTHDAY CLUB"
            )}
          </p>
          <h1>
            {tr(
              "حفلة أحلام طفلك تبدأ من 975 ريالًا لـ15 طفلًا",
              "Your child’s dream party starts from SAR 975 for 15 children."
            )}
          </h1>
          <p>
            {tr(
              "من الأحد إلى الخميس، بدون وجبات أو ديكور أو كيك.",
              "Sunday–Thursday only, without meals, decoration or cake."
            )}
          </p>
          <a href="#bc-builder">
            {tr("صممي حفلتك", "Build your party")}{" "}
            <ArrowDown aria-hidden="true" size={16} className="inline-block" />
          </a>
        </div>
        <div className="bc-hero-art" aria-hidden="true">
          <div className="bc-theme-photo bc-photo-alice" aria-hidden="true" />
        </div>
      </section>
      <div className="bc-note">
        {tr(
          "الصور مولّدة للتوضيح · يؤكد المركز الموعد بعد مراجعة الطلب",
          "AI-generated styling examples · The center confirms availability after reviewing your request."
        )}
      </div>
      <div id="bc-builder" className="bc-builder">
        <fieldset
          disabled={booking.isPending || booking.isSuccess}
          className="bc-steps"
        >
          <section>
            <header>
              <small>{tr("01 / الضيوف", "01 / THE GUESTS")}</small>
              <h2>{tr("تفاصيل الاحتفال", "Your celebration")}</h2>
            </header>
            <div className="bc-fields">
              <label>
                {tr("عدد الأطفال", "Number of children")}
                <select
                  value={s.kids}
                  onChange={e => {
                    reset();
                    const kids = Number(e.target.value);
                    setS({
                      ...s,
                      kids,
                      quantities: {
                        ...s.quantities,
                        meal:
                          s.quantities.meal === s.kids
                            ? kids
                            : Math.min(kids, s.quantities.meal ?? 0),
                      },
                    });
                  }}
                >
                  {Array.from(
                    {
                      length: previewPrices.maxKids - previewPrices.minKids + 1,
                    },
                    (_, i) => previewPrices.minKids + i
                  ).map(n => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <PartyCalendar
              en={en}
              date={s.date}
              slot={slot}
              choose={(day, time) => {
                set("date", day);
                setSlot(time);
              }}
            />
            <p>
              {tr(
                "ساعتان من الألعاب والأنشطة مع منظّمة · 15 إلى 40 طفلًا",
                "Two hours of hosted activities · 15–40 children"
              )}
            </p>
            <div className="bc-rates">
              {[previewPrices.base, previewPrices.weekend].map((rate, i) => (
                <div key={rate} className={quote.rate === rate ? "active" : ""}>
                  {i
                    ? tr("الجمعة والسبت", "Friday–Saturday")
                    : tr("الأحد إلى الخميس", "Sunday–Thursday")}
                  <strong>
                    {money(rate)} / {tr("طفل", "child")}
                  </strong>
                </div>
              ))}
            </div>
            <p className="bc-muted">
              {tr(
                "بتوقيت السعودية · السعر الأساسي لا يشمل الوجبات أو الديكور أو الكيك.",
                "Saudi local time · Base rate excludes meals, decoration and cake."
              )}
            </p>
            <label className="bc-meals">
              <input
                type="checkbox"
                checked={s.quantities.meal === s.kids}
                onChange={e => qty("meal", e.target.checked ? s.kids : 0)}
              />
              {tr("وجبة وعصير لكل طفل", "Meal and juice for every child")} (+
              {money(previewPrices.extras.meal)} / {tr("طفل", "child")})
            </label>
          </section>
          <section>
            <header>
              <small>{tr("02 / الثيم", "02 / THE WORLD")}</small>
              <h2>{tr("اختاري عالم طفلك", "Choose your world")}</h2>
            </header>
            <div className="bc-theme-grid">
              {birthdayThemes.map(t => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={s.theme === t.id}
                  className={"bc-theme " + (s.theme === t.id ? "selected" : "")}
                  onClick={() => set("theme", t.id as ThemeId)}
                >
                  <div
                    className={"bc-theme-photo bc-photo-" + t.id}
                    aria-hidden="true"
                  />
                  <div className="bc-theme-text">
                    <strong>{t[lang]}</strong>
                    <p>{themeDetails[t.id][en ? "en" : "ar"]}</p>
                    {s.theme === t.id && (
                      <b className="bc-selected">
                        ✓ {tr("اختيارك", "Selected")}
                      </b>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
          <section>
            <header>
              <small>{tr("03 / الديكور", "03 / THE DECOR")}</small>
              <h2>{tr("ثلاثة مستويات للديكور", "Three ways to celebrate")}</h2>
            </header>
            <p className="bc-muted">
              {theme[lang]} ·{" "}
              {tr(
                "تُنسّق الألوان لتناسب الثيم المختار.",
                "Colours are styled to your chosen theme."
              )}
            </p>
            <div className="bc-three">
              {birthdayDecorSizes.map(d => (
                <button
                  type="button"
                  key={d.id}
                  aria-pressed={s.decor === d.id}
                  className={
                    "bc-option " + (s.decor === d.id ? "selected" : "")
                  }
                  onClick={() => set("decor", d.id as DecorId)}
                >
                  <img
                    className="bc-decor-photo"
                    src={`/birthday-club-art/decor-${d.id}.webp`}
                    alt=""
                  />
                  <strong>{d[lang]}</strong>
                  <p>{en ? d.description : decorText[d.id]}</p>
                  <b>{money(previewPrices.decor[s.theme][d.id])}</b>
                </button>
              ))}
            </div>
            <button
              type="button"
              className={
                "bc-option bc-none " + (s.decor === "none" ? "selected" : "")
              }
              aria-pressed={s.decor === "none"}
              onClick={() => set("decor", "none")}
            >
              {tr("بدون ديكور خاص", "No special decor")} · {money(0)}
            </button>
          </section>
          <section>
            <header>
              <small>{tr("04 / الكيك", "04 / THE CAKE")}</small>
              <h2>{tr("اختاري كيكة الاحتفال", "Make a wish")}</h2>
            </header>
            <div className="bc-three bc-cakes">
              {cakeSizes.map(c => (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={s.cake === c.id}
                  className={"bc-option " + (s.cake === c.id ? "selected" : "")}
                  onClick={() => set("cake", c.id as CakeId)}
                >
                  {c.id !== "own" && (
                    <img
                      className="bc-cake-photo"
                      src={`/birthday-club-art/cake-${c.id}.webp`}
                      alt=""
                    />
                  )}
                  <strong>{c[en ? "en" : "ar"]}</strong>
                  <b>{money(previewPrices.cake[c.id])}</b>
                </button>
              ))}
            </div>
            {s.cake !== "own" && (
              <div className="bc-fields">
                <label>
                  {tr("مستوى التزيين", "Cake finish")}
                  <select
                    value={s.style}
                    onChange={e => set("style", e.target.value as StyleId)}
                  >
                    {cakeStyles.map(c => (
                      <option key={c.id} value={c.id}>
                        {c[en ? "en" : "ar"]} +{" "}
                        {money(previewPrices.style[c.id])}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {tr("النكهة", "Flavour")}
                  <select
                    value={flavor}
                    onChange={e => {
                      reset();
                      setFlavor(e.target.value as keyof typeof flavors);
                    }}
                  >
                    {Object.entries(flavors).map(([id, label]) => (
                      <option key={id} value={id}>
                        {label[lang]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
            {s.cake !== "own" &&
              cakeSizes.find(c => c.id === s.cake)!.servings < s.kids && (
                <p className="bc-muted">
                  {tr(
                    "تنبيه: حجم الكيك المختار قد لا يكفي عدد الأطفال.",
                    "Note: selected cake may not serve all children."
                  )}
                </p>
              )}
          </section>
          {(["food", "accessories", "activities"] as const).map(
            (category, i) => (
              <section key={category}>
                <header>
                  <small>
                    0{i + 5} /{" "}
                    {tr(
                      ["الطعام", "الهدايا", "الأنشطة"][i],
                      category.toUpperCase()
                    )}
                  </small>
                  <h2>
                    {category === "food"
                      ? tr("الضيافة", "The treats")
                      : category === "accessories"
                        ? tr("الإكسسوارات والهدايا", "The little details")
                        : tr("الترفيه والإضافات", "Extra magic")}
                  </h2>
                </header>
                {birthdayExtras
                  .filter(e => e.category === category)
                  .map(e => (
                    <div className="bc-extra" key={e.id}>
                      <div>
                        <strong>{e[en ? "en" : "ar"]}</strong>
                        <small>
                          {money(previewPrices.extras[e.id])} /{" "}
                          {e.id === "meal"
                            ? tr("طفل", "child")
                            : e.unit === "item"
                              ? tr("قطعة", "item")
                              : tr("حفلة", "party")}
                        </small>
                      </div>
                      <div className="bc-counter">
                        <button
                          type="button"
                          aria-label={
                            tr("تقليل", "Decrease") + " " + e[en ? "en" : "ar"]
                          }
                          disabled={!s.quantities[e.id]}
                          onClick={() =>
                            qty(
                              e.id,
                              Math.max(0, (s.quantities[e.id] ?? 0) - 1)
                            )
                          }
                        >
                          −
                        </button>
                        <span>{s.quantities[e.id] ?? 0}</span>
                        <button
                          type="button"
                          aria-label={
                            tr("زيادة", "Increase") + " " + e[en ? "en" : "ar"]
                          }
                          disabled={
                            (s.quantities[e.id] ?? 0) >=
                            (e.unit === "event"
                              ? 1
                              : e.id === "meal"
                                ? s.kids
                                : 100)
                          }
                          onClick={() =>
                            qty(e.id, (s.quantities[e.id] ?? 0) + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))}
              </section>
            )
          )}
        </fieldset>
        <aside id="bc-summary" className="bc-summary">
          <p className="bc-kicker">{tr("تقدير التكلفة", "YOUR ESTIMATE")}</p>
          <h2>{tr("ملخص احتفالك", "Your party")}</h2>
          <div
            className={"bc-theme-photo bc-photo-" + s.theme}
            aria-hidden="true"
          />
          <strong>{theme[lang]}</strong>
          <p className="bc-muted">
            <bdi>{s.date || tr("تقدير لأيام الأسبوع", "Weekday estimate")}</bdi>{" "}
            {slot && <bdi dir="ltr"> · {slot}</bdi>} · {s.kids} ×{" "}
            {money(quote.rate)}
          </p>
          {[
            [tr("الاحتفال الأساسي", "Base experience"), quote.base],
            [tr("الديكور", "Decor"), quote.decoration],
            [tr("الكيك", "Cake"), quote.cake],
            [tr("الإضافات", "Extras"), quote.additional],
          ].map(([label, value]) => (
            <div className="bc-line" key={label}>
              <span>{label}</span>
              <b>{money(Number(value))}</b>
            </div>
          ))}
          {quote.lines.map(l => (
            <div key={l.id} className="bc-line bc-muted">
              <small>
                {birthdayExtras.find(e => e.id === l.id)![en ? "en" : "ar"]} ×{" "}
                {l.quantity}
              </small>
              <small>{money(l.total)}</small>
            </div>
          ))}
          <div className="bc-total">
            <small>{tr("الإجمالي التقديري", "Estimated total")}</small>
            <strong>{money(quote.total)}</strong>
          </div>
          <div className="bc-line">
            <span>{tr("عربون الحجز 30٪", "30% booking deposit")}</span>
            <b>{money(quote.deposit)}</b>
          </div>
          <div className="bc-line">
            <span>{tr("المتبقي", "Balance")}</span>
            <b>{money(quote.balance)}</b>
          </div>
          {booking.data ? (
            <div role="status">
              <strong>
                {tr("تم حفظ طلبك رقم ", "Request saved #")}
                {booking.data.id}
              </strong>
              <p>
                {tr(
                  "بانتظار تأكيد المركز. اضغطي إرسال في واتساب لإكمال التواصل.",
                  "Awaiting confirmation. Tap Send in WhatsApp to reach the center."
                )}
              </p>
              <a
                className="bc-cta text-center"
                href={whatsapp(booking.data.id)}
              >
                {tr("فتح واتساب", "Open WhatsApp")}
              </a>
            </div>
          ) : (
            <form
              className="bc-contact"
              onSubmit={e => {
                e.preventDefault();
                submit();
              }}
            >
              <p className="bc-muted">
                {tr(
                  "اختاري يومًا وفترة، ثم احفظي طلبك. يفتح واتساب بعدها لإرسال التفاصيل. يؤكّد المركز الحجز ولا يتم الدفع هنا.",
                  "Pick a date and time. Saving sends a request and opens WhatsApp. The center confirms your booking. No payment here."
                )}
              </p>
              <label>
                {tr("اسم ولي الأمر", "Parent’s name")}
                <input
                  required
                  autoComplete="name"
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </label>
              <label>
                {tr("رقم الجوال", "Mobile number")}
                <input
                  required
                  dir="ltr"
                  autoComplete="tel"
                  type="tel"
                  placeholder="05XXXXXXXX"
                  pattern="(05|[+]?9665)[0-9]{8}"
                  maxLength={13}
                  value={phone}
                  onChange={e => {
                    setNotify(false);
                    setPhone(
                      e.target.value
                        .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 1632))
                        .replace(/[\s-]/g, "")
                    );
                  }}
                />
              </label>
              {alerts.data && (
                <label
                  style={{ display: "flex", alignItems: "center", gap: 8 }}
                >
                  <input
                    type="checkbox"
                    style={{ width: "auto" }}
                    checked={notify}
                    onChange={e => setNotify(e.target.checked)}
                  />
                  {tr(
                    "أوافق على استقبال رسالتين من شجرة التعلم عبر واتساب على هذا الرقم عند استلام الطلب وعند تأكيد الحجز (اختياري).",
                    "I agree to receive WhatsApp updates in Arabic from Learning Tree at this number when my request is received and when my booking is confirmed (optional)."
                  )}
                </label>
              )}
              {s.date && slot && unavailable && (
                <p role="alert">
                  {tr(
                    "الفترة غير متاحة، اختاري فترة أخرى.",
                    "Please choose another available slot."
                  )}
                </p>
              )}
              <button
                className="bc-cta"
                type="submit"
                disabled={
                  booking.isPending ||
                  !slot ||
                  !s.date ||
                  unavailable ||
                  s.date < todayInSaudi() ||
                  name.trim().length < 2 ||
                  !/^(?:05|\+?9665)\d{8}$/.test(phone)
                }
              >
                {booking.isPending
                  ? tr("جارٍ الحفظ…", "Saving…")
                  : tr("حفظ الطلب وفتح واتساب", "Save & open WhatsApp")}
              </button>
              {booking.isError && (
                <p role="alert">
                  {booking.error.data?.code === "CONFLICT"
                    ? tr(
                        "حُجزت الفترة أو انتهت، اختاري موعدًا آخر.",
                        "This slot is taken or has passed. Choose another."
                      )
                    : tr(
                        "تعذّر التحقق من حفظ الطلب. راجعي البيانات أو تواصلي مع المركز.",
                        "Could not verify your request. Check your details or contact the center."
                      )}
                </p>
              )}
            </form>
          )}
          <button type="button" className="bc-copy" onClick={copy}>
            {copied
              ? tr("تم النسخ", "Copied")
              : tr("نسخ تفاصيل الحفلة", "Copy party details")}
          </button>
          <details>
            <summary>
              {tr("عرض التفاصيل للنسخ اليدوي", "View details for manual copy")}
            </summary>
            <textarea readOnly value={summary()} rows={8} />
          </details>
        </aside>
      </div>
      <a href="#bc-summary" className="bc-mobile-total">
        <span>
          {tr("الإجمالي التقديري", "Estimated total")}
          <strong>{money(quote.total)}</strong>
        </span>
        <b>
          {tr("عرض الملخص", "Review quote")}{" "}
          <ArrowDown aria-hidden="true" size={16} className="inline-block" />
        </b>
      </a>
    </div>
  );
}
