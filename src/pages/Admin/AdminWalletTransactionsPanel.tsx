import { useCallback, useEffect, useState } from "react";
import {
  adminApi,
  downloadAdminWalletReceipt,
  type AdminWalletTransaction,
} from "../../services/auth";
import "./AdminWalletTransactionsPanel.css";

type Status = "pending" | "completed" | "rejected";
const tabs: { id: Status; label: string }[] = [
  { id: "pending", label: "بانتظار المراجعة" },
  { id: "completed", label: "مكتملة" },
  { id: "rejected", label: "مرفوضة" },
];
const format = (amount: number | string) => Number(amount).toLocaleString("ar-EG", { maximumFractionDigits: 2 });

export function AdminWalletTransactionsPanel() {
  const [status, setStatus] = useState<Status>("pending");
  const [transactions, setTransactions] = useState<AdminWalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async (nextStatus: Status) => {
    setLoading(true);
    setError("");
    try {
      setTransactions(await adminApi.walletTransactions(nextStatus));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحميل معاملات المحفظة.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(status); }, [load, status]);

  async function review(transaction: AdminWalletTransaction, nextStatus: "completed" | "rejected") {
    const verb = nextStatus === "completed" ? "اعتماد" : "رفض";
    if (!window.confirm(`هل تريد ${verb} طلب ${transaction.type === "deposit" ? "الإيداع" : "السحب"} للمستخدم ${transaction.user_name}؟`)) return;
    setBusyId(transaction.id);
    setError("");
    setNotice("");
    try {
      await adminApi.reviewWalletTransaction(transaction.id, nextStatus);
      setNotice(nextStatus === "completed" ? "تم اعتماد المعاملة وتحديث رصيد المحفظة." : "تم رفض المعاملة وتحديث الرصيد حسب نوع الطلب.");
      await load(status);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث المعاملة.");
    } finally {
      setBusyId(null);
    }
  }

  async function openReceipt(transaction: AdminWalletTransaction) {
    try {
      const blob = await downloadAdminWalletReceipt(transaction.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `wallet-receipt-${transaction.id}`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحميل الإيصال.");
    }
  }

  return (
    <section className="admin-wallet" aria-busy={loading}>
      <header className="admin-wallet__header">
        <div><p>إدارة الرصيد</p><h2>معاملات المحفظة</h2><span>راجع طلبات الإيداع والسحب وحدّث حالتها.</span></div>
        <button type="button" onClick={() => void load(status)} disabled={loading}><i className={`fa-solid fa-rotate${loading ? " fa-spin" : ""}`} /> تحديث</button>
      </header>
      <nav className="admin-wallet__tabs" aria-label="حالة المعاملات">
        {tabs.map((tab) => <button type="button" key={tab.id} className={status === tab.id ? "is-active" : ""} aria-pressed={status === tab.id} onClick={() => { setNotice(""); setStatus(tab.id); }}>{tab.label}</button>)}
      </nav>
      {notice && <p className="admin-wallet__notice" role="status">{notice}</p>}
      {error && <p className="admin-wallet__error" role="alert">{error}</p>}
      {loading ? <p className="admin-wallet__empty">جارٍ تحميل المعاملات…</p> : transactions.length === 0 ? <p className="admin-wallet__empty">لا توجد معاملات {tabs.find((tab) => tab.id === status)?.label}.</p> : (
        <div className="admin-wallet__list">
          {transactions.map((transaction) => <article className="admin-wallet-card" key={transaction.id}>
            <div className={`admin-wallet-card__icon is-${transaction.type}`}><i className={`fa-solid ${transaction.type === "deposit" ? "fa-arrow-down" : "fa-arrow-up"}`} /></div>
            <div className="admin-wallet-card__main">
              <div className="admin-wallet-card__title"><h3>{transaction.type === "deposit" ? "طلب إيداع" : "طلب سحب"}</h3><span className={`is-${transaction.status}`}>{tabs.find((tab) => tab.id === transaction.status)?.label ?? transaction.status}</span></div>
              <strong className="admin-wallet-card__amount">{format(transaction.amount)} ج.م</strong>
              <div className="admin-wallet-card__details">
                <span><b>المستخدم:</b> {transaction.user_name}</span>
                <span><b>البريد:</b> {transaction.user_email || "—"}</span>
                {transaction.user_phone && <span><b>الهاتف:</b> {transaction.user_phone}</span>}
                {transaction.type === "deposit" && <span><b>مرجع التحويل:</b> {transaction.payment_reference || "—"}</span>}
                {transaction.type === "withdrawal" && <><span><b>طريقة السحب:</b> {transaction.payout_method || "—"}</span><span><b>بيانات الاستلام:</b> {transaction.payout_details || "—"}</span></>}
                <span><b>تاريخ الطلب:</b> {new Date(transaction.created_at).toLocaleString("ar-EG")}</span>
              </div>
            </div>
            <div className="admin-wallet-card__actions">
              {transaction.receipt_path && <button type="button" className="is-receipt" onClick={() => void openReceipt(transaction)}><i className="fa-solid fa-file-arrow-down" /> إيصال التحويل</button>}
              {transaction.status === "pending" && <>
                <button type="button" className="is-approve" disabled={busyId === transaction.id} onClick={() => void review(transaction, "completed")}>{busyId === transaction.id ? "جارٍ الحفظ…" : "اعتماد"}</button>
                <button type="button" className="is-reject" disabled={busyId === transaction.id} onClick={() => void review(transaction, "rejected")}>رفض</button>
              </>}
            </div>
          </article>)}
        </div>
      )}
    </section>
  );
}
