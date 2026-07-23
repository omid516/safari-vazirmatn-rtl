# Safari Vazirmatn RTL

افزونه‌ای محلی و متن‌باز برای Safari که متن فارسی، عربی و عبری را در صفحات وب
تشخیص می‌دهد، فونت آفلاین **Vazirmatn** را روی همان متن اعمال می‌کند و بخش‌هایی را
که واقعاً RTL هستند راست‌چین می‌کند.

کد، ترمینال، diff، JSON viewer، مسیر فایل، Monaco، CodeMirror، Ace و xterm عمداً
LTR و monospace باقی می‌مانند.

این پروژه به Apple، OpenAI یا وب‌سایت خاصی وابسته نیست.

## قابلیت‌ها

- تشخیص نویسه‌های فارسی، عربی و عبری بدون وابستگی به `lang` یا `dir` صفحه
- تشخیص جهت بر اساس اولین نویسه قوی
- اعمال Vazirmatn حتی روی متن ترکیبی که جهت اصلی آن انگلیسی است
- راست‌چین‌کردن پاراگراف، عنوان، فهرست، نقل‌قول، جدول، label و ورودی متن
- پشتیبانی از محتوای زنده و Single Page Application با `MutationObserver`
- پشتیبانی best-effort از Shadow DOMهای باز
- اجرای content script در iframeها با `all_frames`
- چهار وزن آفلاین 400، 500، 600 و 700
- روشن/خاموش سراسری
- روشن/خاموش‌کردن تغییر جهت، مستقل از فونت
- غیرفعال‌کردن افزونه برای سایت فعلی
- عدم ارسال telemetry، متن صفحه، cookie، history یا اطلاعات شخصی

## الگوریتم تشخیص

CSS نمی‌تواند براساس حروف موجود در یک text node selector بسازد. به همین دلیل
`content.js` متن‌های صفحه را محلی بررسی می‌کند:

1. اگر متن حداقل یک نویسه فارسی، عربی یا عبری داشته باشد، عنصر متنی کلاس
   `svrtl-font` می‌گیرد.
2. اولین نویسه قوی متن پیدا می‌شود.
3. اگر اولین نویسه قوی RTL باشد، نزدیک‌ترین block معنایی کلاس `svrtl-block`
   می‌گیرد.
4. اگر block داخل فهرست باشد، خود `ul` یا `ol` نیز `svrtl-list` می‌گیرد.
5. عناصر code/editor قبل از هر پردازش حذف می‌شوند و CSS دفاعی نیز دوباره آن‌ها
   را LTR و monospace می‌کند.

بنابراین عبارت `Safari برای فارسی` فونت Vazirmatn را برای بخش فارسی دریافت می‌کند،
اما چون اولین نویسه قوی لاتین است کل block بی‌دلیل RTL نمی‌شود.

## ساختار پروژه

```text
safari-vazirmatn-rtl/
├── extension/                  # Web Extension مستقل
│   ├── manifest.json
│   ├── core.js                 # تشخیص حروف و جهت؛ قابل unit test
│   ├── content.js              # پردازش DOM و تغییرات زنده
│   ├── content.css             # فونت، RTL و محافظت code
│   ├── fonts/                  # Vazirmatn آفلاین
│   └── popup/                  # پنل تنظیمات toolbar
├── SafariVazirmatnRTL/         # پروژه Xcode آماده build
├── scripts/
├── test/
├── package.json
├── LICENSE
└── FONT-LICENSE.txt
```

## نیازمندی‌ها

- macOS
- Safari 17 یا جدیدتر پیشنهاد می‌شود
- Node.js برای اجرای تست‌ها؛ خود افزونه در زمان اجرا به Node.js نیاز ندارد
- Xcode برای نصب دائمی نسخه توسعه

## روش سریع: نصب موقت بدون build

این روش برای تست مناسب است. Safari افزونه موقت را پس از Quit یا حداکثر ۲۴ ساعت
حذف می‌کند.

1. Safari را باز کنید.
2. به `Safari > Settings > Advanced` بروید.
3. گزینه **Show features for web developers** را فعال کنید.
4. تب **Developer** را باز کنید.
5. **Allow unsigned extensions** را فعال کنید.
6. روی **Add Temporary Extension…** بزنید.
7. پوشه `extension` همین پروژه را انتخاب کنید.
8. در `Safari > Settings > Extensions` افزونه **Vazirmatn RTL** را فعال کنید.
9. دسترسی وب‌سایت را روی **Allow** یا برای استفاده عمومی روی
   **Always Allow on Every Website** قرار دهید.

