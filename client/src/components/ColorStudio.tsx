import { useMemo, useState } from "react";
import { Check, Clipboard, Download, ExternalLink, Layers3, LockKeyhole, RefreshCw, Save, Sparkles, Store, SunMedium } from "lucide-react";
import { formatHsl, formatRgb, generatePalette, hexToRgb, normalizeHex, parseHsl, parseRgb, rgba, rgbToHsl, adjustColor } from "@/lib/color";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocale } from "@/contexts/LocaleContext";

export type Template = "login" | "landing" | "dashboard" | "store";
export type StudioDraft = {
  name: string;
  description?: string | null;
  template: Template;
  primaryColor: string;
  opacity: number;
  palette: string[];
  elements: Record<string, string>;
};

type Props = {
  initial?: Partial<StudioDraft>;
  readOnly?: boolean;
  onSave?: (draft: StudioDraft) => Promise<void>;
  onShare?: (enabled: boolean) => Promise<string | null>;
  labels?: { title?: string; save?: string; shared?: string };
};

const defaultElements = { action: "#7257FF", surface: "#FFFFFF", background: "#F4F3FF", text: "#1B1734", accent: "#FFB454" };
const templateLabels: Record<Template, { ar: string; en: string; icon: typeof Layers3 }> = {
  login: { ar: "تسجيل الدخول", en: "Login", icon: LockKeyhole },
  landing: { ar: "صفحة رئيسية", en: "Landing", icon: Sparkles },
  dashboard: { ar: "لوحة تحكم", en: "Dashboard", icon: Layers3 },
  store: { ar: "متجر", en: "Store", icon: Store },
};

const elementLabels: Record<string, { ar: string; en: string }> = {
  action: { ar: "الأزرار والإجراء", en: "Action buttons" },
  surface: { ar: "السطح والبطاقات", en: "Surface & cards" },
  background: { ar: "خلفية الصفحة", en: "Page background" },
  text: { ar: "النص الأساسي", en: "Primary text" },
  accent: { ar: "لون إبراز", en: "Accent" },
};

function download(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}

