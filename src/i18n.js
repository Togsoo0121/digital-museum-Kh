// Монгол / англи хэлний сонголт.
// Интерфейсийн бичвэрийг t("Монгол бичвэр") гэж дуудна; англи орчуулга
// байхгүй бол монголоор нь харуулна. Агуулгын англи хувилбарыг
// tx(item, "title") нь item.titleEn талбараас уншина.

let LANG = "mn";

export const LANG_KEY = "khentiiMuseumLang";

export function setLang(value) {
  LANG = value === "en" ? "en" : "mn";
}

export function getLang() {
  return LANG;
}

export function initialLang() {
  try {
    const fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "en" || fromUrl === "mn") return fromUrl;
    return window.localStorage.getItem(LANG_KEY) === "en" ? "en" : "mn";
  } catch {
    return "mn";
  }
}

export function t(text) {
  if (LANG !== "en") return text;
  return EN[text] ?? text;
}

export function tx(item, field) {
  if (!item) return "";
  const english = item[`${field}En`];
  if (LANG === "en" && typeof english === "string" && english.trim()) {
    return english;
  }
  return item[field] ?? "";
}

const EN = {
  "Зочлох мэдээлэл": "Visitor information",
  "Даваа–Баасан: 09:00–18:00": "Mon–Fri: 09:00–18:00",
  "Тасалбарын мэдээллийг музейн кассаас лавлана уу.": "Ask at the museum ticket desk for ticket information.",
  "Чингис хот, Хэнтий аймаг": "Chinggis city, Khentii province",
  // Цэс
  "Цэс": "Menu",
  "БИДНИЙ ТУХАЙ": "ABOUT",
  "Мэндчилгээ": "Director's welcome",
  "Музейн бүтэц": "Museum structure",
  "Зохион байгуулалт": "Organization",
  "Товч танилцуулга": "Brief history",
  "ТАНХИМ": "HALLS",
  "БОЛОВСРОЛЫН ХӨТӨЛБӨР": "EDUCATION",
  "НОМ ХЭВЛЭЛ": "PUBLICATIONS",
  "ИЛ ТОД БАЙДАЛ": "TRANSPARENCY",
  "ЦАХИМ ТАСАЛБАР": "TICKETS",
  "VR/AR ҮЗМЭР": "VR/AR",
  "ХМ": "KM",
  "Цахим музей": "Digital museum",

  // Нүүр хуудас
  "Тасалбар захиалах": "Book tickets",
  "Танхим үзэх": "Explore halls",
  "Музейн үзүүлэлт": "Museum at a glance",
  "Давхар": "Floors",
  "Танхим": "Halls",
  "Үзмэр": "Exhibits",
  "Хөтөлбөр": "Programs",
  "Танилцуулга": "About",
  "Өв соёлыг судалгаа, боловсрол, орчин үеийн туршлагатай холбох орон зай":
    "A place that connects heritage with research, education and modern experiences",
  "Онцлох танхимууд": "Featured halls",
  "Бүгдийг харах": "View all",
  "Бүгдийг үзэх": "View all",
  "Боловсрол": "Education",
  "Боловсролын хөтөлбөр": "Education programs",
  "Хөтөлбөрүүд": "Programs",
  "Дижитал үзмэр": "Digital exhibits",
  "VR/AR үзмэр": "VR/AR exhibits",
  "Мэдээлэл нийтлэгдээгүй байна": "No information published yet",
  "Мэдээ": "News",
  "Мэдээ, зарлал": "News & announcements",
  "Зочлох": "Visit",
  "Утас": "Phone",
  "И-мэйл": "Email",
  "Музей": "Museum",
  "газрын зураг": "map",

  // Мэдээллийн мөр, шинэ хэсгүүд
  "Ажлын цаг": "Opening hours",
  "Зун": "Summer",
  "Өвөл": "Winter",
  "Холбоо барих": "Contact",
  "Биднийг дагаарай": "Follow us",
  "Үзэсгэлэн": "Exhibitions",
  "Одоо үзүүлж буй үзэсгэлэн": "Current exhibitions",
  "Удахгүй": "Coming soon",
  "Үргэлжилж байна": "On view",
  "Байнгын": "Permanent",
  "Музейтэй танилцах": "Get to know the museum",
  "Танилцуулга видео": "Introduction video",
  "Музейн хөтөч": "Museum guide",
  "Хөтөч татах": "Download guide",
  "Хэл сонгох": "Language",

  // Бидний тухай
  "Бидний тухай": "About us",
  "МУЗЕЙН БҮТЭЦ": "MUSEUM STRUCTURE",
  "Музейн алсын хараа, үнэт зүйл, олон нийтэд чиглэсэн үйл ажиллагааны мэндчилгээ.":
    "A welcome on the museum's vision, values and public programs.",
  "Өмнөх слайд": "Previous slide",
  "Дараагийн слайд": "Next slide",
  "слайд": "slide",

  // Ном хэвлэл, ил тод байдал
  "Ном хэвлэл": "Publications",
  "Судалгааны эмхэтгэл, үзэсгэлэнгийн каталог, боловсролын материал болон музейн хэвлэмэл эх сурвалж.":
    "Research volumes, exhibition catalogues, educational materials and other printed sources from the museum.",
  "Ном хэвлэл олдсонгүй": "No publications found",
  "Он": "Year",
  "Зохиогч / редактор": "Author / editor",
  "Ангилал": "Category",
  "PDF харах": "View PDF",
  "Татах": "Download",
  "Баримт нээх": "Open document",
  "Хавсралт файлууд": "Attachments",
  "Ил тод байдал": "Transparency",
  "Музейн үйл ажиллагаа, тайлан, зар, худалдан авалт болон олон нийтэд нээлттэй мэдээлэл.":
    "Museum activities, reports, notices, procurement and other public information.",
  "Файлууд": "Files",

  // Танхим, үзмэр
  "Танхим ба үзмэрийн аялал": "Halls and exhibits",
  "Давхар бүрийн танхим, үзмэр, зураг, видео, аудио болон баримт бичгийн мэдээлэлтэй танилцана уу.":
    "Explore the halls and exhibits on every floor, with photos, video, audio and documents.",
  "танхим": "halls",
  "үзмэр": "exhibits",
  "Давхар бүртгэгдээгүй байна.": "No floors have been added yet.",
  "Танхимууд": "Halls",
  "Танхим олдсонгүй": "Hall not found",
  "Танхим руу буцах": "Back to the hall",
  "Танхим руу очих": "Go to the hall",
  "Танхимын видео": "Hall videos",
  "Танхимын материал": "Hall materials",
  "Танхимын тухай": "About the hall",
  "Үзмэрүүд": "Exhibits",
  "Үзмэр олдсонгүй": "Exhibit not found",
  "Үзмэрийн видео": "Exhibit videos",
  "Үзмэрийн материал": "Exhibit materials",
  "Үзмэрийн тайлбар": "About the exhibit",
  "Аудио тайлбар": "Audio guide",
  "QR тайлбар": "QR guide",
  "QR код": "QR code",
  "4 талын зураг": "Photos from four sides",
  "тал": "side",
  "Материал": "Material",
  "Олдсон газар": "Find site",
  "Он цаг": "Period",
  "Тодорхойгүй": "Unknown",
  "Энэ хуудсыг зочин утсаараа нээж тайлбартай танилцана.":
    "Visitors open this page on their phone to read the guide.",

  // Боловсрол
  "Музейн хичээл, сургуулийн хамтын ажиллагаа, сургалтын хэрэглэгдэхүүн, багшийн сургалт, дижитал өвийн хичээлүүд.":
    "Museum lessons, school partnerships, learning materials, teacher training and digital heritage classes.",
  "Музейн боловсрол": "Museum learning",
  "Сургуулийн хөтөлбөрийг музейн бодит эх сурвалжтай холбож өгнө":
    "We connect the school curriculum with real museum sources",
  "Хэнтий аймгийн музей нь багш, сурагч, эцэг эх, судлаачдад зориулсан танхимын болон цахим сургалтын хэлбэрүүдийг санал болгодог.":
    "Khentii Province Museum offers in-person and online learning for teachers, students, parents and researchers.",
  "Сургуулийн хамтын ажиллагаа": "School partnerships",
  "Музейн хичээл": "Museum lessons",
  "Сургалтын хэрэглэгдэхүүн": "Learning materials",
  "Дижитал өвийн хичээл": "Digital heritage lessons",
  "Багшийн сургалт": "Teacher training",
  "Хүсэлт илгээх": "Send a request",
  "Аялал захиалах": "Book a visit",
  "Хэрэглэгдэхүүн": "Materials",
  "Сургалтын видео": "Learning videos",

  // VR/AR
  "360 видео, виртуал аялал, 3D загвар болон AR үзмэрийг нэг дор үзэх боломжтой.":
    "360° videos, virtual tours, 3D models and AR exhibits in one place.",
  "Дижитал өв": "Digital heritage",
  "VR нүдний шилээр үзэх бол энэ хуудсыг төхөөрөмжийн хөтчөөр нээнэ.":
    "To view with a VR headset, open this page in the headset's browser.",
  "Компьютер, утсан дээр үзмэр шууд тоглогдоно. VR нүдний шилэн дээр «VR төхөөрөмжөөр үзэх» товчийг дараад бүтэн дэлгэцийн горимд шилжинэ.":
    "On a computer or phone the exhibits play right here. In a VR headset, press “View in VR” to switch to full screen.",
  "1. Хуудсыг нээх": "1. Open the page",
  "2. Үзмэрээ сонгох": "2. Choose an exhibit",
  "3. Бүтэн дэлгэцээр үзэх": "3. Watch in full screen",
  "Дижитал үзмэр удахгүй нэмэгдэнэ.": "Digital exhibits are coming soon.",
  "3D загвар": "3D model",
  "360 видео": "360° video",
  "360 зураг": "360° image",
  "Медиа": "Media",
  "3D загвар ачаалж байна": "Loading 3D model",
  "3D model viewer олдсонгүй.": "3D model viewer not found.",
  "AR-аар үзэх": "View in AR",
  "AR / 3D харах": "View in AR / 3D",
  "VR төхөөрөмжөөр үзэх": "View in VR",
  "Бүтэн дэлгэц": "Full screen",

  // Тасалбар
  "Цахим тасалбар": "Online tickets",
  "Тасалбар": "Tickets",
  "Тасалбарын төрөл, тоо, үзэх өдрөө сонгоод захиалгаа илгээнэ үү. Музейн ажилтан захиалгыг баталгаажуулна.":
    "Choose the ticket type, quantity and date, then send your booking. Museum staff will confirm it.",
  "Тасалбарын төрөл": "Ticket type",
  "Тоо ширхэг": "Quantity",
  "Үзэх өдөр": "Visit date",
  "Нэр": "Name",
  "Нэмэлт тэмдэглэл": "Notes",
  "Нийт дүн": "Total",
  "Захиалга илгээх": "Send booking",
  "Илгээж байна...": "Sending...",
  "Нэр, утас, үзэх өдрөө заавал бөглөнө үү.":
    "Please fill in your name, phone and visit date.",
  "Захиалга илгээж чадсангүй. Дахин оролдох эсвэл утсаар холбогдоно уу:":
    "We could not send your booking. Please try again or call:",
  "Захиалга илгээж чадсангүй. Түр хүлээгээд дахин оролдоно уу.":
    "We could not send your booking. Please wait a moment and try again.",
  "Захиалга амжилттай илгээгдлээ.": "Your booking has been sent.",
  "Захиалга илгээх явцад алдаа гарлаа. Дахин оролдоно уу.":
    "Something went wrong while sending your booking. Please try again.",
  "Захиалгыг ачаалж байна...": "Loading booking...",
  "Захиалга олдсонгүй": "Booking not found",
  "Захиалгын тухай": "About booking",
  "Захиалга илгээсний дараа музейн ажилтан баталгаажуулж, тантай холбогдоно. Төлбөр баталгаажмагц захиалгын холбоосоор цахим тасалбараа нээж, үүдэнд QR кодоо үзүүлнэ.":
    "After you send a booking, museum staff will confirm it and contact you. Once payment is confirmed, open your e-ticket from the booking link and show the QR code at the entrance.",
  "Цахим тасалбар бэлэн": "Your e-ticket is ready",
  "Захиалга цуцлагдсан": "Booking cancelled",
  "Захиалга хүлээн авлаа": "Booking received",
  "Захиалгын дугаар:": "Booking number:",
  "ширхэг •": "tickets •",
  "Төлбөр төлөгдсөн": "Paid",
  "Төлбөр хүлээгдэж байна": "Awaiting payment",
  "Цахим тасалбарын QR код": "E-ticket QR code",
  "QPay төлбөрийн QR код": "QPay payment QR code",
  "Музейн ажилтан захиалгыг баталгаажуулж, тантай холбогдоно. Төлбөрийг музейн касс дээр төлж болно. Төлбөр баталгаажсаны дараа энэ холбоосоор цахим тасалбараа нээнэ.":
    "Museum staff will confirm your booking and contact you. You can pay at the museum ticket desk. After payment is confirmed, open your e-ticket from this link.",
  "Лавлах утас:": "Information line:",
  "Захиалгын холбоос": "Booking link",

  // Бусад
  "Хуудас устсан эсвэл холбоос өөрчлөгдсөн байж болно.":
    "The page may have been removed or the link may have changed.",
};
