# ColorCraft

[العربية](#العربية) · [English](#english)

## العربية

ColorCraft منصة تفاعلية لتنسيق ودمج الألوان. تساعد المصممين والمطورين على اختيار لون محوري، توليد لوحات متناغمة، ضبط الإضاءة والتشبع والشفافية، ثم معاينة النظام مباشرة داخل نماذج لواجهات تسجيل الدخول والصفحات الرئيسية ولوحات التحكم والمتاجر.

### المعاينة المباشرة

[فتح ColorCraft](https://colorcraft-vtj2edkw.manus.space)

المستودع العام: [github.com/tahersallam707-prog/ColorCraft](https://github.com/tahersallam707-prog/ColorCraft)

### المميزات

- دعم HEX وRGB وHSL مع Color Picker.
- التحكم في الإضاءة والتشبع والشفافية.
- توليد لوحات ألوان متناغمة واقتراحات لونية.
- معاينة مباشرة لقوالب Login وLanding وDashboard وStore.
- تخصيص لون كل عنصر داخل المعاينة.
- نسخ القيم وتصدير JSON وCSS.
- حفظ المشاريع ومشاركتها بروابط قراءة فقط.
- حسابات حقيقية عبر Manus OAuth مع قاعدة بيانات وصلاحيات منفصلة.
- لوحة مستخدم ولوحة إدارة محمية على الخادم.
- دعم العربية والإنجليزية والوضع الليلي والنهاري.

### التشغيل محلياً

يتطلب المشروع Node.js 22+ وpnpm 10+.

```bash
pnpm install
pnpm dev
```

للفحص والبناء والاختبارات:

```bash
pnpm check
pnpm test
pnpm build
```

تشغيل التطبيق الكامل يعتمد على متغيرات البيئة التي يوفرها Manus، ومنها `DATABASE_URL` وتهيئة Manus OAuth. لا تضع القيم السرية داخل المستودع؛ استخدم ملف `.env` محلياً أو إعدادات بيئة الاستضافة.

### البنية التقنية

React 19 وTypeScript وVite للواجهة، Express وtRPC للخادم، وDrizzle ORM مع قاعدة بيانات MySQL-compatible مُدارة. المصادقة عبر Manus OAuth، وتُفرض ملكية المشاريع وصلاحيات الإدارة داخل إجراءات الخادم.

### المطور وحقوق المشروع

المطور ومالك المشروع: **طاهر سلام (Taher Sallam)** — [حساب GitHub](https://github.com/tahersallam707-prog). جميع حقوق مشروع ColorCraft محفوظة لصاحب المشروع، ما لم يُذكر خلاف ذلك في ملف ترخيص مستقل.

## English

ColorCraft is an interactive color-system studio for designers and developers. It helps users choose an anchor color, generate harmonious palettes, tune lightness, saturation and opacity, and preview the system inside login, landing-page, dashboard and storefront UI templates.

### Live preview

[Open ColorCraft](https://colorcraft-vtj2edkw.manus.space)

Public repository: [github.com/tahersallam707-prog/ColorCraft](https://github.com/tahersallam707-prog/ColorCraft)

### Features

- HEX, RGB and HSL workflows with a Color Picker.
- Lightness, saturation and opacity controls.
- Harmonic palette generation and color suggestions.
- Live Login, Landing, Dashboard and Store previews.
- Per-element color customization inside the preview.
- Copy values and export JSON or CSS.
- Database-backed projects with read-only sharing links.
- Real Manus OAuth accounts with server-enforced ownership and roles.
- Protected user dashboard and admin dashboard.
- Arabic/English localization plus light and dark themes.

### Run locally

The project requires Node.js 22+ and pnpm 10+.

```bash
pnpm install
pnpm dev
```

Run checks, tests and a production build with:

```bash
pnpm check
pnpm test
pnpm build
```

The full application expects the environment values supplied by Manus, including `DATABASE_URL` and Manus OAuth configuration. Never commit secrets; use a local `.env` file or your hosting provider's secret manager.

### Tech stack

React 19, TypeScript and Vite power the frontend. Express and tRPC provide the server layer, while Drizzle ORM connects to a managed MySQL-compatible database. Manus OAuth handles authentication, and project ownership and admin authorization are enforced on the server.

### Developer and ownership

Developed and owned by **Taher Sallam (طاهر سلام)** — [GitHub profile](https://github.com/tahersallam707-prog). All ColorCraft project rights are reserved by the project owner unless a separate license file states otherwise.

## Security

The repository intentionally contains source code and public assets only. Environment files, build outputs, local databases, logs and Manus-generated runtime artifacts are excluded by `.gitignore`. Review the ignore rules and run a secret scan before publishing changes.
