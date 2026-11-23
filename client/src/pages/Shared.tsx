import { Link, useRoute } from "wouter";
import { ArrowLeft, Palette } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocale } from "@/contexts/LocaleContext";
import ColorStudio, { Template } from "@/components/ColorStudio";

export default function Shared() {
  const [, params] = useRoute("/share/:token");
  const { isArabic } = useLocale();
  const query = trpc.projects.shared.useQuery({ token: params?.token ?? "" }, { enabled: Boolean(params?.token) });
  if (query.isLoading) return <div className="loading-page">{isArabic ? "جارٍ تحميل اللوحة المشتركة…" : "Loading shared palette…"}</div>;
  if (query.error || !query.data) return <div className="auth-gate"><Palette size={30} /><h1>{isArabic ? "اللوحة غير موجودة" : "Palette not found"}</h1><p>{isArabic ? "قد يكون رابط المشاركة متوقفاً أو لم يعد متاحاً." : "This share link may have been turned off or is no longer available."}</p><Link className="button button-primary" href="/">{isArabic ? "العودة إلى ColorCraft" : "Back to ColorCraft"}</Link></div>;
  return <main className="shared-page"><nav className="topbar"><Link href="/" className="brand"><span className="brand-mark"><i /><i /><i /><i /></span><span>ColorCraft</span></Link><Link href="/" className="nav-link"><ArrowLeft size={14} />{isArabic ? "أنشئ لوحتك" : "Create your own"}</Link></nav><div className="shared-banner"><span className="eyebrow">{isArabic ? "لوحة مشتركة" : "SHARED PALETTE"}</span><h1>{query.data.name}</h1><p>{query.data.description || (isArabic ? "لوحة صُممت داخل ColorCraft." : "A palette crafted in ColorCraft.")}</p></div><ColorStudio initial={{ ...query.data, template: query.data.template as Template }} readOnly /></main>;
}
