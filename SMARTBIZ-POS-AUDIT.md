# SmartBiz POS — প্রজেক্ট অডিট ও নতুন করে তৈরির পরিকল্পনা

**অডিটের ভিত্তি** `main` শাখার `6f8ebca` কমিট, ৯ জুন ২০২৬। রিপোজিটরিতে ৫টি HTML পেজ, ৯টি ফ্রন্টএন্ড স্ক্রিপ্ট, ৯টি ব্যাকএন্ড JS ফাইল এবং ৪টি MySQL টেবিল আছে। অডিটে সোর্স কোড, Git ইতিহাস, dependency manifest, schema এবং নির্বাচিত runtime flow পর্যালোচনা করা হয়েছে।

## ১. অ্যাপটি কেন বানানো হয়েছিল

SmartBiz POS ছোট ও মাঝারি দোকানের মালিক, ম্যানেজার ও ক্যাশিয়ারের দৈনন্দিন কাজ এক জায়গায় আনার জন্য তৈরি। পণ্য ও স্টক যোগ করা, কাউন্টারে বিক্রি করা, বিক্রির সঙ্গে স্টক কমানো, রসিদ দেওয়া এবং মালিককে বিক্রির হিসাব দেখানো ছিল মূল উদ্দেশ্য। Landing page-এ retail ও restaurant দুটির কথা আছে। বাস্তবায়িত স্ক্রিন ও পণ্যের নমুনা দেখে প্রথম সংস্করণটি মূলত পণ্যভিত্তিক retail কাউন্টারের জন্য উপযোগী বলে বোঝা যায়। বাংলাদেশকে লক্ষ্য করার ইঙ্গিত আছে, যেমন bKash অপশন ও landing page-এর ভাষা। [Landing page](frontend/index.html#L79)

Landing page-এ ব্যবসায়িক পরিকল্পনাও দেখা যায়। **Free Starter**-এ একটি ইউজার, সর্বোচ্চ ৫০টি পণ্য ও সাধারণ বিক্রির লগ। **Premium POS**-এ মাসে **$29**-এর বিনিময়ে বেশি পণ্য, একাধিক স্টাফ, analytics ও PDF export-এর প্রস্তাব ছিল। দুই প্ল্যানের বাটনই একই registration flow খোলে। API ও schema-তে subscription, billing বা plan limit-এর ব্যবস্থা নেই। Git-এ একটিই কমিট পাওয়া গেছে এবং মূল roadmap, requirements বা launch records পাওয়া যায়নি। তাই নির্দিষ্ট ব্যবসার জন্য কে কাজটি দিয়েছিলেন, কেন ওই স্ট্যাক বেছে নেওয়া হয়েছিল বা বাস্তবে প্ল্যান চালু হয়েছিল কি না, তা নিশ্চিত করা যায়নি। Landing page ও `package.json`-এ Hafizur Rahman-এর নাম আছে। [Pricing section](frontend/index.html#L210) · [Backend manifest](backend/package.json) · [Database schema](backend/database/schema.sql)

**বর্তমান অবস্থা** এটি একটি প্রাথমিক full-stack POS। Registration, product CRUD, checkout এবং stock deduction-এর ব্যাকএন্ড আছে। Dashboard ও Analytics এখনো ব্রাউজারের আলাদা বিক্রির রেকর্ড ও ডেমো ডেটার ওপর নির্ভর করে। তাই দোকানের আসল বিক্রি, মুনাফা বা স্টাফ অ্যাক্সেসের নির্ভরযোগ্য হিসাব হিসেবে বর্তমান সংস্করণ ব্যবহার করা উচিত নয়।

## ২. কী কী কাজ করে

| অংশ | বর্তমান বাস্তবায়ন | সীমাবদ্ধতা |
|---|---|---|
| Landing ও login | দোকানের নাম, ইমেইল ও পাসওয়ার্ড দিয়ে নিবন্ধন। Login API থেকে পাওয়া JWT দিয়ে ভেতরের পেজ খোলে। | পাসওয়ার্ড রিসেট, ইমেইল যাচাই এবং মালিকের মাধ্যমে স্টাফ আমন্ত্রণের ব্যবস্থা নেই। [Auth UI](frontend/assets/js/auth.js#L43) · [Auth controller](backend/controllers/authController.js#L12) |
| Inventory | API থেকে পণ্য দেখায়। নাম ও barcode দিয়ে খোঁজা যায়। পণ্য যোগ, edit এবং delete করার ব্যবস্থা আছে। দাম, কেনার খরচ, stock, low-stock threshold ও description রাখা হয়। | স্টকের পরিবর্তনের কারণ বা আলাদা ইতিহাস নেই। বিক্রি হওয়া পণ্যের hard delete-এ foreign key বাধা দেয়। [Inventory JS](frontend/assets/js/inventory.js#L56) · [Product controller](backend/controllers/productController.js#L136) · [Schema](backend/database/schema.sql#L37) |
| POS checkout | API থেকে পণ্য আসে। নাম দিয়ে search, cart-এ পণ্য যোগ ও quantity বদল করা যায়। Cash, Card বা bKash বেছে বিক্রি লেখা হয়। বিক্রি ও line item MySQL-এ যায় এবং stock কমে। | Payment method কেবল রেকর্ড হয়। কার্ড বা bKash payment gateway, payment confirmation ও discount flow নেই। POS পণ্যের নামে খোঁজে এবং low stock-এর জন্য আলাদা fixed threshold ব্যবহার করে। [POS JS](frontend/assets/js/pos.js#L69) · [Payment selector](frontend/pos.html#L124) · [Checkout API](backend/controllers/salesController.js#L59) |
| রসিদ | Browser থেকে ৮০ মিমি চওড়া PDF download হয়। এতে পণ্য, সংখ্যা, মোট, VAT ও payment method থাকে। | PDF স্থানীয় cart থেকে তৈরি হয়। Server থেকে পুরোনো রসিদ আবার আনা বা সরাসরি printer চালানোর flow নেই। [Receipt generator](frontend/assets/js/pos.js#L321) |
| Dashboard | Product count ও low stock API-র পণ্য থেকে আসে। Revenue, invoice count ও recent sales ব্রাউজার থেকে আসে। | ডেমো বিক্রি হিসাবে ঢুকে যায়। ভিন্ন কাউন্টার একই হিসাব দেখবে না। `Inventory Profit` বর্তমান stock × unit margin, যা সম্পন্ন বিক্রির gross profit থেকে আলাদা। [Dashboard JS](frontend/assets/js/dashboard.js#L57) · [Storage](frontend/assets/js/storage.js#L159) |
| Analytics ও CSV | মাসভিত্তিক চার্ট, top items, supplier status ও inventory CSV আছে। | Product ও sales `localStorage` থেকে আসে। `Month-on-Month Profit` চার্ট আসলে বিক্রির মোট যোগ করে, শুধু জানুয়ারি–জুন দেখায় এবং বছর আলাদা করে না। Supplier status ও return rate স্থির। বিক্রির line item না থাকলে top items-এ stock থেকে অনুমান করা মান দেখায়। CSV স্থানীয় inventory-র, sales report-এর নয়। [Analytics JS](frontend/assets/js/analytics.js#L14) · [CSV export](frontend/assets/js/analytics.js#L179) |

## ৩. বর্তমান প্রযুক্তি ও ডেটা প্রবাহ

| স্তর | প্রযুক্তি ও কাঠামো |
|---|---|
| ফ্রন্টএন্ড | Static HTML, Vanilla JavaScript, inline CSS ও Tailwind CSS CDN। Google Fonts-এর Outfit ব্যবহার করা হয়েছে। আলাদা frontend package, bundler বা build script নেই। [Landing head](frontend/index.html#L1) |
| API সংযোগ | `fetch()` ও JSON। Login, Inventory, Dashboard ও POS-এ API ঠিকানা `http://localhost:5000` ধরে লেখা। Landing page Supabase JS CDN থেকে লোড করে, কিন্তু নিবন্ধন ও login Express API-তে যায় এবং Supabase client ব্যবহারের কোড পাওয়া যায়নি। [Auth JS](frontend/assets/js/auth.js#L7) · [Landing head](frontend/index.html#L6) |
| PDF | `jsPDF 2.5.1` এবং `jsPDF-AutoTable 3.5.31`, দুটিই CDN থেকে। [POS head](frontend/pos.html#L6) |
| ব্যাকএন্ড | Node.js ও Express 4, CommonJS, REST, `routes → controllers → MySQL pool`। অডিটের মেশিনে Node `22.15.0` এবং installed Express `4.22.2`। `dotenv` দিয়ে config ও `cors` middleware দিয়ে cross-origin requests চালু। [Manifest](backend/package.json) · [Server](backend/server.js) |
| Authentication | `bcryptjs` password hashing এবং `jsonwebtoken` দিয়ে ৭ দিনের JWT। Browser `localStorage`-এ token থাকে। Middleware bearer token যাচাই করে এবং MySQL থেকে user পড়ে। [Auth controller](backend/controllers/authController.js#L5) · [Middleware](backend/middlewares/authMiddleware.js#L4) |
| ডেটাবেস | MySQL, `mysql2/promise` connection pool, SQL schema file ও parameterized queries। `users`, `products`, `sales`, `sale_items` টেবিল। কয়েকটি monetary field-এ `DECIMAL(10,2)` ব্যবহার করা হয়েছে। `products.shop_id` ও `sales.shop_id` দুটোই `users.id`-কে reference করে। [DB config](backend/config/db.js) · [Schema](backend/database/schema.sql) |

**চলমান রুট**

| রুট | কাজ |
|---|---|
| `GET /health` | HTTP server চলছে কি না জানায়। DB readiness পরীক্ষা করে না। |
| `POST /api/auth/register`, `POST /api/auth/login` | Account তৈরি ও sign-in। |
| `GET /api/products`, `POST /api/products` | লগইন করা account-এর পণ্য দেখা ও যোগ। |
| `PUT /api/products/:id`, `DELETE /api/products/:id` | একই account scope-এ পণ্য update বা delete। |
| `POST /api/sales/checkout` | Cart থেকে sale ও sale items লেখা এবং stock কমানো। |

Checkout সফল হলে MySQL-এ sale লেখা হয়। তারপর একই response পাওয়ার পর frontend `sb_sales` নামে একটি আলাদা লোকাল রেকর্ড যোগ করে। Dashboard MySQL থেকে পণ্য আর browser storage থেকে বিক্রি পড়ে। Analytics পণ্য ও বিক্রি দুটোই browser storage থেকে পড়ে। Server-এ sales history, receipt retrieval বা analytics পড়ার route নেই। `mock-data.js` ও `dashboard-overview.js` পুরোনো ডেমো স্ক্রিপ্ট। বর্তমান dashboard-এর HTML সেগুলো লোড করে না। [Routes](backend/server.js#L24) · [Checkout UI](frontend/assets/js/pos.js#L258) · [Dashboard imports](frontend/dashboard.html#L160)

ডেস্কটপে চারটি ভেতরের পেজের sidebar-এ Dashboard, Inventory, Billing Terminal ও Analytics-এর লিংক আছে। ছোট স্ক্রিনে sidebar লুকানো হয় এবং সমতুল্য navigation menu পাওয়া যায়নি। প্রথম release-এ cashier-এর keyboard দিয়ে search ও quantity বদলানো এবং ফোনে এক পেজ থেকে অন্য পেজে যাওয়া যাচাই করুন। [Dashboard markup](frontend/dashboard.html#L22) · [POS markup](frontend/pos.html#L24)

## ৪. অগ্রাধিকারভিত্তিক অডিট ফলাফল

| অগ্রাধিকার | সমস্যা ও প্রভাব | নতুন সংস্করণে করণীয় |
|---|---|---|
| **P0** | **বিক্রির মূল্য যাচাই দুর্বল।** Server client-এর `total_amount` গ্রহণ করে এবং line item-এ client-এর দেওয়া unit price-কে অগ্রাধিকার দেয়। VAT browser-এ স্থির ১৫%। Quantity ও payment method-এর পূর্ণ validation নেই। Receipt ও DB-র মূল্য একই উৎস থেকে আসে না। [Checkout controller](backend/controllers/salesController.js#L7) · [Cart totals](frontend/assets/js/pos.js#L175) | Server-এ price, quantity, VAT, rounding ও grand total গণনা করুন। Sale item-এ checkout সময়ের name, price ও cost snapshot রাখুন। Receipt-এ server response-এর হিসাব দেখান। |
| **P0** | **Stock ও retry-এর হিসাব অসুরক্ষিত।** Stock যাচাই transaction শুরু হওয়ার আগে হয়। Update-এ সর্বনিম্ন stock শর্ত নেই। একই পণ্যের একাধিক line সম্মিলিতভাবে যাচাই হয় না। সমান্তরাল checkout-এ stock ভুল হতে পারে এবং একই checkout ফেরত পাঠালে duplicate sale ঠেকানোর ব্যবস্থা নেই। [Checkout controller](backend/controllers/salesController.js#L23) | Transaction-এর ভেতরেই stock যাচাই ও শর্তসাপেক্ষ deduction, পণ্যভিত্তিক মোট quantity যাচাই এবং প্রতি shop-এ unique idempotency key ব্যবহার করুন। Sale, payment record ও stock movement একসঙ্গে commit করুন। [PostgreSQL transactions](https://www.postgresql.org/docs/current/tutorial-transactions.html) |
| **P0** | **দোকান, ইউজার ও ভূমিকা আলাদা নয়।** Staff-এর নিজের `users.id`-ই তার `shop_id` হিসেবে চলে। মালিকের দোকানে তাকে সদস্য করার মডেল নেই। UI-তে buying cost ও কিছু action লুকানো হলেও product API-তে authentication-এর পর staff-এর জন্য আলাদা নিষেধ নেই। Registration-এ ইমেইলের লেখা বা request-এর `role` থেকে role বাছা হয়। [Auth controller](backend/controllers/authController.js#L12) · [Product routes](backend/routes/productRoutes.js#L6) · [Storage](frontend/assets/js/storage.js#L228) | `shops`, `users`, `shop_memberships` আলাদা করুন। প্রত্যেক request-এ দোকানের membership ও কাজের permission পরীক্ষা করুন। Owner invitation দিয়ে cashier যোগ করুন এবং API response থেকেও cashier-এর জন্য cost বাদ দিন। [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) |
| **P0** | **বিক্রির রিপোর্টে ডেমো ও অন্য সেশনের রেকর্ড মিশতে পারে।** প্রথম ব্যবহারে browser নিজে ৫টি ডেমো পণ্য ও ৫টি ডেমো বিক্রি যোগ করে। Sales key দোকানভিত্তিক নয় এবং sign-out-এ sales data মুছে যায় না। একই browser-এ সেশন বদলালে আগের বিক্রি থেকে যেতে পারে। [Storage](frontend/assets/js/storage.js#L126) · [Dashboard](frontend/assets/js/dashboard.js#L57) | PostgreSQL-এর shop-scoped records থেকে হিসাব দিন। নতুন দোকানে শূন্য বা খালি অবস্থা দেখান। ডেমো seed কেবল আলাদা demo environment-এ রাখুন। |
| **P1** | **বিক্রির আর্থিক ইতিহাস অসম্পূর্ণ।** Schema-তে sale-এর subtotal, পৃথক tax, currency, cashier বা sale item-এর cost snapshot নেই। পণ্যটির নাম বা cost পরে বদলালে পুরোনো বিক্রির নাম ও প্রকৃত gross profit পুনর্গঠন করা কঠিন। [Schema](backend/database/schema.sql#L28) | Sale-এর তথ্য ও line item snapshot অপরিবর্তনীয়ভাবে রাখুন। Net sales, tax, refunds ও gross profit-এর সংজ্ঞা স্থির করুন। Report-এ দোকানের timezone ও নির্বাচিত date range ব্যবহার করুন। |
| **P1** | **সরাসরি stock edit ও hard delete।** কে কত stock কেন পাল্টাল তার রেকর্ড নেই। বিক্রির সঙ্গে linked product delete-এ DB বাধা দেয় এবং controller generic `500` ফেরত দেয়। Update-এর `COALESCE` দিয়ে nullable field-এ পাঠানো `null` পুরোনো মান রেখে দেয়। [Product controller](backend/controllers/productController.js#L73) · [Schema](backend/database/schema.sql#L37) | Stock adjustment-এ actor, কারণ ও সময় লিখুন। বিক্রি হওয়া পণ্য archive করুন। Edit contract-এ field বাদ দেওয়া ও ইচ্ছাকৃতভাবে খালি করা আলাদা করুন। |
| **P1** | **Session ও API production hardening বাকি।** Token browser storage-এ, CORS সব origin-এর জন্য চালু, login throttling নেই এবং API কয়েক জায়গায় DB/internal error message ফেরত দেয়। Server-side auth validation-ও সীমিত। [Server](backend/server.js#L8) · [Auth JS](frontend/assets/js/auth.js#L9) · [Auth controller](backend/controllers/authController.js#L12) | Same-origin app, `HttpOnly`, `Secure`, উপযুক্ত `SameSite` session cookies, session revoke, input schema validation, login throttling এবং সংক্ষিপ্ত public error response দিন। [OWASP Session Management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) |
| **P2** | **Deploy ও maintenance setup অসম্পূর্ণ।** API URL hardcoded। Git-এ README, `.env.example`, migration history, automated tests, CI বা deployment config পাওয়া যায়নি। `/health` DB connection যাচাই করে না। [Backend manifest](backend/package.json) · [Server](backend/server.js#L15) | Env validation, versioned migrations, automated checks, structured logs, DB readiness এবং backup restore procedure রাখুন। |

## ৫. নতুন full-stack সংস্করণের প্রস্তাব

**প্রস্তাবিত স্ট্যাক** React-ভিত্তিক **Next.js App Router + TypeScript** দিয়ে UI ও একই application-এর backend। API-এর জন্য Next.js Route Handlers, data layer-এ **PostgreSQL + Prisma ORM ও migrations**, validation-এ **Zod**। UI-তে package থেকে build করা Tailwind CSS, auth-এ প্রতিষ্ঠিত auth library এবং database-backed cookie session। Browser E2E-এর জন্য Playwright, business logic-এর জন্য Vitest, local PostgreSQL-এর জন্য Docker Compose এবং automated checks-এর জন্য GitHub Actions। এই কাঠামোয় এক deployment থেকেই browser UI ও API চালানো যায়। Auth, inventory, sales ও reporting module আলাদা রাখলে ভবিষ্যতে প্রয়োজন অনুযায়ী API বিস্তৃত করা যাবে। [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) · [Prisma transactions](https://www.prisma.io/docs/orm/fundamentals/transactions)

**প্রথম release-এর ধারণা** বাংলাদেশকেন্দ্রিক retail হলে `BDT` ও `Asia/Dhaka` দিয়ে শুরু করা যায়। VAT, currency এবং timezone shop settings-এ রাখুন। পণ্যের tax treatment ও rounding ব্যবসার নিয়ম অনুযায়ী ঠিক করুন। প্রথমে internet-connected এক কাউন্টার ধরে workflow তৈরি করুন। একই দোকানে owner ও cashier থাকতে পারবে এবং তাদের কাজের অনুমতি আলাদা হবে।

| পর্যায় | কী তৈরি হবে | শেষ হওয়ার শর্ত |
|---|---|---|
| **১. দোকান ও access** | Shop, owner registration, cashier invitation, sessions, permission map, migrations। | Owner ও cashier একই দোকানের পণ্য দেখে। অন্য দোকানের রেকর্ড দেখা বা বদলানো যায় না। Cashier-এর কাছে buying cost আসে না। |
| **২. Inventory** | Product catalog, SKU/barcode search, low-stock settings, stock-in ও adjustment history, product archive। | প্রতিটি stock পরিবর্তনের কারণ, quantity, user ও সময় দেখা যায়। বিক্রির ইতিহাস রেখে পণ্য archive করা যায়। |
| **৩. Checkout ও রসিদ** | Server-side price ও tax, transactional checkout, payment method record, receipt download ও reprint। | একই অনুরোধ retry করলে একই sale ফেরত আসে। একাধিক কাউন্টার শেষ ইউনিট একই সময়ে চাইলেও একটি sale-ই সফল হয়। UI, DB ও receipt-এর টাকার অঙ্ক মেলে। |
| **৪. সত্যিকারের রিপোর্ট** | Date range-সহ sales history, daily sales, payment breakdown, low-stock dashboard, gross profit যেখানে cost snapshot আছে, CSV export। | Dashboard, নির্দিষ্ট invoice ও CSV একই committed sale থেকে আসে। Sales না থাকলে শূন্য দেখায়। |
| **৫. Pilot ও পরের scope** | Test shop দিয়ে pilot, monitoring, backup restore, বাস্তব checkout ও printer যাচাই। | Normal sale, retry, insufficient stock, access controls, receipt reprint এবং restore test পাস করে। এরপর দরকার অনুযায়ী returns/refunds, supplier/purchase orders, integrated payments, subscription বা বহু branch নেওয়া যাবে। |

প্রস্তাবিত মূল টেবিল `shops`, `users`, `shop_memberships`, `products`, `stock_movements`, `sales`, `sale_items`, `payments`, `sessions`। মূল flow হবে **পণ্য/stock-in → cart → server checkout → sale ও stock movement → receipt → একই sale থেকে reporting**। বর্তমান পাঁচটি স্ক্রিন, product fields এবং ৮০ মিমি receipt-এর বিন্যাস নতুন design-এর reference হিসেবে কাজে লাগবে।

## ৬. নতুন করে শুরু করলে পুরোনো ডেটার সিদ্ধান্ত

পুরোনো data প্রয়োজন হলে আগে MySQL-এর schema ও backup আলাদা করে সংরক্ষণ করুন। কোন account কোন দোকানের, তা যাচাই করে `users.id` থেকে নতুন `shop_id` mapping বানান। Product, sale ও sale item dry run-এ import করে দোকানভিত্তিক row count, sales total, stock এবং duplicate barcode মিলিয়ে দেখুন। বর্তমান schema শুধু বিক্রির মোট ও line price ধরে রাখে। ইতিহাসে অনুপস্থিত tax breakdown, currency, cashier বা historical buying cost অনুমান করে পূরণ করবেন না। `localStorage`-এর বিক্রিতে ডেমো ও বাস্তব checkout মিশে থাকতে পারে, তাই যাচাইকৃত MySQL records-কে migration-এর ভিত্তি ধরুন। বাস্তব data ছাড়াই নতুন pilot শুরু করলে clean database থেকে শুরু করা সহজ হবে। [পুরোনো schema](backend/database/schema.sql) · [লোকাল ডেমো ও sales storage](frontend/assets/js/storage.js#L63)

## ৭. কী যাচাই করা হয়েছে

- সব ১৮টি application JS ফাইল `node --check` পাস করেছে। পাঁচটি HTML পেজের ১৪টি লোকাল script reference-এর ফাইল পাওয়া গেছে। Backend-এর installed dependencies `npm ls` দিয়ে মিলেছে।
- লোকাল HTTP smoke test-এ `/health` `200`, token ছাড়া product ও checkout `401`, খালি login ও registration `400`, এবং `GET /api/sales` `404` পাওয়া গেছে।
- আলাদা অস্থায়ী MySQL instance-এ রিপোজিটরির schema দিয়ে registration, login, পণ্য create/list/update, অবিক্রীত পণ্য delete এবং checkout পাস করেছে। একটি বিক্রিতে sale ও sale item লেখা হয়েছে এবং stock ৬ থেকে ৪ হয়েছে। এরপর ৫টি বিক্রির চেষ্টা `400` এ থেমেছে এবং sale count বাড়েনি। পরীক্ষার DB ও process সরানো হয়েছে।
- বিচ্ছিন্ন frontend storage test-এ খালি storage-এ পাঁচটি ডেমো পণ্য ও পাঁচটি ডেমো বিক্রি তৈরি হওয়া এবং sign-out-এর পর নতুন account session-এ আগের sales থেকে যাওয়া নিশ্চিত হয়েছে।
- পূর্ণ browser UI, receipt rendering/printing এবং production environment যাচাই করা হয়নি। Checkout-এর সমান্তরাল requests ও accounting ঝুঁকির ফলাফল source review থেকে এসেছে। Dependency advisory scan করা হয়নি।
