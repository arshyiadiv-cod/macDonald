import { useMemo, useState } from "react";
import "./App.css";

const SERVICE_RATE = 0.03;

const COUPONS = {
  gold: { type: "percent", value: 0.15, label: "تخفیف ۱۵٪" },
};

const PRODUCTS = [
  { id: 1, title: "همبرگر معمولی", price: 8000, emoji: "🍔" },
  { id: 2, title: "همبرگر مخصوص", price: 10000, emoji: "🍔" },
  { id: 3, title: "همبرگر معمولی با قارچ و پنیر", price: 10000, emoji: "🍄" },
  { id: 4, title: "همبرگر مخصوص قارچ و پنیر", price: 20000, emoji: "🧀" },
  { id: 5, title: "سیب زمینی سرخ کرده ویژه", price: 25000, emoji: "🍟" },
  { id: 6, title: "سیب زمینی سرخ کرده", price: 10000, emoji: "🍟" },
  { id: 7, title: "نوشابه", price: 5000, emoji: "🥤" },
];

function formatToman(n) {
  const safe = Number.isFinite(n) ? Math.round(n) : 0;
  return safe.toLocaleString("fa-IR");
}

export default function App() {
  const [cart, setCart] = useState(() => {
    return Object.fromEntries(PRODUCTS.map((p) => [p.id, 0]));
  });

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState("");

  const subtotal = useMemo(() => {
    return PRODUCTS.reduce((sum, p) => sum + p.price * (cart[p.id] ?? 0), 0);
  }, [cart]);

  const serviceFee = useMemo(() => Math.round(subtotal * SERVICE_RATE), [subtotal]);

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;
    const c = COUPONS[appliedCoupon];
    if (!c) return 0;

    if (c.type === "percent") return Math.round(subtotal * c.value);
    return 0;
  }, [appliedCoupon, subtotal]);

  const payable = Math.max(0, subtotal + serviceFee - discount);
  const hasAnyItem = subtotal > 0;

  function inc(id) {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }

  function dec(id) {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) - 1);
      return { ...prev, [id]: next };
    });
  }

  function toggleCoupon() {
    const code = couponInput.trim().toLowerCase();

    if (appliedCoupon) {
      setAppliedCoupon("");
      setCouponMsg("کد تخفیف حذف شد.");
      return;
    }

    if (!code) {
      setCouponMsg("کد تخفیف را وارد کنید.");
      return;
    }

    if (COUPONS[code]) {
      setAppliedCoupon(code);
      setCouponMsg(`کد "${code}" اعمال شد (${COUPONS[code].label}).`);
    } else {
      setCouponMsg("این کد معتبر نیست.");
    }
  }

  return (
    <div className="page">
      <div className="shell">
        <aside className="panel panel--summary">
          <div className="summaryRows">
            <div className="row">
              <span className="rowLabel">جمع کل سفارشات:</span>
              <span className="rowValue">{formatToman(subtotal)} تومان</span>
            </div>

            <div className="row">
              <span className="rowLabel">حق سرویس و کارمزد:</span>
              <span className="rowValue">{formatToman(serviceFee)} تومان</span>
            </div>

            <div className="row">
              <span className="rowLabel">تخفیف:</span>
              <span className="rowValue">{formatToman(discount)} تومان</span>
            </div>
          </div>

          <div className="couponBox">
            <button
              className={`couponBtn ${appliedCoupon ? "isApplied" : ""}`}
              onClick={toggleCoupon}
              title={appliedCoupon ? "حذف کد" : "اعمال کد"}
              aria-label={appliedCoupon ? "حذف کد" : "اعمال کد"}
            >
              ✓
            </button>

            <input
              className="couponInput"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="کد تخفیف"
              disabled={!!appliedCoupon}
            />
          </div>

          {couponMsg && <div className="couponMsg">{couponMsg}</div>}

          <div className="payableBox">
            <span className="payableLabel">مبلغ قابل پرداخت:</span>
            <span className="payableAmount">{formatToman(payable)} تومان</span>
          </div>

          <button className="orderBtn" disabled={!hasAnyItem}>
            ثبت سفارش
          </button>
        </aside>

        <main className="panel panel--menu">
          <div className="menuHeader">رستوران مک دونالد شعبه تهران</div>

          <div className="menuList">
            {PRODUCTS.map((p) => {
              const qty = cart[p.id] ?? 0;
              const lineTotal = p.price * qty;

              return (
                <div className="card" key={p.id}>
                  <div className="cardInfo">
                    <div className="cardTitle">{p.title}</div>

                    <div className="cardUnitPrice">
                      {formatToman(p.price)} تومان
                    </div>

                    <div className="cardBottom">
                      <div className="cardLineTotal">
                        {formatToman(lineTotal)} تومان
                      </div>

                      <div className="qty">
                        <button
                          className="qtyBtn"
                          onClick={() => dec(p.id)}
                          disabled={qty === 0}
                          aria-label="کم کردن"
                          title="کم کردن"
                        >
                          -
                        </button>

                        <div className="qtyNum">{qty}</div>

                        <button
                          className="qtyBtn"
                          onClick={() => inc(p.id)}
                          aria-label="زیاد کردن"
                          title="زیاد کردن"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="thumb" aria-hidden="true">
                    <span className="thumbEmoji">{p.emoji}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {!hasAnyItem && (
            <div className="emptyHint">سبد خرید خالی است. از منو انتخاب کنید.</div>
          )}
        </main>
      </div>
    </div>
  );
}
