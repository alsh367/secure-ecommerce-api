# Secure E-Commerce REST API

REST API لمتجر إلكتروني مبني بـ Node.js وExpress ومتصل بقاعدة بيانات Neon PostgreSQL، بعد تطبيق أساسيات
أمن تطبيقات الويب (راجع `SECURITY_REVIEW.md` للمشاكل التي عولجت).

## 1. المتطلبات
- Node.js 18+
- حساب Neon PostgreSQL (أو أي PostgreSQL يدعم SSL)
- Postman (لتشغيل مجموعة الاختبارات)

## 2. التثبيت والتشغيل

```bash
npm install
cp .env.example .env
# عدّل .env وضع فيه القيم الحقيقية (DATABASE_URL, JWT_SECRET, ...) — لا ترفعه إلى GitHub أبدًا.

# أنشئ الجداول
psql "$DATABASE_URL" -f db/schema.sql
# أو الصق محتوى db/schema.sql داخل SQL editor الخاص بـ Neon

npm run dev   # وضع التطوير (nodemon)
# أو
npm start     # وضع الإنتاج
```

الخادم يعمل افتراضيًا على `http://localhost:3000`.

## 3. إنشاء مستخدم Admin أول
لا يوجد مسار عام لإنشاء admin (لمنع أي مستخدم من منح نفسه صلاحيات إدارية عند التسجيل). لعمل أول admin:
1. سجّل مستخدمًا عاديًا عبر `POST /api/auth/register`.
2. حدّث دوره يدويًا في قاعدة البيانات مرة واحدة فقط:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';
   ```
   بعد ذلك يمكن لهذا الـ admin ترقية مستخدمين آخرين عبر `PATCH /api/users/:id/role`.

## 4. نقاط النهاية (Endpoints)

| Method | Path | الوصول |
|---|---|---|
| POST | /api/auth/register | عام |
| POST | /api/auth/login | عام (محدود بـ Rate Limit) |
| GET  | /api/auth/me | مصادَق عليه |
| GET  | /api/products | عام |
| GET  | /api/products/:id | عام |
| POST/PATCH/DELETE | /api/products(/:id) | admin فقط |
| GET | /api/categories | عام |
| POST/PATCH/DELETE | /api/categories(/:id) | admin فقط |
| POST | /api/orders | مصادَق عليه (يُنشئ طلبًا للمستخدم نفسه) |
| GET | /api/orders/mine | مصادَق عليه |
| GET | /api/orders | admin فقط |
| GET | /api/orders/:id | صاحب الطلب أو admin |
| GET | /api/users | admin فقط |
| GET | /api/users/:id | صاحب الحساب أو admin |
| PATCH | /api/users/:id/role | admin فقط |

استخدم الترويسة `Authorization: Bearer <token>` لأي مسار "مصادَق عليه".

## 5. اختبارات Postman
1. استورد `postman_collection.json` في Postman.
2. أنشئ Environment فيه المتغيرات: `baseUrl` (مثل `http://localhost:3000`), `customerToken`, `adminToken`.
3. نفّذ الطلبات بالترتيب: `Register` → `Login` (يحفظ التوكن تلقائيًا عبر Test Script) → باقي المجموعات.
4. تحقق من كل حالة نجاح وفشل مذكورة في قسم "قائمة اختبارات Postman الإلزامية" داخل ملف المهمة.

## 6. قواعد أمنية مطبَّقة (ملخص)
- Parameterized Queries في كل استعلام SQL — لا يوجد أي دمج نصوص.
- تشفير كلمات المرور بـ bcrypt (12 rounds)، ولا يُعاد `password`/`password_hash` أبدًا.
- مصادقة JWT + تفويض حسب الدور (`customer` / `admin`).
- حماية IDOR بمقارنة صريحة لمالك المورد في كل استعلام.
- Helmet لإضافة Security Headers، وCORS بقائمة origins محددة.
- Rate Limiting عام + محدد أكثر صرامة على تسجيل الدخول.
- معالج أخطاء مركزي لا يكشف Stack Trace أو تفاصيل SQL.
- تسجيل أحداث أمنية (فشل الدخول، محاولات IDOR، عمليات admin) دون تسجيل أي سر.

## 7. هيكل المشروع
```
src/
  config/database.js
  controllers/
  routes/
  middleware/
  validators/
  services/
  utils/
  app.js
  server.js
db/schema.sql
SECURITY_REVIEW.md
postman_collection.json
.env.example
```
