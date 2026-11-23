import { Link } from "wouter";
import { ArrowUpLeft, LogIn, Moon, Sparkles } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import ColorStudio from "@/components/ColorStudio";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocale } from "@/contexts/LocaleContext";

export default function Home() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isArabic, toggleLocale } = useLocale();
  return <main className="page-root"><nav className="topbar"><Link href="/" className="brand"><span className="brand-mark"><i /><i /><i /><i /></span><span>ColorCraft</span></Link><div className="topbar-actions"><button className="theme-toggle" onClick={toggleLocale} aria-label="Toggle language">{isArabic ? "EN" : "ع"}</button>{user ? <Link href="/dashboard" className="nav-link">{user.name ? (user.name.split(" ")[0]) : (isArabic ? "مساحتي" : "Dashboard")}<ArrowUpLeft size={14} /></Link> : <button className="nav-link" onClick={() => startLogin()}><LogIn size={15} />{isArabic ? "تسجيل الدخول" : "Sign in"}</button>}{user && <Link href="/account" className="nav-link">{isArabic ? "الحساب" : "Account"}</Link>}<button className="theme-toggle" onClick={() => toggleTheme?.()} aria-label="Toggle theme"><Moon size={16} /><span>{theme === "dark" ? (isArabic ? "فاتح" : "Light") : (isArabic ? "داكن" : "Dark")}</span></button></div></nav><ColorStudio /><section className="feature-strip"><div><span className="feature-icon"><Sparkles size={18} /></span><strong>{isArabic ? "من اللوحة إلى المنتج" : "From palette to product"}</strong><p>{isArabic ? "اتخذ قرارات لونية واثقة ضمن سياق حقيقي، لا بالتخمين." : "Make confident color decisions with context, not guesswork."}</p></div><div><span className="feature-number">01</span><strong>{isArabic ? "اختر اللون المحوري" : "Choose your anchor"}</strong><p>{isArabic ? "اضبط الإضاءة والتشبع والشفافية والصيغ." : "Fine-tune lightness, saturation, opacity and formats."}</p></div><div><span className="feature-number">02</span><strong>{isArabic ? "جرّب النظام" : "Try the system"}</strong><p>{isArabic ? "عاين ألوانك داخل الواجهة التي تهمك." : "Preview your colors in the interface that matters."}</p></div><div><span className="feature-number">03</span><strong>{isArabic ? "احفظ الاتجاه" : "Save the direction"}</strong><p>{isArabic ? "نظّم اللوحات وشارك رابطاً للقراءة فقط." : "Keep palettes organized and share a read-only link."}</p></div></section></main>;
}
