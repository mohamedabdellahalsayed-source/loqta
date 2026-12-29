import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { apiAssetUrl, authApi, getAuthUser, marketplaceApi, saveAuthUser, type AuthUser, type PublicProfileData } from "../../services/auth";
import "./Profile.css";

const num = (n: number) => n.toLocaleString("ar-EG");
export function Profile() {
  const { id } = useParams<{ id: string }>();
  const [account, setAccount] = useState(getAuthUser);
  const [publicProfile, setPublicProfile] = useState<PublicProfileData | null>(null);
  const [publicError, setPublicError] = useState("");
  useEffect(() => {
    const syncAccount = () => setAccount(getAuthUser());
    window.addEventListener("laqd:auth-changed", syncAccount);
    window.addEventListener("storage", syncAccount);
    return () => {
      window.removeEventListener("laqd:auth-changed", syncAccount);
      window.removeEventListener("storage", syncAccount);
    };
  }, []);
  const ownProfile = Boolean(account && id && String(account.id) === id);
  useEffect(() => {
    if (!id || ownProfile) return;
    let active = true;
    setPublicProfile(null);
    setPublicError("");
    marketplaceApi.publicProfile(id).then((profile) => {
      if (active) setPublicProfile(profile);
    }).catch((error: unknown) => {
      if (active) setPublicError(error instanceof Error ? error.message : "\u062a\u0639\u0630\u0631 \u062a\u062d\u0645\u064a\u0644 \u0627\u0644\u0645\u0644\u0641.");
    });
    return () => { active = false; };
  }, [id, ownProfile]);
  if (ownProfile && account) return <AccountProfile user={account} />;
  if (publicError) return <main className="pf" dir="rtl"><p role="alert">{publicError}</p><Link to="/">العودة للرئيسية</Link></main>;
  if (!publicProfile) return <main className="pf" dir="rtl"><p>جاري تحميل الملف...</p></main>;
  return <PublicSellerProfile profile={publicProfile} />;
}

function Crumbs({ current }: { current: string }) {
  return (
    <nav className="pf-crumbs" aria-label="مسار الصفحة">
      <Link to="/">الرئيسية</Link>
      <i className="fa-solid fa-chevron-left" aria-hidden="true" />
      <span>{current}</span>
    </nav>
  );
}

function Bar({ label, value, total }: { label: string; value: number; total: number }) {
  return (
    <div className="pf-bar">
      <span>{label}</span>
      <div><i style={{ width: `${total ? (value / total) * 100 : 0}%` }} /></div>
      <b>{num(value)}</b>
    </div>
  );
}