export default function ColorStudio({ initial, readOnly = false, onSave, onShare, labels }: Props) {
  const { toggleTheme } = useTheme();
  const { isArabic, toggleLocale } = useLocale();
  const [primary, setPrimary] = useState(normalizeHex(initial?.primaryColor ?? "#7257FF") ?? "#7257FF");
  const [palette, setPalette] = useState(initial?.palette?.length ? initial.palette : generatePalette(primary));
  const [template, setTemplate] = useState<Template>(initial?.template ?? "login");
  const [name, setName] = useState(initial?.name ?? (isArabic ? "لوحة جديدة" : "Untitled palette"));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [elements, setElements] = useState<Record<string, string>>({ ...defaultElements, ...(initial?.elements ?? {}), action: initial?.elements?.action ?? primary });
  const [selectedElement, setSelectedElement] = useState("action");
  const [opacity, setOpacity] = useState(initial?.opacity ?? 100);
  const [saturation, setSaturation] = useState(rgbToHsl(hexToRgb(primary)).s);
  const [lightness, setLightness] = useState(rgbToHsl(hexToRgb(primary)).l);
  const [format, setFormat] = useState<"HEX" | "RGB" | "HSL">("HEX");
  const [notice, setNotice] = useState("");
  const [sharing, setSharing] = useState(false);
  const displayColor = adjustColor(primary, saturation, lightness);
  const activeColor = elements[selectedElement] ?? displayColor;
  const title = isArabic ? "استوديو الألوان" : "Color studio";

  const setPrimaryColor = (value: string) => {
    const next = normalizeHex(value);
    if (!next) return;
    const nextHsl = rgbToHsl(hexToRgb(next));
    setPrimary(next);
    setSaturation(nextHsl.s);
    setLightness(nextHsl.l);
    setElements(current => ({ ...current, action: next }));
    setPalette(generatePalette(next));
  };

  const updateLightness = (value: number) => { setLightness(value); setElements(current => ({ ...current, action: adjustColor(primary, saturation, value) })); };
  const updateSaturation = (value: number) => { setSaturation(value); setElements(current => ({ ...current, action: adjustColor(primary, value, lightness) })); };

  const copy = async (value: string, message?: string) => {
    await navigator.clipboard?.writeText(value);
    setNotice(message ?? (isArabic ? "تم النسخ" : "Copied to clipboard"));
    window.setTimeout(() => setNotice(""), 1800);
  };

  const draft: StudioDraft = useMemo(() => ({ name: name.trim() || (isArabic ? "لوحة جديدة" : "Untitled palette"), description, template, primaryColor: displayColor, opacity, palette, elements }), [name, description, template, displayColor, opacity, palette, elements, isArabic]);

  const handleSave = async () => { if (!onSave) return; try { await onSave(draft); setNotice(isArabic ? "تم حفظ اللوحة" : "Palette saved"); } catch { setNotice(isArabic ? "تعذر الحفظ، حاول مرة أخرى" : "Could not save. Try again."); } window.setTimeout(() => setNotice(""), 2200); };
  const handleShare = async () => { if (!onShare) return; setSharing(true); try { const token = await onShare(true); if (token) await copy(`${window.location.origin}/share/${token}`, isArabic ? "تم نسخ رابط المشاركة" : "Share link copied"); } catch { setNotice(isArabic ? "تعذر إنشاء رابط المشاركة" : "Could not create a share link"); } finally { setSharing(false); } };
  const pageBg = elements.background || "#F4F3FF";
  const surface = elements.surface || "#FFFFFF";
  const action = elements.action || displayColor;
  const text = elements.text || "#1B1734";
  const accent = elements.accent || "#FFB454";

  return <div className="studio-shell" dir={isArabic ? "rtl" : "ltr"}>
    <header className="studio-header">
      <div className="studio-heading"><div className="eyebrow">{isArabic ? "مختبر بصري للمصممين" : "VISUAL LAB FOR DESIGNERS"}</div><h1>{labels?.title ?? title}</h1><p>{isArabic ? "ابنِ نظام ألوان متناسقاً، وجرّبه على واجهتك قبل أن تبدأ التنفيذ." : "Build a balanced color system and try it on your interface before you ship."}</p></div>
      <div className="header-actions"><button className="icon-button" onClick={toggleLocale} aria-label="Toggle language">{isArabic ? "EN" : "ع"}</button><button className="icon-button" onClick={() => toggleTheme?.()} aria-label="Toggle theme"><SunMedium size={17} /></button>{onSave && !readOnly && <button className="button button-primary" onClick={handleSave}><Save size={16} />{labels?.save ?? (isArabic ? "حفظ اللوحة" : "Save palette")}</button>}</div>
    </header>
    <div className="studio-grid">
      <aside className="control-panel">
        <div className="panel-title-row"><div><span className="kicker">01</span><h2>{isArabic ? "اللون المحوري" : "Anchor color"}</h2></div><button className="text-button" onClick={() => { const next = `#${Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0")}`; setPrimaryColor(next); }}>{isArabic ? "مفاجأة" : "Surprise me"}<RefreshCw size={14} /></button></div>
        <div className="anchor-card" style={{ background: `linear-gradient(135deg, ${displayColor}, ${rgba(displayColor, .7)})` }}><div className="anchor-color-dot" /><div><strong>{displayColor}</strong><small>{isArabic ? "اللون المعروض" : "Current output"}</small></div></div>
        <label className="field-label">{isArabic ? "اختر لوناً" : "Pick a color"}<input className="color-picker" type="color" value={primary} onChange={event => setPrimaryColor(event.target.value)} /></label>
        <div className="input-with-prefix"><span>#</span><input value={primary.slice(1)} maxLength={6} onChange={event => setPrimaryColor(`#${event.target.value}`)} /></div>
        <div className="format-tabs">{(["HEX", "RGB", "HSL"] as const).map(item => <button className={format === item ? "active" : ""} key={item} onClick={() => setFormat(item)}>{item}</button>)}</div>
        <div className="format-output"><span>{format === "HEX" ? displayColor : format === "RGB" ? formatRgb(displayColor) : formatHsl(displayColor)}</span><button onClick={() => copy(format === "HEX" ? displayColor : format === "RGB" ? formatRgb(displayColor) : formatHsl(displayColor))}><Clipboard size={15} /></button></div>
        {format !== "HEX" && <input className="plain-input" placeholder={format === "RGB" ? "rgb(114, 87, 255)" : "hsl(250, 100%, 67%)"} onChange={event => { const value = format === "RGB" ? parseRgb(event.target.value) : parseHsl(event.target.value); if (value) setPrimaryColor(value); }} />}
        <div className="slider-field"><div><span>{isArabic ? "الإضاءة" : "Lightness"}</span><b>{lightness}%</b></div><input type="range" min="8" max="92" value={lightness} onChange={event => updateLightness(Number(event.target.value))} /></div>
        <div className="slider-field"><div><span>{isArabic ? "التشبع" : "Saturation"}</span><b>{saturation}%</b></div><input type="range" min="0" max="100" value={saturation} onChange={event => updateSaturation(Number(event.target.value))} /></div>
        <div className="slider-field"><div><span>{isArabic ? "الشفافية" : "Opacity"}</span><b>{opacity}%</b></div><input type="range" min="10" max="100" value={opacity} onChange={event => setOpacity(Number(event.target.value))} /></div>
        <div className="section-heading"><span className="kicker">02</span><h2>{isArabic ? "اقتراحات متناغمة" : "Harmonic suggestions"}</h2></div>
        <div className="palette-grid">{palette.map((color, index) => <button key={`${color}-${index}`} className="palette-swatch" style={{ background: color }} onClick={() => setPrimaryColor(color)} title={color}><span>{color}</span></button>)}</div>
        <button className="button button-soft full" onClick={() => setPalette(generatePalette(displayColor))}><Sparkles size={16} />{isArabic ? "توليد لوحة جديدة" : "Generate new palette"}</button>
        {!readOnly && <><div className="section-heading"><span className="kicker">03</span><h2>{isArabic ? "تخصيص المعاينة" : "Tune the preview"}</h2></div><div className="element-list">{Object.keys(elementLabels).map(key => <button className={selectedElement === key ? "element-row active" : "element-row"} key={key} onClick={() => setSelectedElement(key)}><span className="mini-swatch" style={{ background: elements[key] }} /><span>{isArabic ? elementLabels[key].ar : elementLabels[key].en}</span><code>{elements[key]}</code></button>)}</div><div className="element-editor"><span>{isArabic ? "لون العنصر المحدد" : "Selected element color"}</span><input type="color" value={activeColor} onChange={event => setElements(current => ({ ...current, [selectedElement]: event.target.value.toUpperCase() }))} /><input className="plain-input" value={activeColor} onChange={event => { const next = normalizeHex(event.target.value); if (next) setElements(current => ({ ...current, [selectedElement]: next })); }} /></div></>}
        <div className="section-heading"><span className="kicker">04</span><h2>{isArabic ? "نموذج الواجهة" : "Interface template"}</h2></div>
        <div className="template-grid">{Object.entries(templateLabels).map(([key, item]) => { const Icon = item.icon; return <button className={template === key ? "template-choice active" : "template-choice"} key={key} onClick={() => setTemplate(key as Template)}><Icon size={16} /><span>{isArabic ? item.ar : item.en}</span></button>; })}</div>
        {!readOnly && <><label className="field-label">{isArabic ? "اسم اللوحة" : "Palette name"}<input className="plain-input" value={name} onChange={event => setName(event.target.value)} /></label><label className="field-label">{isArabic ? "وصف مختصر" : "Short description"}<textarea className="plain-input" rows={2} value={description ?? ""} onChange={event => setDescription(event.target.value)} /></label></>}
        <div className="export-row"><button className="button button-soft" onClick={() => download(`${name || "colorcraft"}.json`, JSON.stringify(draft, null, 2), "application/json")}><Download size={15} />JSON</button><button className="button button-soft" onClick={() => download(`${name || "colorcraft"}.css`, `:root {\n${palette.map((color, i) => `  --cc-color-${i + 1}: ${color};`).join("\n")}\n}`, "text/css")}><Download size={15} />CSS</button>{onShare && !readOnly && <button className="button button-soft" onClick={handleShare} disabled={sharing}><ExternalLink size={15} />{sharing ? "…" : (isArabic ? "مشاركة" : "Share")}</button>}</div>
      </aside>
      <section className="preview-panel"><div className="preview-toolbar"><div><span className="kicker">LIVE PREVIEW</span><h2>{isArabic ? "شاهد اللون داخل واجهتك" : "See the color in context"}</h2></div><div className="live-pill"><span />{isArabic ? "مباشر" : "Live"}</div></div><div className="preview-stage" style={{ background: pageBg }}><Preview template={template} action={action} surface={surface} pageBg={pageBg} text={text} accent={accent} opacity={opacity / 100} isArabic={isArabic} /></div><div className="preview-foot"><span>{isArabic ? "كل تغيير في اللوحة ينعكس هنا فوراً" : "Every palette change is reflected here instantly."}</span><span className="preview-readout"><i style={{ background: displayColor }} />{displayColor}</span></div></section>
    </div>
    {notice && <div className="toast-message"><Check size={16} />{notice}</div>}
  </div>;
}