اگر صفحه از قبل باز بوده، آن را reload کنید.

## نصب دائمی با Xcode

پوشه `SafariVazirmatnRTL` یک پروژه macOS تولیدشده با ابزار رسمی Apple است و منابع
افزونه داخل آن کپی شده‌اند.

### روش پیشنهادی: نصب‌کننده محلی

چون Xcode محصول را پیش‌فرض داخل پوشه مخفی `DerivedData` می‌سازد، صرفاً زدن Run
باعث نمی‌شود app در Applications دیده شود. اسکریپت زیر:

- نسخه Release را build می‌کند؛
- app قبلی را بدون حذف به backup timestamp‌دار تبدیل می‌کند؛
- app جدید را در `~/Applications/SafariVazirmatnRTL.app` نصب می‌کند؛
- امضا را verify می‌کند؛
- extension داخلی را با `pluginkit` ثبت می‌کند؛
- container app را باز می‌کند.

پیش از اجرای نصب‌کننده:

1. Safari را باز کنید و به `Safari > Settings > Developer` بروید.
2. گزینه **Allow unsigned extensions** را فعال کنید. این مرحله ضروری است، چون
   build محلی بدون Apple Developer certificate با ad-hoc signing ساخته می‌شود.
3. **Safari را باز نگه دارید و آن را Quit نکنید.** اپل این گزینه را با هر بار
   Quit شدن Safari دوباره خاموش می‌کند.

درحالی‌که Safari همچنان باز است، Terminal را باز و نصب‌کننده را اجرا کنید:

```bash
chmod +x scripts/install-local.sh scripts/uninstall-local.sh
./scripts/install-local.sh
```

پس از پایان build:

1. بدون Quit کردن Safari، پنجره Settings را ببندید و دوباره باز کنید.
2. به `Safari > Settings > Extensions` بروید.
3. **Vazirmatn RTL** را فعال و website access را Allow کنید.

اگر نصب‌کننده هشدار داد که registration پذیرفته نشده، گزینه
`Allow unsigned extensions` هنگام registration فعال نبوده است. Safari را باز نگه
دارید، گزینه را فعال کنید و نصب‌کننده را بدون Quit کردن Safari یک بار دیگر اجرا
کنید.

> **نکته مهم:** در نسخه بدون امضای Apple Developer، گزینه
> `Allow unsigned extensions` با هر بار Quit شدن Safari خاموش می‌شود. پس از اجرای
> دوباره Safari باید این گزینه را مجدداً فعال کنید.

فایل app پس از نصب در این مسیر دیده می‌شود:

```text
~/Applications/SafariVazirmatnRTL.app
```

در Finder از `Go > Home` وارد پوشه Applications شوید، یا `Shift+Command+G` را بزنید
و مسیر `~/Applications` را وارد کنید. این مسیر با `/Applications` سراسری متفاوت است.

### روش دستی در Xcode

1. فایل زیر را با Xcode باز کنید:

   ```text
   SafariVazirmatnRTL/SafariVazirmatnRTL/SafariVazirmatnRTL.xcodeproj
   ```

2. ابتدا Safari را باز کنید و در مسیر `Settings > Developer` گزینه
   **Allow unsigned extensions** را فعال کنید. تا پایان کار Safari را Quit نکنید.
3. scheme با نام **SafariVazirmatnRTL** و مقصد **My Mac** را انتخاب کنید.
4. configuration پیش‌فرض Run باید **Debug** باشد. Debug از شناسه‌های مستقل زیر
   استفاده می‌کند تا با نسخه نصب‌شده در `~/Applications` تداخل نداشته باشد:
   - app: `com.omidsalehi.SafariVazirmatnRTL.XcodeDev`
   - extension: `com.omidsalehi.SafariVazirmatnRTL.XcodeDev.Extension`
5. هر دو target برنامه و extension برای Debug روی **Sign to Run Locally** تنظیم
   شده‌اند و به Apple Developer certificate نیاز ندارند.
6. یک بار `Product > Clean Build Folder` را اجرا کنید و سپس `Product > Run` را
   بزنید.
7. برنامه container باز می‌شود. توجه کنید محصول Xcode داخل DerivedData است و در
   Finder Applications دیده نمی‌شود؛ برای نصب واقعی از اسکریپت بالا استفاده کنید.
8. Safari را باز نگه دارید و پنجره Settings را یک بار ببندید و دوباره باز کنید.
9. به `Safari > Settings > Extensions` بروید و افزونه
   **SafariVazirmatnRTL Extension** را فعال کنید.