function AccountProfile({ user }: { user: AuthUser }) {
  const [profileUser, setProfileUser] = useState(user);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const avatarInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let active = true;
    authApi.me().then((freshUser) => {
      if (!active) return;
      setProfileUser(freshUser);
      saveAuthUser(freshUser);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [user.id]);

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setAvatarError("اختار ملف صورة صالح.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setAvatarError("حجم الصورة لازم يكون 5 ميجابايت أو أقل.");
      return;
    }
    setAvatarError("");
    setUploadingAvatar(true);
    try {
      const updatedUser = await authApi.uploadAvatar(file);
      setProfileUser(updatedUser);
      saveAuthUser(updatedUser);
    } catch (error) {
      setAvatarError(error instanceof Error ? error.message : "تعذر رفع الصورة. حاول مرة أخرى.");
    } finally {
      setUploadingAvatar(false);
    }
  }

  const type = profileUser.account_type === "company" ? "حساب شركة" : "حساب فردي";
  const details: [string, string | null | undefined, string][] = [
    ["البريد الإلكتروني", profileUser.email, "fa-envelope"],
    ["رقم الهاتف", profileUser.phone, "fa-phone"],
    ["نوع الحساب", type, "fa-user-tag"],
    ["الموقع", profileUser.location, "fa-location-dot"],
  ];
  const done = details.filter(([, value]) => value).length;
  const percent = Math.round((done / details.length) * 100);
  const links = [
    ["/profile/invoices", "fa-receipt", "الفواتير والمدفوعات", "راجع عمليات الدفع السابقة"],
    ...(profileUser.account_type === "company"
      ? []
      : [["/profile/business", "fa-building", "تحويل إلى حساب شركة", "اعرض نشاطك التجاري على لقطة"]]),
  ];

  return (
    <main className="pf" dir="rtl">
      <Crumbs current="ملفي الشخصي" />
      <section className="pf-hero">
        <div className="pf-cover" />
        <div className="pf-identity">
          <div className="pf-avatar-wrap">
            <button className="pf-avatar" type="button" onClick={() => avatarInput.current?.click()} disabled={uploadingAvatar} aria-label="تغيير الصورة الشخصية">
              {profileUser.avatar_url ? <img src={profileUser.avatar_url} alt="الصورة الشخصية" /> : profileUser.name.trim().charAt(0)}
              <span className="pf-avatar-edit"><i className={`fa-solid ${uploadingAvatar ? "fa-spinner fa-spin" : "fa-camera"}`} aria-hidden="true" /></span>
            </button>
            <input ref={avatarInput} className="pf-avatar-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleAvatarChange} aria-label="اختيار صورة شخصية" />
          </div>
          <div className="pf-name">
            <h1>{profileUser.name}</h1>
            <p>{type}</p>
            <small className="pf-avatar-hint">اضغط على الصورة لتغييرها</small>
            {avatarError && <small className="pf-avatar-error" role="alert">{avatarError}</small>}
          </div>
        </div>
      </section>

      <section className="pf-panel">
        <header className="pf-head">
          <h2>اكتمال الحساب</h2>
          <strong>{num(percent)}٪</strong>
        </header>
        <Bar label="البيانات" value={done} total={details.length} />
      </section>

      <section className="pf-panel">
        <h2>بيانات الحساب</h2>
        <dl className="pf-details">
          {details.map(([label, value, icon]) => (
            <div key={label}>
              <dt><i className={`fa-solid ${icon}`} aria-hidden="true" /> {label}</dt>
              <dd>{value || "لم تتم إضافته"}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="pf-links">
        {links.map(([to, icon, title, hint]) => (
          <Link key={to} to={to} className="pf-panel">
            <i className={`fa-solid ${icon}`} aria-hidden="true" />
            <span><strong>{title}</strong><small>{hint}</small></span>
          </Link>
        ))}
      </section>
    </main>
  );
}


function PublicSellerProfile({ profile }: { profile: PublicProfileData }) {
  return (
    <main className="pf" dir="rtl">
      <Crumbs current={String.fromCodePoint(0x645,0x644,0x641,0x20,0x627,0x644,0x645,0x639,0x644,0x646)} />
      <section className="pf-hero">
        <div className="pf-cover" />
        <div className="pf-identity">
          <div className="pf-avatar-wrap"><div className="pf-avatar" aria-hidden="true">{profile.name.trim().charAt(0)}</div></div>
          <div className="pf-name">
            <h1>{profile.name} {profile.verified && <i className="fa-solid fa-circle-check" aria-label={String.fromCodePoint(0x645,0x639,0x644,0x646,0x20,0x645,0x648,0x62b,0x642)} />}</h1>
            <p>{profile.location || String.fromCodePoint(0x645,0x635,0x631)}</p>
            {profile.about && <p>{profile.about}</p>}
            <small>{String.fromCodePoint(0x639,0x636,0x648,0x20,0x645,0x646,0x630)} {profile.member_since ? new Date(profile.member_since).toLocaleDateString("ar-EG") : String.fromCodePoint(0x63a,0x64a,0x631,0x20,0x645,0x639,0x631,0x648,0x641)}</small>
          </div>
        </div>
      </section>
      <section className="pf-panel">
        <h2>{String.fromCodePoint(0x625,0x639,0x644,0x627,0x646,0x627,0x62a,0x20,0x627,0x644,0x645,0x639,0x644,0x646)} ({num(profile.listings.total)})</h2>
        {profile.listings.data.length ? <div className="public-profile-listings">
          {profile.listings.data.map((item) => <Link className="public-profile-listing" to={"/listings/" + item.id} key={item.id}>
            {apiAssetUrl(item.image) ? <img src={apiAssetUrl(item.image)!} alt="" loading="lazy" /> : <span className="public-profile-listing__empty"><i className="fa-regular fa-image" /></span>}
            <strong>{item.title}</strong><b>{num(item.price)} {item.currency === "EGP" ? String.fromCodePoint(0x62c,0x2e,0x645) : item.currency}</b>
          </Link>)}
        </div> : <p>{String.fromCodePoint(0x644,0x627,0x20,0x62a,0x648,0x62c,0x62f,0x20,0x625,0x639,0x644,0x627,0x646,0x627,0x62a,0x20,0x646,0x634,0x637,0x629,0x20,0x62d,0x627,0x644,0x64a,0x627,0x2e)}</p>}
      </section>
    </main>
  );
}