function Preview({ template, action, surface, pageBg, text, accent, opacity, isArabic }: { template: Template; action: string; surface: string; pageBg: string; text: string; accent: string; opacity: number; isArabic: boolean }) {
  if (template === "landing") return <div className="mock-app landing-mock" style={{ background: surface, color: text }}><MockNav action={action} isArabic={isArabic} /><div className="landing-hero"><span className="preview-eyebrow" style={{ color: action }}>{isArabic ? "اصنع شيئاً يستحق المشاهدة" : "MAKE SOMETHING WORTH SEEING"}</span><h3>{isArabic ? <>فكرة واضحة.<br /><em style={{ color: action }}>ألوان أذكى.</em></> : <>Clear ideas.<br /><em style={{ color: action }}>Smarter colors.</em></>}</h3><p>{isArabic ? "اختبر نظامك البصري على تجربة حقيقية قبل أن يراه أي مستخدم." : "Test your visual system against a real experience before your users do."}</p><button style={{ background: rgba(action, opacity), color: "#fff" }}>{isArabic ? "ابدأ التجربة" : "Start exploring"} <span>↗</span></button></div></div>;
  if (template === "dashboard") return <div className="mock-app" style={{ background: surface, color: text }}><MockNav action={action} isArabic={isArabic} /><div className="dashboard-mock"><aside style={{ background: pageBg }}><b style={{ color: action }}>WORKSPACE</b>{[isArabic ? "نظرة عامة" : "Overview", isArabic ? "المشاريع" : "Projects", isArabic ? "المحفوظات" : "Saved", isArabic ? "الإعدادات" : "Settings"].map((item, index) => <div className={index === 0 ? "mock-nav-item selected" : "mock-nav-item"} style={index === 0 ? { color: action, background: rgba(action, .12) } : {}} key={item}>{item}</div>)}</aside><main><div className="mock-title-row"><div><span>{isArabic ? "الثلاثاء، 24 يونيو" : "Tuesday, June 24"}</span><h3>{isArabic ? "مساء الخير، مصمم" : "Good evening, designer"}</h3></div><div className="avatar" style={{ background: accent }}>CC</div></div><div className="mock-stats"><div><span>{isArabic ? "المشاريع النشطة" : "Active projects"}</span><strong>08</strong><small style={{ color: action }}>+12%</small></div><div><span>{isArabic ? "لوحات محفوظة" : "Saved palettes"}</span><strong>24</strong><small style={{ color: action }}>+08%</small></div><div><span>{isArabic ? "نسبة التباين" : "Contrast score"}</span><strong>96%</strong><small style={{ color: action }}>Excellent</small></div></div><div className="mock-chart" style={{ background: `linear-gradient(180deg, ${rgba(action, .16)}, transparent)`, borderColor: rgba(action, .18) }}><div className="chart-line" style={{ borderColor: action }} /><span>{isArabic ? "تطور استخدام الألوان" : "Color usage over time"}</span></div></main></div></div>;
  if (template === "store") return <div className="mock-app" style={{ background: surface, color: text }}><MockNav action={action} isArabic={isArabic} /><div className="store-mock"><div className="store-banner" style={{ background: `linear-gradient(135deg, ${action}, ${accent})` }}><span>{isArabic ? "مجموعة الصيف 2026" : "SUMMER EDIT 2026"}</span><h3>{isArabic ? "أشياء جميلة، مصممة لتدوم." : "Beautiful things, made to last."}</h3><button style={{ background: surface, color: action }}>{isArabic ? "تسوق الآن" : "Shop now"}</button></div><div className="product-row">{[isArabic ? "كرسي آرك" : "Arc chair", isArabic ? "مصباح نوفا" : "Nova lamp", isArabic ? "مزهرية مونو" : "Mono vase"].map((item, index) => <div className="product-card" key={item}><div className="product-art" style={{ background: index === 1 ? rgba(action, .2) : index === 2 ? rgba(accent, .25) : pageBg }}><span style={{ background: index === 1 ? action : accent }} /></div><strong>{item}</strong><small>${[240, 95, 68][index]}.00</small></div>)}</div></div></div>;
  return <div className="mock-app" style={{ background: surface, color: text }}><MockNav action={action} isArabic={isArabic} /><div className="login-mock"><div className="login-copy"><span className="preview-eyebrow" style={{ color: action }}>{isArabic ? "مساحة آمنة لفكرتك" : "A SAFE SPACE FOR YOUR IDEAS"}</span><h3>{isArabic ? "مرحباً بعودتك" : "Welcome back"}</h3><p>{isArabic ? "سجّل الدخول للعودة إلى لوحاتك ومشاريعك." : "Sign in to return to your palettes and projects."}</p></div><div className="login-card" style={{ background: pageBg }}><label>{isArabic ? "البريد الإلكتروني" : "Email address"}</label><div className="mock-input">name@example.com</div><label>{isArabic ? "كلمة المرور" : "Password"}</label><div className="mock-input">••••••••••</div><button style={{ background: rgba(action, opacity) }}>{isArabic ? "تسجيل الدخول" : "Sign in"}</button><small>{isArabic ? "ليس لديك حساب؟ إنشاء حساب" : "Don't have an account? Create one"}</small></div></div></div>;
}

function MockNav({ action, isArabic }: { action: string; isArabic: boolean }) { return <div className="mock-nav" style={{ borderColor: rgba(action, .15) }}><div className="mock-brand"><span style={{ background: action }} />ColorCraft</div><div className="mock-links"><span>{isArabic ? "استوديو" : "Studio"}</span><span>{isArabic ? "إلهام" : "Inspiration"}</span><span>{isArabic ? "حول" : "About"}</span></div><div className="mock-menu">•••</div></div>; }