10. دسترسی سایت‌ها را مطابق نیاز Allow کنید.

اگر قبلاً نسخه دیگری با همین نام build یا نصب شده است، تغییر دستی Bundle Identifier
لازم نیست؛ Debug این پروژه عمداً شناسه مستقل دارد. در صورت باقی‌ماندن cache، از
`Product > Clean Build Folder` استفاده کنید و Run را دوباره بزنید.

برای انتشار عمومی در App Store باید عضویت Apple Developer Program، شناسه bundle
مختص خود، signing معتبر و فرایند App Store Connect داشته باشید.

## استفاده

روی آیکون افزونه در toolbar Safari کلیک کنید:

- **فعال‌بودن افزونه:** کل پردازش را روشن یا خاموش می‌کند.
- **راست‌چین هوشمند:** تغییر جهت را خاموش می‌کند ولی فونت Vazirmatn باقی می‌ماند.
- **فعال در این سایت:** hostname فعلی را به فهرست استثنا اضافه یا از آن حذف می‌کند.
- بخش وضعیت تعداد elementهای فارسی علامت‌گذاری‌شده را نمایش می‌دهد.

تنظیمات با `storage.local` فقط روی دستگاه شما ذخیره می‌شوند.

## مجوزها و حریم خصوصی

### چرا `<all_urls>` لازم است؟

برای تشخیص متن و تغییر CSS در هر سایتی که باز می‌کنید، content script باید اجازه
خواندن DOM همان سایت را داشته باشد. Safari همچنان کنترل نهایی را به کاربر می‌دهد و
می‌توانید دسترسی را برای هر سایت روی Ask، Allow یا Deny تنظیم کنید.

### افزونه چه چیزی می‌خواند؟

فقط text nodeها، placeholder ورودی‌ها و ساختار DOM لازم برای تشخیص نوع element.

### افزونه چه چیزی انجام نمی‌دهد؟

- هیچ درخواست شبکه‌ای ایجاد نمی‌کند.
- متن صفحه را ذخیره یا ارسال نمی‌کند.
- cookie، token، password، session و history را نمی‌خواند.
- فرم ارسال نمی‌کند و روی لینک‌ها کلیک نمی‌کند.
- JavaScript سایت را تغییر نمی‌دهد.
- telemetry و analytics ندارد.

کد پروژه کوتاه و قابل audit است؛ نقطه شروع `extension/content.js` است.

## تست و اعتبارسنجی

```bash
npm run check
npm test
npm run validate
```

تست‌ها موارد زیر را کنترل می‌کنند:

- تشخیص فارسی، عربی و عبری
- تشخیص اولین نویسه قوی RTL/LTR
- جلوگیری از RTL شدن متن انگلیسی-محور
- تطبیق hostname و استثنای سایت
- ساختار Manifest V3
- وجود و اندازه منطقی تمام وزن‌های فونت
- وجود قواعد RTL و محافظ‌های LTR

تست‌ها Safari را باز یا تغییر نمی‌دهند.

برای build پروژه Xcode:

```bash
xcodebuild \
  -project SafariVazirmatnRTL/SafariVazirmatnRTL/SafariVazirmatnRTL.xcodeproj \
  -scheme SafariVazirmatnRTL \
  -configuration Debug \
  -derivedDataPath DerivedData \
  CODE_SIGNING_ALLOWED=NO \
  build
```

`CODE_SIGNING_ALLOWED=NO` فقط برای بررسی compile در CI/محیط توسعه است. برای نصب و
اجرای واقعی در Safari باید build امضاشده محلی یا Apple Development داشته باشید.

## بازسازی پروژه Xcode

اگر فایل‌های `extension` را تغییر دادید، می‌توانید پروژه Xcode را دوباره تولید کنید:

```bash
xcrun safari-web-extension-converter \
  --macos-only \
  --swift \
  --copy-resources \
  --no-open \
  --no-prompt \
  --force \
  --app-name SafariVazirmatnRTL \
  --bundle-identifier com.omidsalehi.SafariVazirmatnRTL \
  --project-location SafariVazirmatnRTL \
  extension
```

پیش از اجرای `--force` تغییرات دستی داخل پروژه تولیدشده را commit یا backup کنید.

## رفع خطا

### افزونه در Safari دیده نمی‌شود

- مطمئن شوید app در `~/Applications/SafariVazirmatnRTL.app` وجود دارد؛ محصول
  `DerivedData` نصب‌شده محسوب نمی‌شود.
