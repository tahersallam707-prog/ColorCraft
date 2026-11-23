import { ExternalLink, LogOut, UserRound } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocale } from "@/contexts/LocaleContext";

export default function Account() {
  const { user, loading, logout } = useAuth();
  const { isArabic } = useLocale();
  if (loading) return <div className="loading-page">{isArabic ? "جارٍ تحميل الحساب…" : "Loading account…"}</div>;
  if (!user) return <div className="auth-gate"><UserRound size={30} /><h1>{isArabic ? "سجّل الدخول أولاً" : "Sign in first"}</h1><Link className="button button-primary" href="/">{isArabic ? "العودة إلى ColorCraft" : "Back to ColorCraft"}</Link></div>;
  const accountCenter = window.__MANUS_CONFIG__?.oauthPortalUrl || "https://manus.ai";
  return <main className="account-page"><nav className="topbar"><Link href="/" className="brand"><span className="brand-mark"><i /><i /><i /><i /></span><span>ColorCraft</span></Link><Link href="/dashboard" className="nav-link">{isArabic ? "مساحتي" : "Workspace"}</Link></nav><section className="account-card"><div className="account-icon"><UserRound size={23} /></div><span className="eyebrow">{isArabic ? "الحساب" : "ACCOUNT"}</span><h1>{isArabic ? "إدارة حسابك" : "Manage your account"}</h1><p>{isArabic ? "يتم تأمين الدخول وإنشاء الحساب واستعادة الوصول عبر حساب Manus المتصل، من دون تخزين كلمات مرور داخل ColorCraft." : "Sign-in, account creation and access recovery are handled by your connected Manus account. ColorCraft never stores a second password."}</p><div className="account-details"><strong>{user.name || (isArabic ? "مستخدم ColorCraft" : "ColorCraft user")}</strong><span>{user.email || user.openId}</span><small>{user.role === "admin" ? "Admin" : "User"}</small></div><div className="account-actions"><a className="button button-primary" href={accountCenter} target="_blank" rel="noreferrer"><ExternalLink size={16} />{isArabic ? "فتح مركز الحساب" : "Open account center"}</a><button className="button button-soft" onClick={logout}><LogOut size={16} />{isArabic ? "تسجيل الخروج" : "Sign out"}</button></div></section></main>;
}
