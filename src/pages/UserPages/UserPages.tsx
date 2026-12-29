import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ApiError, getAuthToken, walletApi, type WalletData, type WalletTransaction } from "../../services/auth";

type Kind = "deposit" | "withdraw";
type PayoutMethod = "bank" | "instapay" | "wallet";

const format = (value: number) => value.toLocaleString("ar-EG", { maximumFractionDigits: 2 });
const labels: Record<Kind, string> = { deposit: "إضافة رصيد", withdraw: "سحب الرصيد" };
const statusLabels: Record<string, string> = {
  pending: "بانتظار المراجعة",
  completed: "مكتملة",
  rejected: "مرفوضة",
};

function amountOf(transaction: WalletTransaction) {
  return Number(transaction.amount) || 0;
}

export default function WalletSection() {
  const navigate = useNavigate();
  const [wallet, setWallet] = useState<WalletData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [kind, setKind] = useState<Kind>("deposit");
  const [amount, setAmount] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>("instapay");
  const [payoutAccount, setPayoutAccount] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showAll, setShowAll] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  const loadWallet = useCallback(async (page = 1, append = false) => {
    if (page === 1) setLoading(true);
    try {
      const result = await walletApi.index(page);
      setWallet((current) => append && current ? {
        ...result,
        transactions: {
          ...result.transactions,
          data: [...current.transactions.data, ...result.transactions.data],
        },
      } : result);
      setError("");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) {
        navigate("/login", { replace: true, state: { from: "/wallet" } });
        return;
      }
      setError(cause instanceof Error ? cause.message : "تعذر تحميل بيانات المحفظة.");
    } finally {
      if (page === 1) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!getAuthToken()) {
      navigate("/login", { replace: true, state: { from: "/wallet" } });
      return;
    }
    void loadWallet();
  }, [loadWallet, navigate]);

  const transactions = wallet?.transactions.data ?? [];
  const open = (type: Kind) => {
    setKind(type);
    setAmount("");
    setPaymentReference("");
    setReceipt(null);
    setPayoutAccount("");
    setError("");
    setNotice("");
    dialog.current?.showModal();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      setError("اكتب مبلغًا صحيحًا أكبر من صفر.");
      return;
    }
    if (kind === "withdraw" && value > (wallet?.balance ?? 0)) {
      setError("المبلغ أكبر من رصيدك المتاح.");
      return;
    }
    if (kind === "deposit" && (!paymentReference.trim() || !receipt)) {
      setError("أدخل رقم مرجع التحويل وارفع صورة الإيصال.");
      return;
    }
    if (kind === "withdraw" && !payoutAccount.trim()) {
      setError("أدخل رقم الحساب أو المحفظة لاستلام المبلغ.");
      return;
    }

    setSubmitting(true);
    try {
      if (kind === "deposit") {
        const form = new FormData();
        form.append("amount", String(value));
        form.append("payment_reference", paymentReference.trim());
        form.append("receipt", receipt as File);
        await walletApi.deposit(form);
      } else {
        await walletApi.withdraw({ amount: value, payout_method: payoutMethod, payout_account: payoutAccount.trim() });
      }
      dialog.current?.close();
      setShowAll(false);
      setNotice(kind === "deposit" ? "تم إرسال طلب الإيداع، وسيظهر الرصيد بعد مراجعته." : "تم إرسال طلب السحب للمراجعة.");
      await loadWallet();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر إرسال الطلب. حاول مرة أخرى.");
    } finally {
      setSubmitting(false);
    }
  };

  const summary = [
    { icon: "fa-arrow-down", title: "إجمالي الإيداعات المكتملة", value: wallet?.deposits_total ?? 0, unit: "ج.م", hint: "الإيداعات التي تمت الموافقة عليها" },
    { icon: "fa-arrow-up", title: "إجمالي المصروفات المكتملة", value: wallet?.withdrawals_total ?? 0, unit: "ج.م", hint: "طلبات السحب المكتملة" },
    { icon: "fa-star", title: "نقاط المكافآت", value: 0, unit: "نقطة", hint: "اجمع نقاطًا مع نشاطك" },
  ];

  return (
    <>
      {error && !dialog.current?.open && <p className="wallet-feedback is-error" role="alert">{error}</p>}
      {notice && <p className="wallet-feedback is-success" role="status">{notice}</p>}
      <section className="wallet-overview" aria-busy={loading}>
        <div className="wallet-balance">
          <div>
            <span className="wallet-balance__icon"><i className="fa-solid fa-wallet" /></span>
            <span>رصيد المحفظة</span>
          </div>
          <strong>{loading ? "…" : format(wallet?.balance ?? 0)} <small>جنيه</small></strong>
          <p>{loading ? "جارٍ تحديث الرصيد" : "الرصيد المتاح حاليًا"}</p>
          <div className="wallet-balance__actions">
            <button type="button" disabled={loading} onClick={() => open("deposit")}><i className="fa-solid fa-plus" /> إضافة رصيد</button>
            <button type="button" disabled={loading} onClick={() => open("withdraw")}><i className="fa-solid fa-arrow-up" /> سحب الرصيد</button>
          </div>
        </div>
        <div className="wallet-summary">
          {summary.map((item) => (
            <article key={item.title}>
              <i className={`fa-solid ${item.icon}`} />
              <span>{item.title}</span>
              <strong>{loading ? "…" : format(item.value)} <small>{item.unit}</small></strong>
              <small className="wallet-summary__hint">{item.hint}</small>
            </article>
          ))}
        </div>
      </section>

      <section className="user-panel">
        <header className="user-panel__heading">
          <div><h2>آخر المعاملات</h2><p>حركة رصيد المحفظة</p></div>
          {wallet && wallet.transactions.total > 5 && <button type="button" disabled={loading} onClick={() => {
            const nextPage = wallet.transactions.current_page + 1;
            if (nextPage <= wallet.transactions.last_page) {
              setShowAll(true);
              void loadWallet(nextPage, true);
            } else {
              setShowAll((value) => !value);
            }
          }}>{showAll && wallet.transactions.current_page >= wallet.transactions.last_page ? "عرض أقل" : "عرض معاملات أكثر"}</button>}
        </header>
        {loading ? (
          <div className="wallet-empty"><p>جارٍ تحميل المعاملات…</p></div>
        ) : transactions.length === 0 ? (
          <div className="wallet-empty"><span><i className="fa-solid fa-receipt" /></span><strong>لسه مفيش معاملات</strong><p>أي حركة على محفظتك هتظهر هنا.</p></div>
        ) : (
          <ul className="wallet-list">
            {(showAll ? transactions : transactions.slice(0, 5)).map((transaction) => {
              const type: Kind = transaction.type === "deposit" ? "deposit" : "withdraw";
              return <li key={transaction.id}>
                <div><b>{labels[type]}</b><small>{transaction.description} · {new Date(transaction.created_at).toLocaleString("ar-EG")}</small><small className={`wallet-status is-${transaction.status}`}>{statusLabels[transaction.status] ?? transaction.status}</small></div>
                <strong className={type}>{type === "deposit" ? "+" : "−"} {format(amountOf(transaction))} {transaction.currency === "EGP" ? "ج.م" : transaction.currency}</strong>
              </li>;
            })}
          </ul>
        )}
      </section>

      <dialog className="wallet-dialog" ref={dialog} aria-labelledby="wallet-dialog-title">
        <form onSubmit={(event) => void submit(event)} noValidate>
          <h2 id="wallet-dialog-title">{labels[kind]}</h2>
          <label>المبلغ بالجنيه<input type="number" inputMode="decimal" min="1" step="0.01" value={amount} onChange={(event) => { setAmount(event.target.value); setError(""); }} /></label>
          {kind === "deposit" ? <>
            <label>رقم مرجع التحويل<input value={paymentReference} maxLength={160} onChange={(event) => setPaymentReference(event.target.value)} placeholder="رقم العملية أو التحويل" /></label>
            <label>صورة إيصال التحويل<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setReceipt(event.target.files?.[0] ?? null)} /></label>
          </> : <>
            <label>طريقة استلام المبلغ<select value={payoutMethod} onChange={(event) => setPayoutMethod(event.target.value as PayoutMethod)}><option value="instapay">إنستاباي</option><option value="bank">حساب بنكي</option><option value="wallet">محفظة إلكترونية</option></select></label>
            <label>رقم الحساب أو المحفظة<input value={payoutAccount} maxLength={180} onChange={(event) => setPayoutAccount(event.target.value)} placeholder="اكتب الرقم أو بيانات الحساب" /></label>
          </>}
          {error && <p role="alert">{error}</p>}
          <div><button type="submit" disabled={submitting}>{submitting ? "جارٍ الإرسال…" : "تأكيد الطلب"}</button><button type="button" disabled={submitting} onClick={() => dialog.current?.close()}>إلغاء</button></div>
        </form>
      </dialog>
    </>
  );
}