- Safari را باز نگه دارید و در `Safari > Settings > Developer` گزینه
  `Allow unsigned extensions` را فعال کنید.
- **Safari را Quit نکنید**؛ این کار گزینه بالا را خاموش می‌کند.
- درحالی‌که Safari باز است، نصب‌کننده را دوباره اجرا کنید تا extension با
  `pluginkit` ثبت شود:

  ```bash
  ./scripts/install-local.sh
  ```

- وضعیت registration را بررسی کنید:

  ```bash
  pluginkit -m -A -D -v | grep -i SafariVazirmatnRTL
  ```

- برای نصب دائمی، target برنامه و extension باید signing معتبر داشته باشند.
- پس از build، برنامه container را حداقل یک بار اجرا کنید.
- پنجره Settings را ببندید و دوباره باز کنید؛ خود Safari را Quit نکنید.

### فونت یا RTL اعمال نمی‌شود

- آیکون افزونه را باز و هر سه سوییچ را بررسی کنید.
- در `Safari > Settings > Extensions > Vazirmatn RTL` دسترسی سایت را Allow کنید.
- صفحه را reload کنید.
- صفحات داخلی مانند `safari://` و تنظیمات Safari قابل تزریق نیستند.
- سایت‌های دارای متن داخل canvas یا تصویر قابل پردازش نیستند.

### کد اشتباهاً RTL شده است

نام element یا editor را در DevTools پیدا کنید و selector آن را به هر دو محل زیر
اضافه کنید:

- `EXCLUDED_SELECTOR` در `extension/core.js`
- بخش محافظ LTR در `extension/content.css`

### صفحه کند شده است

پردازش mutationها batch می‌شود و در زمان idle انجام می‌شود. بااین‌حال سایت‌هایی که
هزاران تغییر DOM در ثانیه دارند ممکن است هزینه بیشتری داشته باشند. افزونه را برای
آن سایت از popup غیرفعال کنید.

## محدودیت‌ها

- متن داخل image، video، canvas و PDF رندرشده قابل تشخیص نیست.
- Shadow DOM بسته از بیرون قابل خواندن نیست.
- iframeهای cross-origin فقط وقتی پردازش می‌شوند که Safari مجوز host آن را داده باشد.
- یک element بزرگ با چند زبان ممکن است جهت واحد مناسبی نداشته باشد؛ الگوریتم تلاش
  می‌کند نزدیک‌ترین block معنایی را انتخاب کند.
- فونت فقط glyphهای موجود در subset عربی Vazirmatn را ارائه می‌کند؛ نویسه‌های لاتین
  از fallback سیستم استفاده می‌کنند.
- بعضی سایت‌ها CSS بسیار تهاجمی با `!important` دارند. قواعد افزونه نیز برای بخش‌های
  علامت‌گذاری‌شده `!important` استفاده می‌کنند، ولی سازگاری مطلق تضمین نمی‌شود.

## حذف افزونه

### نسخه موقت

Safari را Quit کنید یا در Settings افزونه را Remove کنید.

### نسخه Xcode

1. افزونه را در `Safari > Settings > Extensions` غیرفعال کنید.
2. اجرا کنید:

   ```bash
   ./scripts/uninstall-local.sh
   ```

   این فرمان extension را unregister و app را به Trash منتقل می‌کند؛ حذف دائمی
   انجام نمی‌دهد.
3. در صورت نیاز داده تنظیمات افزونه را از مدیریت Safari پاک کنید.

هیچ فایل سیستمی Safari patch نمی‌شود؛ حذف container app و extension برای uninstall
کافی است.

## توسعه

- همه نام کلاس‌ها با پیشوند `svrtl-` هستند تا با سایت‌ها تداخل نکنند.
- `core.js` وابستگی DOM ندارد و مستقیماً در Node تست می‌شود.
- `content.js` فقط کلاس اضافه می‌کند و style inline روی محتوای سایت نمی‌نویسد.
- تغییرات DOM با `requestIdleCallback` یا fallback کوتاه batch می‌شوند.
- selectorهای محافظ را در JS و CSS هم‌زمان نگه دارید.

## مجوز

- کد پروژه: [MIT](LICENSE)
- فونت Vazirmatn: [SIL Open Font License 1.1](FONT-LICENSE.txt)

فونت از پروژه Vazirmatn و بسته `@fontsource/vazirmatn` گرفته شده و کاملاً آفلاین
داخل extension قرار دارد.
