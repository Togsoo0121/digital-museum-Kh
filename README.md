# Хэнтий аймгийн музейн цахим платформ

Музейн танхим, үзмэр, QR тайлбар, боловсролын хөтөлбөр, ном хэвлэл, ил тод
байдал, VR/AR үзмэр болон цахим тасалбарын захиалгыг нэгтгэсэн вэб сайт.
Агуулгыг `/admin` хуудаснаас удирдана.

- **Frontend:** React 18 + Vite
- **Өгөгдөл, нэвтрэлт:** Firebase Realtime Database, Firebase Authentication
- **Медиа байршуулалт:** Cloudinary (unsigned upload preset)
- **Байршуулалт:** Vercel

## Ажиллуулах

```bash
npm install
npm run dev      # хөгжүүлэлтийн сервер
npm run build    # production build (dist/)
```

## Анх суулгахад заавал хийх тохиргоо

### 1. Database-ийн хамгаалалтын дүрэм (rules)

`database.rules.json` файлын агуулгыг Firebase Console → Realtime Database →
**Rules** хэсэгт хуулж, **Publish** дарна. Энэ дүрмээр:

| Зам | Хэн унших | Хэн бичих |
| --- | --- | --- |
| `museumData` | Бүх хүн | Зөвхөн админ |
| `ticketOrders` | Бүх жагсаалтыг зөвхөн админ; зочин зөвхөн өөрийн захиалгын холбоосоор | Зочин зөвхөн шинэ (хүлээгдэж буй) захиалга үүсгэнэ; төлөв өөрчлөхийг зөвхөн админ |
| `adminNotifications` | Зөвхөн админ | Зочин шинэ мэдэгдэл үүсгэнэ, бусдыг админ |
| `admins` | Хэрэглэгч зөвхөн өөрийнхийгөө | Хэн ч (зөвхөн Console-оос) |

### 2. Админ хэрэглэгч нэмэх

1. Firebase Console → Authentication → **Users** → *Add user* (и-мэйл, нууц үг).
2. Үүссэн хэрэглэгчийн **User UID**-г хуулна.
3. Realtime Database → **Data** хэсэгт `admins` гэсэн зангилаа үүсгээд дотор нь
   `<UID>: true` гэж нэмнэ.

Нэвтэрсэн ч `admins/<UID>` = `true` биш бол админ самбар нээгдэхгүй. Нэвтрэх
хуудас уг хэрэглэгчийн UID-г харуулна.

> Authentication → Settings хэсгээс шинэ хэрэглэгч өөрөө бүртгүүлэх
> боломжийг хаахыг зөвлөж байна.

### 3. Cloudinary-ийн гарын үсэгтэй байршуулалт

Файл байршуулалтыг зөвхөн нэвтэрсэн админд зөвшөөрөхийн тулд:

1. Cloudinary → Settings → **API Keys** хэсгээс API Key, API Secret-ийг авна.
2. Vercel → Project → Settings → **Environment Variables** хэсэгт
   `CLOUDINARY_URL` (`cloudinary://<api_key>:<api_secret>@dsg5ey8do`) эсвэл
   `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` нэмээд дахин deploy хийнэ.
3. Админаас нэг зураг байршуулж ажиллаж байгааг шалгана.
4. Cloudinary → Settings → **Upload** → Upload presets хэсгээс `museum_upload`
   (Unsigned) preset-ийг устгана эсвэл *Signed* болгоно.

Орчны хувьсагч тохируулагдаагүй үед сайт хуучин unsigned preset-ээр түр
ажиллана.

### 4. Хуучин захиалгын шилжүүлэг

Өмнөх хувилбарт тасалбарын захиалга `museumData/ticketRequests` дотор (олон
нийтэд харагдахаар) хадгалагддаг байсан. Шинэ дүрэм нийтэлсний дараа админ
анх нэвтрэхэд эдгээр захиалга `ticketOrders` руу автоматаар шилжиж, хуучин
байрлалаас устана.

## Тасалбарын урсгал

1. Зочин `/ticket` хуудсанд захиалга илгээнэ → `ticketOrders/<дугаар>`.
2. Зочинд захиалгын холбоос (`/ticket/<дугаар>`) харагдана.
3. Админ «Тасалбар» хэсэгт захиалгыг харж, төлбөр авсны дараа «Төлсөн» болгоно.
4. Зочин холбоосоо нээхэд QR бүхий цахим тасалбар гарна.

QPay-ийн шууд төлбөр (Live горим) нь серверийн тал дээр invoice үүсгэх,
төлбөр шалгах endpoint шаарддаг. Энэ хэсэг `src/services/qpayService.js`-д
бэлтгэгдсэн, одоогоор идэвхгүй.

## Файлын бүтэц

```
index.html                 HTML, meta, favicon
public/                    Статик файл (hero зураг, icon, manifest)
src/main.jsx               React эхлэл
src/App.jsx                Нийтийн хуудсууд ба админ самбар
src/App.css                Загвар
src/firebase.js            Firebase тохиргоо
src/services/qpayService.js  QPay-ийн бэлдэц
utils/qrCode.js            QR кодын зураг үүсгэх
database.rules.json        Firebase Realtime Database-ийн дүрэм
api/cloudinary-sign.js     Админд Cloudinary байршуулалтын гарын үсэг олгох
vercel.json                SPA чиглүүлэлт, кэш, CSP болон аюулгүй байдлын header
```
