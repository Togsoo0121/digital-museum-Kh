import "./App.css";
import { lazy, Suspense, useEffect, useId, useMemo, useState } from "react";
import { db, auth } from "./firebase";
import { createQPayInvoice } from "./services/qpayService.js";
import { qrSvgDataUrl } from "../utils/qrCode.js";
import { initialLang, LANG_KEY, setLang, t, tx } from "./i18n.js";

// Админ самбарын кодыг зөвхөн /admin нээгдэх үед ачаална.
const AdminPage = lazy(() => import("./AdminPage.jsx"));

import { get, onValue, ref, set, update } from "firebase/database";

import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import {
  ArrowLeft,
  Bell,
  BookOpen,
  Building2,
  CalendarCheck,
  CircleCheck as CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FileUp,
  Globe2,
  GraduationCap,
  Headphones,
  Home,
  Image as ImageIcon,
  Layers3,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Maximize2,
  Menu,
  Music,
  Newspaper,
  Phone,
  Plus,
  QrCode,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trash2,
  Upload,
  Video,
  X,
} from "lucide-react";

const CLOUD_NAME = "dsg5ey8do";
const UPLOAD_PRESET = "museum_upload";
const LOCAL_DATA_KEY = "khentiiMuseumDataFallback";
const LOCAL_TICKET_KEY = "khentiiMuseumTicketRequests";
const LEGACY_AUTH_ROLE_KEY = "khentiiMuseumAuthRole";
const LEGACY_SLOGAN = "Virtual Museum Platform";
const DEFAULT_SLOGAN = "Цахим музей";
const MODEL_VIEWER_SRC =
  "https://unpkg.com/@google/model-viewer@4.0.0/dist/model-viewer.min.js";

const museumImages = {
  hero: "/hero-bg.jpg",
  halls: "/hero-bg.jpg",
  artifact:
    "https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=85",
  gallery:
    "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1400&q=85",
  education:
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=85",
  vr: "/hero-bg.jpg",
};

const emptyMedia = {
  images: [],
  sidePhotos: [],
  videos: [],
  audios: [],
  documents: [],
};

const defaultData = {
  museumName: "Хэнтий аймгийн музей",
  slogan: DEFAULT_SLOGAN,
  logo: "",
  logoBg: "#c48a2c",
  loader: {
    enabled: true,
    text: "Хэнтий аймгийн музей",
    subText: "Түүх • Соёл • Боловсрол",
    image: "/hero-bg.jpg",
    video: "",
  },
  heroTitle: "Хэнтий аймгийн музей",
  heroText:
    "Түүх, археологи, угсаатны зүй, боловсролын хөтөлбөр, VR/AR үзмэр, цахим тасалбар болон үзмэрийн тайлбарыг нэг дор нэгтгэсэн музейн цахим орчин.",
  heroImage: museumImages.hero,
  hallsHeroImage: museumImages.halls,
  educationHeroImage: museumImages.education,
  arVrHeroImage: museumImages.vr,
  seo: {
    title: "Хэнтий аймгийн музей | Цахим музей",
    description:
      "Хэнтий аймгийн музейн цахим платформ: үзэсгэлэн, боловсролын хөтөлбөр, цахим тасалбар, VR/AR үзмэр болон соёлын өвийн мэдээлэл.",
    keywords:
      "Хэнтий аймгийн музей, цахим музей, Монголын музей, үзэсгэлэн, боловсролын хөтөлбөр, VR/AR үзмэр",
    ogTitle: "Хэнтий аймгийн музей | Цахим музей",
    ogDescription:
      "Хэнтий нутгийн түүх, соёлын өв, үзэсгэлэн, боловсролын ажил, VR/AR үзмэрийг нэг дор үзэх цахим музей.",
    ogImage: museumImages.hero,
  },
  aboutPages: {
    greeting: {
      title: "Мэндчилгээ",
      subtitle: "Музейн захирлын мэндчилгээ",
      published: true,
      sortOrder: 1,
      directorName: "Музейн захирал",
      role: "Хэнтий аймгийн музей",
      image: museumImages.gallery,
      images: [museumImages.gallery],
      video: "",
      body: "Эрхэм зочид, судлаачид, хүүхэд залуучууд та бүхнийг Хэнтий аймгийн музейн цахим орчинд тавтай морилно уу. Манай музей Хэнтий нутгийн түүх, археологи, угсаатны зүй, байгалийн болон соёлын өвийг хадгалж хамгаалах, судлах, олон нийтэд хүртээмжтэйгээр таниулах эрхэм зорилготой. Бид уламжлалт үзэсгэлэнгээ орчин үеийн дижитал үйлчилгээ, боловсролын хөтөлбөр, VR/AR үзмэртэй хослуулан музейн шинэ туршлагыг бүрдүүлж байна.",
    },
    structure: {
      title: "МУЗЕЙН БҮТЭЦ",
      subtitle: "Байгууллагын үндсэн бүтэц, чиг үүрэг",
      published: true,
      sortOrder: 2,
      images: [museumImages.halls],
      video: "",
      body: "Хэнтий аймгийн музей нь сан хөмрөг, судалгаа шинжилгээ, үзэсгэлэн, боловсрол, олон нийттэй харилцах, дижитал контент, захиргаа аж ахуйн чиг үүргийг уялдуулан ажилладаг. Бүтцийн нэгж бүр музейн сан хөмрөгийг хамгаалах, үзэгчдэд чанартай үйлчилгээ үзүүлэх, орон нутгийн соёлын өвийг олон нийтэд тогтвортой хүргэх зорилгоор хамтран ажиллана.",
    },
    organization: {
      title: "Зохион байгуулалт",
      subtitle: "Алба, нэгжийн зохион байгуулалт",
      published: true,
      sortOrder: 3,
      images: [museumImages.gallery],
      video: "",
      description:
        "Музейн үйл ажиллагаа нь сан хөмрөгийн хамгаалалт, эрдэм шинжилгээ, үзэсгэлэнгийн зохион байгуулалт, боловсролын үйлчилгээ, олон нийттэй харилцах ажил, дижитал музейн хөгжүүлэлт гэсэн чиглэлүүдээр хэрэгжинэ.",
      departments: [
        "Сан хөмрөг, бүртгэл мэдээллийн алба",
        "Эрдэм шинжилгээ, судалгааны алба",
        "Үзэсгэлэн, тайлбар үйлчилгээний алба",
        "Боловсрол, олон нийтийн хөтөлбөрийн алба",
        "Дижитал музей, медиа хөгжүүлэлтийн алба",
      ],
    },
    intro: {
      title: "Товч танилцуулга",
      subtitle: "Үүсгэн байгуулагдсан үеэс өнөөг хүртэл",
      published: true,
      sortOrder: 4,
      images: [museumImages.vr],
      video: "",
      body: "Хэнтий аймгийн музей нь нутгийн түүх, соёлын өвийг үе үеийн судлаач, музейн ажилтнуудын хөдөлмөрөөр бүрдүүлж, өнөөдөр олон нийт, сургууль, судлаачдад нээлттэй соёл боловсролын төв болон хөгжиж байна.",
    },
  },
  timelineSlides: [
    {
      year: "1949",
      title: "Музейн эхлэл",
      image: museumImages.halls,
      desc: "Хэнтий нутагт музейн сан хөмрөг бүрдүүлэх, түүх соёлын дурсгалыг цуглуулах анхны ажлууд эхэлсэн үе.",
    },
    {
      year: "1970-аад он",
      title: "Сан хөмрөгийн баяжилт",
      image: museumImages.artifact,
      desc: "Археологи, угсаатны зүй, түүхийн баримт, ахуйн эд өлгийн зүйлсээр сан хөмрөг тогтвортой нэмэгдэж, үзэсгэлэнгийн чиглэлүүд өргөжсөн.",
    },
    {
      year: "1990-ээд он",
      title: "Олон нийтэд чиглэсэн музей",
      image: museumImages.gallery,
      desc: "Сургалт, тайлбар, судалгааны ажлыг орон нутгийн иргэд, сурагч, судлаачдад илүү хүртээмжтэй болгох шинэ хэлбэрүүд нэвтэрсэн.",
    },
    {
      year: "Өнөөдөр",
      title: "Цахим музейн шинэ шат",
      image: museumImages.vr,
      desc: "Үзэсгэлэн, боловсролын хөтөлбөр, цахим тасалбар, VR/AR үзмэр, медиа санг нэгтгэсэн ухаалаг музейн платформ болон хөгжиж байна.",
    },
  ],
  publications: [
    {
      id: "publication-research-2026",
      title: "Судалгааны эмхэтгэл",
      year: "2026",
      author: "Хэнтий аймгийн музей",
      category: "Судалгаа",
      coverImage: museumImages.gallery,
      desc: "Хэнтий нутгийн түүх, археологи, угсаатны зүйн судалгааны нийтлэл, эмхэтгэл.",
      fullDesc:
        "Хэнтий нутгийн түүх, археологи, угсаатны зүй, соёлын өвийн судалгааны өгүүлэл, эх сурвалж, тайлбар бүхий музейн хэвлэл.",
      date: "2026",
      files: [],
      published: true,
      sortOrder: 1,
    },
    {
      id: "publication-catalog-2026",
      title: "Үзэсгэлэнгийн каталог",
      year: "2026",
      author: "Хэнтий аймгийн музей",
      category: "Каталог",
      coverImage: museumImages.artifact,
      desc: "Музейн онцлох үзмэрүүдийн тайлбар, зураг, эх сурвалжийн мэдээлэл.",
      fullDesc:
        "Музейн онцлох үзмэрүүдийн зураг, тайлбар, он цаг, материал, эх сурвалжийн мэдээллийг нэгтгэсэн каталог.",
      date: "2026",
      files: [],
      published: true,
      sortOrder: 2,
    },
  ],
  transparency: [
    {
      id: "transparency-report",
      title: "Үйл ажиллагааны мэдээлэл",
      date: "2026-01-01",
      category: "Тайлан",
      desc: "Музейн төлөвлөгөө, тайлан, олон нийтэд нээлттэй мэдээллийн багц.",
      fileUrl: "",
      files: [],
      published: true,
      sortOrder: 1,
    },
    {
      id: "transparency-procurement",
      title: "Худалдан авалт ба хамтын ажиллагаа",
      date: "2026-01-01",
      category: "Зар",
      desc: "Ил тод байдлын хүрээнд нийтэлсэн зар, тайлан, хамтын ажиллагааны мэдээлэл.",
      fileUrl: "",
      files: [],
      published: true,
      sortOrder: 2,
    },
  ],
  paymentSettings: {
    mode: "demo",
    currency: "MNT",
    ticketTypes: [
      {
        id: "adult",
        name: "Том хүн",
        price: 10000,
        description: "Музейн үндсэн үзлэг",
      },
      {
        id: "student",
        name: "Оюутан / сурагч",
        price: 5000,
        description: "Сургуулийн насны болон оюутан",
      },
      {
        id: "family",
        name: "Гэр бүл",
        price: 25000,
        description: "4 хүртэл хүний багц",
      },
    ],
  },
  notifications: [],
  about:
    "Хэнтий аймгийн музей нь түүх, археологи, угсаатны зүй, соёлын өвийг хадгалж хамгаалах, судлах, олон нийтэд таниулах, хүүхэд залуучуудад өв соёлын боловсрол олгох байгууллага юм.",
  visit: {
    title: "Зочлох мэдээлэл",
    time: "Даваа-Бямба: 09:00-18:00",
    ticket:
      "Бүлгийн аялал, сургалтын хөтөлбөр, тусгай тайлбартай үзлэгийн хүсэлтийг цахимаар илгээнэ үү.",
    address: "Чингис хот, Хэнтий аймаг",
    mapEmbed:
      "https://www.google.com/maps?q=Chinggis%20City%20Khentii%20Mongolia&output=embed",
  },
  contact: {
    address: "Чингис хот, Хэнтий аймаг",
    email: "museum@khentii.mn",
    phone: "0000-0000",
  },
  floors: [
    {
      name: "1 давхар",
      title: "Өвийн угтах танхимууд",
      desc: "Музейн үндсэн чиглэл, Хэнтий нутгийн түүхэн орчин, угтах үзмэрүүдийг танилцуулна.",
      image: museumImages.halls,
      videos: [],
      halls: [
        {
          title: "Түүхийн танхим",
          shortDesc:
            "Хэнтий нутгийн түүхэн хөгжил, археологийн олдвор, баримтат өв.",
          desc: "Энэ танхим нь Хэнтий нутгийн эртний түүх, археологийн дурсгал, эзэнт гүрний үеийн өв, судалгааны үнэ цэнийг олон нийтэд ойлгомжтой хэлбэрээр хүргэнэ.",
          images: [museumImages.halls],
          sidePhotos: [],
          videos: [],
          audios: [],
          documents: [],
          exhibits: [
            {
              id: "exhibit-heritage-001",
              title: "Эртний нүүдэлчдийн хэрэглээний эдлэл",
              period: "XIII зуун",
              material: "Мод, төмөр, арьс",
              foundPlace: "Хэнтий аймаг",
              shortDesc: "Нүүдэлчдийн өдөр тутмын хэрэглээ, ур хийцийн жишээ.",
              desc: "Энэхүү үзмэр нь Хэнтий нутгийн нүүдэлчдийн ахуй, гар урлал, материал ашиглалт, тухайн үеийн соёлын харилцааг тайлбарлах чухал эх сурвалж юм.",
              images: [museumImages.artifact],
              sidePhotos: [museumImages.artifact],
              videos: [],
              audios: [],
              documents: [],
            },
          ],
        },
      ],
    },
  ],
  educationPrograms: [
    {
      title: "Сургуулийн музейн хичээл",
      audience: "ЕБС-ийн сурагчид",
      type: "Танхимын хөтөлбөр",
      desc: "Түүх, нийгэм, эх хэл, урлагийн хичээлтэй уялдсан музейн тайлбар, даалгавар, хэлэлцүүлэг.",
      resources: [],
      videos: [],
    },
    {
      title: "Дижитал өвийн хичээл",
      audience: "Багш, сурагч, гэр бүл",
      type: "Цахим сургалт",
      desc: "Үзмэрийн зураг, QR тайлбар, богино видео, аудио эх сурвалж ашиглан өв соёлыг зайнаас судлах хичээл.",
      resources: [],
      videos: [],
    },
    {
      title: "Сургуулийн хамтын ажиллагаа",
      audience: "Сургууль, дугуйлан",
      type: "Хамтын төсөл",
      desc: "Сургалтын төлөвлөгөө, музейн аялал, бүтээлч даалгавар, судалгааны өдөрлөгийг хамтран зохион байгуулна.",
      resources: [],
      videos: [],
    },
  ],
  arVrItems: [],
  exhibitions: [],
  introVideo: { title: "", titleEn: "", url: "" },
  guides: [],
  news: [
    {
      title: "Боловсролын аяллын хүсэлтийг цахимаар авна",
      desc: "Сурагчдын бүлэг, байгууллага, гэр бүлүүд музейн боловсролын аяллын хүсэлтээ урьдчилан илгээх боломжтой.",
      date: new Date().toISOString().slice(0, 10),
    },
  ],
  ticketRequests: [],
};

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function textValue(value, fallback = "") {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (value && typeof value === "object") {
    return (
      value.mn ||
      value.mongolian ||
      value.en ||
      value.value ||
      value.url ||
      value.src ||
      fallback
    );
  }
  return fallback;
}

function mediaList(value) {
  return safeArray(value)
    .map((item) => textValue(item))
    .filter(Boolean);
}

// Cloudinary-ийн зургийг тохирох хэмжээ, формат (WebP/AVIF), чанараар нь
// дуудна. Бусад холбоосыг хэвээр нь үлдээнэ.
function cdnImage(url = "", width = 1600) {
  const value = String(url || "");
  const marker = "/image/upload/";
  if (!value.includes("res.cloudinary.com") || !value.includes(marker)) {
    return value;
  }
  const [base, rest] = value.split(marker);
  // Аль хэдийн хувиргалттай (жишээ нь w_ эсвэл f_) холбоосыг хөндөхгүй.
  if (/^[a-z]{1,3}_[^/]*\//.test(rest)) return value;
  return `${base}${marker}f_auto,q_auto,c_limit,w_${width}/${rest}`;
}

// Зөвхөн http(s) болон сайтын дотоод холбоосыг зөвшөөрнө
// (javascript:, data: зэрэг аюултай холбоосыг хаана).
function safeUrl(value = "") {
  const url = String(value || "").trim();
  if (!url) return "";
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:"
      ? parsed.href
      : "";
  } catch {
    return "";
  }
}

function normalizeFileItem(item = {}) {
  if (typeof item === "string") {
    const url = safeUrl(item);
    return {
      id: stableHash(item),
      title: item.split("/").pop() || "Файл",
      url,
      type: fileTypeFromUrl(url),
    };
  }
  const url = safeUrl(textValue(item.url || item.src || item.file));
  return {
    id: textValue(item.id, stableHash(`${item.title || ""}-${url}`)),
    title: textValue(item.title, url.split("/").pop() || "Файл"),
    url,
    type: textValue(item.type, fileTypeFromUrl(url)),
  };
}

function fileTypeFromUrl(url = "") {
  const clean = textValue(url).split("?")[0].toLowerCase();
  if (clean.endsWith(".pdf")) return "pdf";
  if (clean.endsWith(".doc") || clean.endsWith(".docx")) return "docx";
  if (clean.endsWith(".zip") || clean.endsWith(".rar")) return "zip";
  if (/\.(png|jpe?g|webp|gif)$/i.test(clean)) return "image";
  return "file";
}

function createId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// Cloudinary-ийн үнэгүй багцын хязгаар: зураг, PDF 10 MB, видео 100 MB.
const CLOUDINARY_FILE_LIMIT = 10 * 1024 * 1024;
const CLOUDINARY_VIDEO_LIMIT = 100 * 1024 * 1024;
const CHUNK_SIZE = 6 * 1024 * 1024;
const IMAGE_TARGET_BYTES = 9 * 1024 * 1024;

function formatBytes(bytes = 0) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function translateUploadError(message = "") {
  if (!message) return "";
  const tooLarge = message.match(/Got (\d+)\. Maximum is (\d+)/);
  if (tooLarge) {
    return `Файл хэт том байна (${formatBytes(
      Number(tooLarge[1])
    )}). Дээд хэмжээ ${formatBytes(Number(tooLarge[2]))}.`;
  }
  return message;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(error);
    };
    image.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

// Зургийг 9 MB-аас бага болтол хэмжээ, чанарыг нь бага багаар бууруулна.
// GIF, SVG болон аль хэдийн жижиг зургийг хөндөхгүй.
async function shrinkImage(file) {
  const skip = ["image/gif", "image/svg+xml"];
  if (skip.includes(file.type) || file.size <= IMAGE_TARGET_BYTES) return file;
  try {
    const image = await loadImage(file);
    const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
    let maxSide = 4096;
    let quality = 0.9;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await canvasToBlob(canvas, outputType, quality);
      if (blob && blob.size <= IMAGE_TARGET_BYTES) {
        const extension = outputType === "image/webp" ? "webp" : "jpg";
        const name = file.name.replace(/\.[^.]+$/, "") + `.${extension}`;
        return new File([blob], name, { type: outputType });
      }
      if (quality > 0.72) quality -= 0.08;
      else maxSide = Math.round(maxSide * 0.8);
    }
  } catch (error) {
    console.error("Image shrink failed:", error);
  }
  return file;
}

async function uploadOnce(endpoint, file, fields) {
  const formData = new FormData();
  formData.append("file", file);
  Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
  const response = await fetch(endpoint, { method: "POST", body: formData });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, data };
}

// Том файлыг 6 MB-аар хувааж дараалан илгээнэ (Cloudinary chunked upload).
async function uploadInChunks(endpoint, file, fields, onProgress) {
  const uploadId = `museum-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  let last = { ok: false, data: {} };
  for (let start = 0; start < file.size; start += CHUNK_SIZE) {
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const formData = new FormData();
    formData.append("file", file.slice(start, end), file.name);
    Object.entries(fields).forEach(([key, value]) => formData.append(key, value));
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "X-Unique-Upload-Id": uploadId,
        "Content-Range": `bytes ${start}-${end - 1}/${file.size}`,
      },
      body: formData,
    });
    const data = await response.json().catch(() => ({}));
    last = { ok: response.ok, data };
    if (!response.ok) return last;
    onProgress?.(Math.round((end / file.size) * 100));
  }
  return last;
}

// Захиалгын дугаар таамаглахад хэцүү байх ёстой: зочин зөвхөн өөрийн
// холбоосоор захиалгаа харна.
function createOrderId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "");
  }
  return `${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2)}${Math.random().toString(36).slice(2)}`;
}

function readLocalTickets() {
  try {
    return JSON.parse(window.localStorage.getItem(LOCAL_TICKET_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeLocalTickets(requests) {
  window.localStorage.setItem(LOCAL_TICKET_KEY, JSON.stringify(requests));
}

function readLocalData() {
  try {
    const saved = window.localStorage.getItem(LOCAL_DATA_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

function writeLocalData(data) {
  try {
    window.localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Local data fallback write error:", error);
  }
}

function mergeTickets(primary, secondary) {
  const seen = new Set();
  return [...safeArray(primary), ...safeArray(secondary)].filter((item) => {
    const key = item.id || `${item.name}-${item.phone}-${item.date}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function qrUrl(url, size = 320) {
  return qrSvgDataUrl(url, size);
}

function exhibitPublicPath(exhibit, floorIndex, hallIndex, exhibitIndex) {
  const id = textValue(exhibit?.id);
  if (id) return `/exhibit/${encodeURIComponent(id)}`;
  return `/exhibit/${floorIndex}/${hallIndex}/${exhibitIndex}`;
}

function exhibitPublicUrl(exhibit, floorIndex, hallIndex, exhibitIndex) {
  return `${window.location.origin}${exhibitPublicPath(
    exhibit,
    floorIndex,
    hallIndex,
    exhibitIndex
  )}`;
}

function stableHash(value) {
  const input = textValue(value);
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash * 31 + input.charCodeAt(index)) >>> 0;
  }
  return hash.toString(36);
}

function fallbackExhibitId(floorIndex, hallIndex, exhibitIndex, exhibit = {}) {
  const seed = [
    floorIndex,
    hallIndex,
    exhibitIndex,
    textValue(exhibit.title),
    textValue(exhibit.period),
    textValue(exhibit.foundPlace),
  ].join("|");
  return `legacy-exhibit-${floorIndex + 1}-${hallIndex + 1}-${stableHash(
    seed
  )}`;
}

function paymentStatusKey(status) {
  const value = textValue(status, "pending");
  if (value === "paid" || value === "Баталгаажсан") return "paid";
  if (value === "cancelled" || value === "Цуцалсан") return "cancelled";
  return "pending";
}

function getPathParts() {
  return window.location.pathname.split("/").filter(Boolean);
}

function isDirectVideo(url) {
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(url || "");
}

function isDirectImage(url) {
  return /\.(jpg|jpeg|png|webp|avif)(\?|#|$)/i.test(url || "");
}

function isModel3d(url) {
  return /\.(glb|gltf)(\?|#|$)/i.test(url || "");
}

function isYoutube(url) {
  return /youtube\.com|youtu\.be/i.test(url || "");
}

function youtubeEmbed(url) {
  const value = textValue(url);
  const short = value.match(/youtu\.be\/([^?&]+)/);
  const long = value.match(/[?&]v=([^?&]+)/);
  const embed = value.match(/youtube\.com\/embed\/([^?&]+)/);
  const id = short?.[1] || long?.[1] || embed?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : value;
}

function requestFullscreen(elementId) {
  const element = document.getElementById(elementId);
  if (!element) return;
  const request =
    element.requestFullscreen ||
    element.webkitRequestFullscreen ||
    element.msRequestFullscreen;
  if (request) request.call(element);
}

async function activateModelAr(elementId) {
  const element = document.getElementById(elementId);
  const viewer = element?.querySelector("model-viewer");

  if (!viewer) {
    alert("3D model viewer олдсонгүй.");
    return;
  }

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  if (isMobile && viewer.activateAR) {
    try {
      await viewer.activateAR();
      return;
    } catch (error) {
      console.warn("AR not available:", error);
    }
  }

  requestFullscreen(elementId);
}
function upsertMeta(selector, attributes) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement("meta");
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => {
    element.setAttribute(key, value || "");
  });
}

function normalizeTicket(request = {}) {
  const ticketType = textValue(
    request.ticketType,
    textValue(request.type, "Том хүн")
  );
  const quantity = Math.max(1, Number(request.quantity || request.guests || 1));
  const unitPrice = Number(request.unitPrice || request.price || 0);
  const totalAmount = Number(request.totalAmount || unitPrice * quantity || 0);
  const createdAt = textValue(request.createdAt, new Date().toISOString());
  return {
    ...request,
    id: textValue(request.id, createId()),
    name: textValue(request.name),
    phone: textValue(request.phone),
    email: textValue(request.email),
    date: textValue(request.date),
    guests: textValue(request.guests, String(quantity)),
    ticketType,
    quantity,
    unitPrice,
    totalAmount,
    currency: textValue(request.currency, "MNT"),
    note: textValue(request.note),
    status: textValue(request.status, "pending"),
    paymentStatus: textValue(
      request.paymentStatus,
      textValue(request.status, "pending")
    ),
    paymentMode: textValue(request.paymentMode, "demo"),
    invoiceId: textValue(request.invoiceId),
    paymentUrl: textValue(request.paymentUrl),
    qpayPayload: textValue(request.qpayPayload),
    paidAt: textValue(request.paidAt),
    cancelledAt: textValue(request.cancelledAt),
    createdAt,
    source: textValue(request.source, "firebase"),
  };
}

function normalizeTicketType(item = {}) {
  return {
    id: textValue(
      item.id,
      `ticket-${stableHash(item.name || item.title || "ticket")}`
    ),
    name: textValue(item.name || item.title, "Тасалбар"),
    price: Number(item.price || 0),
    description: textValue(item.description || item.desc),
  };
}

function normalizePaymentSettings(settings = {}) {
  const mode = textValue(settings.mode, defaultData.paymentSettings.mode);
  return {
    mode: mode === "live" ? "live" : "demo",
    currency: textValue(settings.currency, "MNT"),
    ticketTypes: safeArray(
      settings.ticketTypes?.length
        ? settings.ticketTypes
        : defaultData.paymentSettings.ticketTypes
    ).map(normalizeTicketType),
  };
}

function normalizeNotification(item = {}) {
  return {
    id: textValue(
      item.id,
      `notification-${stableHash(
        `${item.orderId || ""}-${item.createdAt || ""}`
      )}`
    ),
    type: textValue(item.type, "ticket"),
    title: textValue(item.title, "New ticket request"),
    orderId: textValue(item.orderId),
    customerName: textValue(item.customerName),
    phone: textValue(item.phone),
    email: textValue(item.email),
    contact: textValue(item.contact || item.phone || item.email),
    ticketType: textValue(item.ticketType),
    quantity: Number(item.quantity || 1),
    totalAmount: Number(item.totalAmount || 0),
    paymentStatus: textValue(item.paymentStatus, "pending"),
    createdAt: textValue(item.createdAt, new Date().toISOString()),
    read: Boolean(item.read),
  };
}

function normalizeEducation(item = {}) {
  return {
    title: textValue(item.title, "Боловсролын хөтөлбөр"),
    titleEn: textValue(item.titleEn),
    audience: textValue(item.audience),
    audienceEn: textValue(item.audienceEn),
    type: textValue(item.type),
    desc: textValue(item.desc),
    descEn: textValue(item.descEn),
    resources: mediaList(item.resources),
    videos: mediaList(item.videos),
  };
}

function normalizeArVr(item = {}) {
  return {
    title: textValue(item.title, "VR/AR үзмэр"),
    type: textValue(item.type, "VR video"),
    desc: textValue(item.desc),
    url: textValue(item.url),
    fallbackVideo: textValue(item.fallbackVideo),
    thumbnail: textValue(item.thumbnail, museumImages.vr),
  };
}

// Хөгжүүлэлтийн үед туршилтаар нэмсэн гадаадын/жишээ медиа. Эдгээр нь өмнөх
// хувилбарт Firebase руу автоматаар хадгалагдсан байж болох тул олон нийтийн
// хуудсанд харуулахгүй.
const PLACEHOLDER_MEDIA_HOSTS = [
  "modelviewer.dev/shared-assets",
  "HDdqd8c_-hY",
  "gPfX1ASO3nQ",
  "GcGnhTci5Wc",
  "/models/mongol-sword.glb",
  "/models/horse-statue.glb",
  "/models/warrior-helmet.glb",
];

// Admin-ээс дутуу оруулсан (жишээ нь 1–2 үсэгтэй нэр эсвэл жишээ загвар)
// үзмэрийг олон нийтийн хуудсанд харуулахгүй.
function isPublicArVrItem(item = {}) {
  const title = textValue(item.title).trim();
  const url = textValue(item.url);
  if (title.length < 3) return false;
  if (!url && !textValue(item.fallbackVideo)) return false;
  return !PLACEHOLDER_MEDIA_HOSTS.some((host) => url.includes(host));
}

function cleanArVrItems(items = []) {
  return safeArray(items).map(normalizeArVr);
}

function isPlaceholderPhone(value = "") {
  return !/[1-9]/.test(String(value));
}

function normalizeSeo(seo = {}) {
  const legacyTitle = "Хэнтий музей | Virtual Museum";
  const title = textValue(seo.title, defaultData.seo.title);
  const ogTitle = textValue(
    seo.ogTitle,
    textValue(seo.title, defaultData.seo.ogTitle)
  );
  return {
    title: title === legacyTitle ? defaultData.seo.title : title,
    description: textValue(seo.description, defaultData.seo.description),
    keywords: textValue(seo.keywords, defaultData.seo.keywords),
    ogTitle: ogTitle === legacyTitle ? defaultData.seo.ogTitle : ogTitle,
    ogDescription: textValue(
      seo.ogDescription,
      textValue(seo.description, defaultData.seo.ogDescription)
    ),
    ogImage: textValue(seo.ogImage, defaultData.seo.ogImage),
  };
}

function normalizeAboutPages(aboutPages = {}) {
  const source = aboutPages || {};
  return {
    greeting: {
      ...defaultData.aboutPages.greeting,
      ...(source.greeting || {}),
      title: textValue(
        source.greeting?.title,
        defaultData.aboutPages.greeting.title
      ),
      subtitle: textValue(
        source.greeting?.subtitle,
        defaultData.aboutPages.greeting.subtitle
      ),
      published:
        typeof source.greeting?.published === "boolean"
          ? source.greeting.published
          : defaultData.aboutPages.greeting.published,
      sortOrder: Number(
        source.greeting?.sortOrder || defaultData.aboutPages.greeting.sortOrder
      ),
      directorName: textValue(
        source.greeting?.directorName,
        defaultData.aboutPages.greeting.directorName
      ),
      role: textValue(
        source.greeting?.role,
        defaultData.aboutPages.greeting.role
      ),
      image: textValue(
        source.greeting?.image,
        defaultData.aboutPages.greeting.image
      ),
      images: mediaList(
        source.greeting?.images?.length
          ? source.greeting.images
          : defaultData.aboutPages.greeting.images
      ),
      video: textValue(source.greeting?.video),
      body: textValue(
        source.greeting?.body,
        defaultData.aboutPages.greeting.body
      ),
    },
    structure: {
      ...defaultData.aboutPages.structure,
      ...(source.structure || {}),
      title: textValue(
        source.structure?.title,
        defaultData.aboutPages.structure.title
      ),
      subtitle: textValue(
        source.structure?.subtitle,
        defaultData.aboutPages.structure.subtitle
      ),
      published:
        typeof source.structure?.published === "boolean"
          ? source.structure.published
          : defaultData.aboutPages.structure.published,
      sortOrder: Number(
        source.structure?.sortOrder ||
          defaultData.aboutPages.structure.sortOrder
      ),
      images: mediaList(
        source.structure?.images?.length
          ? source.structure.images
          : defaultData.aboutPages.structure.images
      ),
      video: textValue(source.structure?.video),
      body: textValue(
        source.structure?.body,
        defaultData.aboutPages.structure.body
      ),
    },
    organization: {
      ...defaultData.aboutPages.organization,
      ...(source.organization || {}),
      title: textValue(
        source.organization?.title,
        defaultData.aboutPages.organization.title
      ),
      subtitle: textValue(
        source.organization?.subtitle,
        defaultData.aboutPages.organization.subtitle
      ),
      published:
        typeof source.organization?.published === "boolean"
          ? source.organization.published
          : defaultData.aboutPages.organization.published,
      sortOrder: Number(
        source.organization?.sortOrder ||
          defaultData.aboutPages.organization.sortOrder
      ),
      images: mediaList(
        source.organization?.images?.length
          ? source.organization.images
          : defaultData.aboutPages.organization.images
      ),
      video: textValue(source.organization?.video),
      description: textValue(
        source.organization?.description,
        defaultData.aboutPages.organization.description
      ),
      departments: safeArray(
        source.organization?.departments?.length
          ? source.organization.departments
          : defaultData.aboutPages.organization.departments
      ).map((item) => textValue(item)),
    },
    intro: {
      ...defaultData.aboutPages.intro,
      ...(source.intro || {}),
      title: textValue(source.intro?.title, defaultData.aboutPages.intro.title),
      subtitle: textValue(
        source.intro?.subtitle,
        defaultData.aboutPages.intro.subtitle
      ),
      published:
        typeof source.intro?.published === "boolean"
          ? source.intro.published
          : defaultData.aboutPages.intro.published,
      sortOrder: Number(
        source.intro?.sortOrder || defaultData.aboutPages.intro.sortOrder
      ),
      images: mediaList(
        source.intro?.images?.length
          ? source.intro.images
          : defaultData.aboutPages.intro.images
      ),
      video: textValue(source.intro?.video),
      body: textValue(source.intro?.body, defaultData.aboutPages.intro.body),
    },
  };
}

function normalizeTimelineSlide(item = {}) {
  return {
    id: textValue(
      item.id,
      `timeline-${stableHash(`${item.year || ""}-${item.title || ""}`)}`
    ),
    year: textValue(item.year, "Он цаг"),
    title: textValue(item.title, "Түүхэн үе"),
    image: textValue(item.image, museumImages.halls),
    desc: textValue(item.desc),
  };
}

function normalizePublication(item = {}) {
  return {
    id: textValue(
      item.id,
      `publication-${stableHash(
        `${item.title || ""}-${item.year || item.date || ""}`
      )}`
    ),
    title: textValue(item.title, "Гарчиг"),
    year: textValue(item.year, textValue(item.date)),
    date: textValue(item.date, textValue(item.year)),
    author: textValue(item.author || item.editor, "Хэнтий аймгийн музей"),
    category: textValue(item.category, "Ном хэвлэл"),
    coverImage: textValue(item.coverImage || item.image, museumImages.gallery),
    desc: textValue(item.desc, textValue(item.fullDesc)),
    fullDesc: textValue(item.fullDesc, textValue(item.desc)),
    files: safeArray(item.files?.length ? item.files : item.attachments).map(
      normalizeFileItem
    ),
    published: typeof item.published === "boolean" ? item.published : true,
    sortOrder: Number(item.sortOrder || 0),
  };
}

function normalizeTransparency(item = {}) {
  const primaryFile = textValue(item.fileUrl || item.url);
  const files = safeArray(item.files).map(normalizeFileItem);
  if (primaryFile && !files.some((file) => file.url === primaryFile)) {
    files.unshift(normalizeFileItem({ title: item.title, url: primaryFile }));
  }
  return {
    id: textValue(
      item.id,
      `transparency-${stableHash(`${item.title || ""}-${item.date || ""}`)}`
    ),
    title: textValue(item.title, "Ил тод мэдээлэл"),
    date: textValue(item.date, new Date().toISOString().slice(0, 10)),
    category: textValue(item.category, "Мэдээлэл"),
    desc: textValue(item.desc || item.description),
    fileUrl: primaryFile,
    files,
    published: typeof item.published === "boolean" ? item.published : true,
    sortOrder: Number(item.sortOrder || 0),
  };
}

function normalizeFloor(floor = {}, floorIndex = 0) {
  return {
    name: textValue(floor.name, "Давхар"),
    nameEn: textValue(floor.nameEn),
    title: textValue(floor.title, "Давхрын танхимууд"),
    titleEn: textValue(floor.titleEn),
    desc: textValue(floor.desc),
    descEn: textValue(floor.descEn),
    image: textValue(floor.image),
    videos: mediaList(floor.videos),
    halls: safeArray(floor.halls).map((hall, hallIndex) => ({
      title: textValue(hall?.title, "Танхим"),
      titleEn: textValue(hall?.titleEn),
      category: textValue(hall?.category, textValue(floor.name, "Танхим")),
      shortDesc: textValue(hall?.shortDesc, textValue(hall?.desc)),
      shortDescEn: textValue(hall?.shortDescEn),
      desc: textValue(hall?.desc, textValue(hall?.shortDesc)),
      descEn: textValue(hall?.descEn),
      images: mediaList(hall?.images),
      sidePhotos: mediaList(hall?.sidePhotos),
      videos: mediaList(hall?.videos),
      audios: mediaList(hall?.audios).concat(
        textValue(hall?.audio) ? [textValue(hall.audio)] : []
      ),
      documents: mediaList(hall?.documents),
      exhibits: safeArray(hall?.exhibits).map((exhibit, exhibitIndex) => ({
        id: textValue(
          exhibit?.id,
          fallbackExhibitId(floorIndex, hallIndex, exhibitIndex, exhibit)
        ),
        title: textValue(exhibit?.title, "Үзмэр"),
        titleEn: textValue(exhibit?.titleEn),
        category: textValue(exhibit?.category, "Үзмэр"),
        period: textValue(exhibit?.period),
        material: textValue(exhibit?.material),
        foundPlace: textValue(exhibit?.foundPlace),
        shortDesc: textValue(exhibit?.shortDesc, textValue(exhibit?.desc)),
        shortDescEn: textValue(exhibit?.shortDescEn),
        desc: textValue(exhibit?.desc, textValue(exhibit?.shortDesc)),
        descEn: textValue(exhibit?.descEn),
        images: mediaList(exhibit?.images),
        sidePhotos: mediaList(exhibit?.sidePhotos),
        videos: mediaList(exhibit?.videos),
        audios: mediaList(exhibit?.audios).concat(
          textValue(exhibit?.audio) ? [textValue(exhibit.audio)] : []
        ),
        documents: mediaList(exhibit?.documents),
      })),
    })),
  };
}

function safeData(saved) {
  const hasSaved = saved && typeof saved === "object";
  const source = hasSaved ? saved : defaultData;
  const floors =
    hasSaved && Array.isArray(saved.floors) && saved.floors.length
      ? saved.floors
      : defaultData.floors;

  return {
    ...defaultData,
    ...source,
    museumName: textValue(source.museumName, defaultData.museumName),
    slogan:
      textValue(source.slogan) === LEGACY_SLOGAN
        ? DEFAULT_SLOGAN
        : textValue(source.slogan, defaultData.slogan),
    logo: textValue(source.logo),
    logoBg: textValue(source.logoBg, defaultData.logoBg),
    heroTitle: textValue(source.heroTitle, defaultData.heroTitle),
    heroText: textValue(source.heroText, defaultData.heroText),
    heroImage: textValue(source.heroImage, defaultData.heroImage),
    hallsHeroImage: textValue(
      source.hallsHeroImage,
      defaultData.hallsHeroImage
    ),
    educationHeroImage: textValue(
      source.educationHeroImage,
      defaultData.educationHeroImage
    ),
    arVrHeroImage: textValue(source.arVrHeroImage, defaultData.arVrHeroImage),
    seo: normalizeSeo(source.seo || {}),
    aboutPages: normalizeAboutPages(source.aboutPages || {}),
    timelineSlides:
      hasSaved && Array.isArray(source.timelineSlides)
        ? source.timelineSlides.map(normalizeTimelineSlide)
        : defaultData.timelineSlides,
    publications:
      hasSaved && Array.isArray(source.publications)
        ? source.publications.map(normalizePublication)
        : defaultData.publications,
    transparency:
      hasSaved && Array.isArray(source.transparency)
        ? source.transparency.map(normalizeTransparency)
        : defaultData.transparency,
    paymentSettings: normalizePaymentSettings(source.paymentSettings || {}),
    notifications: safeArray(source.notifications).map(normalizeNotification),
    about: textValue(source.about, defaultData.about),
    loader: {
      ...defaultData.loader,
      ...(source.loader || {}),
      enabled:
        typeof source.loader?.enabled === "boolean"
          ? source.loader.enabled
          : defaultData.loader.enabled,
      text: textValue(source.loader?.text, defaultData.loader.text),
      subText: textValue(source.loader?.subText, defaultData.loader.subText),
      image: textValue(source.loader?.image, defaultData.loader.image),
      video: textValue(source.loader?.video),
    },
    visit: {
      ...defaultData.visit,
      ...(source.visit || {}),
      title: textValue(source.visit?.title, defaultData.visit.title),
      time: textValue(source.visit?.time, defaultData.visit.time),
      ticket: textValue(source.visit?.ticket, defaultData.visit.ticket),
      address: textValue(source.visit?.address, defaultData.visit.address),
      mapEmbed: textValue(source.visit?.mapEmbed, defaultData.visit.mapEmbed),
    },
    contact: {
      ...defaultData.contact,
      ...(source.contact || {}),
      address: textValue(source.contact?.address, defaultData.contact.address),
      email: textValue(source.contact?.email, defaultData.contact.email),
      phone: textValue(source.contact?.phone, defaultData.contact.phone),
    },
    educationPrograms:
      hasSaved && Array.isArray(source.educationPrograms)
        ? source.educationPrograms.map(normalizeEducation)
        : defaultData.educationPrograms,
    arVrItems:
      hasSaved && Array.isArray(source.arVrItems)
        ? cleanArVrItems(source.arVrItems)
        : defaultData.arVrItems,
    news: hasSaved
      ? safeArray(source.news).map((item) => ({
          title: textValue(item?.title, "Мэдээ"),
          titleEn: textValue(item?.titleEn),
          desc: textValue(item?.desc),
          descEn: textValue(item?.descEn),
          date: textValue(item?.date),
        }))
      : defaultData.news,
    exhibitions: safeArray(source.exhibitions).map(normalizeExhibition),
    introVideo: {
      title: textValue(source.introVideo?.title),
      titleEn: textValue(source.introVideo?.titleEn),
      url: safeUrl(textValue(source.introVideo?.url)),
    },
    guides: safeArray(source.guides)
      .map(normalizeGuide)
      .filter((item) => item.url),
    ticketRequests: safeArray(source.ticketRequests).map(normalizeTicket),
    floors: floors.map(normalizeFloor),
  };
}

function normalizeExhibition(item = {}) {
  return {
    id: textValue(item.id, stableHash(`${item.title || ""}-${item.startDate || ""}`)),
    title: textValue(item.title, "Үзэсгэлэн"),
    titleEn: textValue(item.titleEn),
    desc: textValue(item.desc),
    descEn: textValue(item.descEn),
    image: safeUrl(textValue(item.image)),
    startDate: textValue(item.startDate),
    endDate: textValue(item.endDate),
  };
}

function normalizeGuide(item = {}) {
  return {
    id: textValue(item.id, stableHash(`${item.language || ""}-${item.url || ""}`)),
    language: textValue(item.language, "Монгол"),
    url: safeUrl(textValue(item.url)),
  };
}

export default function App() {
  const [lang, setLangState] = useState(initialLang);
  // Энэ рендерийн бүх хүүхэд компонент t()/tx()-ээр сонгосон хэлийг уншина.
  setLang(lang);
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authUser, setAuthUser] = useState(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [adminCheck, setAdminCheck] = useState("idle");
  const [ticketOrders, setTicketOrders] = useState([]);
  const [adminNotifications, setAdminNotifications] = useState([]);
  const [publicOrder, setPublicOrder] = useState(null);
  const [publicOrderStatus, setPublicOrderStatus] = useState("idle");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState("");
  const [dbStatus, setDbStatus] = useState("");
  const [dbError, setDbError] = useState("");
  const [routeTick, setRouteTick] = useState(0);
  const [selectedFloor, setSelectedFloor] = useState(0);

  const pathParts = getPathParts();
  const page = pathParts[0] || "home";
  const subPage = pathParts[1] || "";
  const floorSlug = pathParts[1];
  const hallSlug = pathParts[2];
  const exhibitSlug = pathParts[3];

  const isAdminPage = page === "admin";
  const isAboutPage = page === "about";
  const isHallsPage = page === "halls";
  const isEducationPage = page === "education";
  const isArVrPage = page === "vr-ar" || page === "ar-vr";
  const isPublicationsPage = page === "publications";
  const isPublicationDetailPage = page === "publication";
  const isTransparencyPage = page === "transparency";
  const isTicketPage = page === "ticket";
  const isHallDetailPage = page === "hall";
  const isExhibitDetailPage = page === "exhibit";

  const navigate = (path) => {
    window.history.pushState({}, "", path);
    setMenuOpen(false);
    setRouteTick((value) => value + 1);
    setTimeout(() => {
      const hash = window.location.hash.replace("#", "");
      if (hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }, 80);
  };

  useEffect(() => {
    const onPop = () => setRouteTick((value) => value + 1);
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("popstate", onPop);
    window.addEventListener("scroll", onScroll);
    onScroll();

    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    const start = Date.now();
    const finishLoading = () => {
      const elapsed = Date.now() - start;
      window.setTimeout(
        () => mounted && setLoading(false),
        Math.max(0, 850 - elapsed)
      );
    };

    window.localStorage.removeItem(LEGACY_AUTH_ROLE_KEY);
    const authUnsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      setAuthUser(user);
      if (!user) {
        setAdminLoggedIn(false);
        setAdminCheck("idle");
        return;
      }
      setAdminCheck("checking");
      try {
        const snapshot = await get(ref(db, `admins/${user.uid}`));
        if (!mounted) return;
        const isAdmin = snapshot.val() === true;
        setAdminLoggedIn(isAdmin);
        setAdminCheck(isAdmin ? "admin" : "denied");
      } catch (error) {
        console.error("Admin role check failed:", error);
        if (!mounted) return;
        setAdminLoggedIn(false);
        setAdminCheck("denied");
      }
    });

    const dataRef = ref(db, "museumData");
    const unsubscribe = onValue(
      dataRef,
      (snapshot) => {
        if (!mounted) return;
        const localSaved = readLocalData();
        const nextData = snapshot.exists()
          ? safeData(snapshot.val())
          : safeData(localSaved || defaultData);
        const localTickets = readLocalTickets().map(normalizeTicket);
        const mergedData = {
          ...nextData,
          ticketRequests: mergeTickets(nextData.ticketRequests, localTickets),
        };
        setData(mergedData);
        writeLocalData(mergedData);
        setDbStatus(
          snapshot.exists()
            ? "Firebase өгөгдөл уншигдлаа."
            : "Firebase өгөгдөл хоосон тул local fallback ашиглаж байна."
        );
        setDbError("");
        finishLoading();
      },
      (error) => {
        console.error("Firebase read error:", error);
        if (!mounted) return;
        const localTickets = readLocalTickets().map(normalizeTicket);
        const localData = safeData(readLocalData() || defaultData);
        setData({
          ...localData,
          ticketRequests: mergeTickets(localData.ticketRequests, localTickets),
        });
        setDbStatus("Local fallback идэвхтэй.");
        setDbError(
          "Firebase database унших боломжгүй байна. Local fallback ашиглаж байна. Database rules болон Firebase тохиргоог шалгана уу."
        );
        finishLoading();
      }
    );

    const hardStop = window.setTimeout(() => setLoading(false), 3200);
    return () => {
      mounted = false;
      window.clearTimeout(hardStop);
      unsubscribe();
      authUnsubscribe();
    };
  }, []);

  // Тасалбарын захиалга, мэдэгдлийг зөвхөн админ уншина.
  useEffect(() => {
    if (!adminLoggedIn) {
      setTicketOrders([]);
      setAdminNotifications([]);
      return undefined;
    }
    const ordersUnsubscribe = onValue(
      ref(db, "ticketOrders"),
      (snapshot) => {
        const value = snapshot.val() || {};
        setTicketOrders(Object.values(value).map(normalizeTicket));
      },
      (error) => console.error("Ticket orders read error:", error)
    );
    const notificationsUnsubscribe = onValue(
      ref(db, "adminNotifications"),
      (snapshot) => {
        const value = snapshot.val() || {};
        setAdminNotifications(
          Object.values(value)
            .map(normalizeNotification)
            .sort((a, b) => String(b.createdAt).localeCompare(a.createdAt))
        );
      },
      (error) => console.error("Notifications read error:", error)
    );
    return () => {
      ordersUnsubscribe();
      notificationsUnsubscribe();
    };
  }, [adminLoggedIn]);

  // Хуучин хувилбарт museumData дотор хадгалагдсан захиалгыг (олон нийтэд
  // харагддаг байсан) админ нэвтрэх үед тусдаа хаалттай зам руу шилжүүлнэ.
  useEffect(() => {
    // source: "local" гэсэн захиалга ч museumData-д ил хадгалагдсан байж
    // болох тул бүгдийг нь шилжүүлнэ.
    const legacyOrders = safeArray(data.ticketRequests);
    const legacyNotifications = safeArray(data.notifications);
    if (!adminLoggedIn || (!legacyOrders.length && !legacyNotifications.length)) {
      return;
    }
    const updates = {};
    legacyOrders.forEach((order) => {
      updates[`ticketOrders/${order.id}`] = normalizeTicket(order);
    });
    legacyNotifications.forEach((item) => {
      updates[`adminNotifications/${item.id}`] = normalizeNotification(item);
    });
    updates["museumData/ticketRequests"] = null;
    updates["museumData/notifications"] = null;
    update(ref(db), updates).catch((error) =>
      console.error("Legacy ticket migration failed:", error)
    );
  }, [adminLoggedIn, data.ticketRequests, data.notifications]);

  // Зочин өөрийн захиалгын холбоосоор (/ticket/<id>) орж ирэхэд тухайн
  // ганц захиалгыг уншина.
  useEffect(() => {
    if (!isTicketPage || !subPage) {
      setPublicOrder(null);
      setPublicOrderStatus("idle");
      return;
    }
    const localOrder = readLocalTickets()
      .map(normalizeTicket)
      .find((order) => order.id === subPage);
    setPublicOrderStatus("loading");
    get(ref(db, `ticketOrders/${subPage}`))
      .then((snapshot) => {
        const order = snapshot.exists()
          ? normalizeTicket(snapshot.val())
          : localOrder || null;
        setPublicOrder(order);
        setPublicOrderStatus(order ? "ready" : "missing");
      })
      .catch(() => {
        setPublicOrder(localOrder || null);
        setPublicOrderStatus(localOrder ? "ready" : "missing");
      });
  }, [isTicketPage, subPage, routeTick]);

  useEffect(() => {
    document.title = normalizeSeo(data.seo || {}).title;
  }, [data.museumName, data.seo]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // хадгалах боломжгүй хөтөч
    }
  }, [lang]);

  useEffect(() => {
    const seo = normalizeSeo(data.seo || {});
    document.title = seo.title;
    upsertMeta('meta[name="description"]', {
      name: "description",
      content: seo.description,
    });
    upsertMeta('meta[name="keywords"]', {
      name: "keywords",
      content: seo.keywords,
    });
    upsertMeta('meta[property="og:title"]', {
      property: "og:title",
      content: seo.ogTitle,
    });
    upsertMeta('meta[property="og:description"]', {
      property: "og:description",
      content: seo.ogDescription,
    });
    upsertMeta('meta[property="og:image"]', {
      property: "og:image",
      content: seo.ogImage,
    });
    upsertMeta('meta[property="og:type"]', {
      property: "og:type",
      content: "website",
    });
  }, [data.seo]);

  const saveData = async (newData, options = {}) => {
    const fixed = safeData(newData);
    const {
      ticketRequests: _orders,
      notifications: _notifications,
      ...publicData
    } = fixed;
    setData({ ...fixed, ticketRequests: safeArray(data.ticketRequests) });
    writeLocalData(publicData);
    setSaving(true);
    try {
      await set(ref(db, "museumData"), publicData);
      setDbStatus(
        "Өөрчлөлт Firebase database болон local fallback руу хадгалагдлаа."
      );
      setDbError("");
      return { ok: true, data: fixed };
    } catch (error) {
      console.error("Firebase write error:", error);
      const message =
        "Firebase хадгалалт амжилтгүй. Өөрчлөлт localStorage fallback-д хадгалагдсан. Admin нэвтрэлт, database rules, Firebase project тохиргоог шалгана уу.";
      setDbStatus("Local fallback-д хадгаллаа.");
      setDbError(message);
      if (!options.silent) {
        window.setTimeout(() => setDbError(message), 0);
      }
      return { ok: false, error, data: fixed };
    } finally {
      setSaving(false);
    }
  };

  // Админ нэвтэрсэн эсэхийг серверээр шалгуулж, Cloudinary-ийн гарын
  // үсэгтэй байршуулалт хийнэ. Сервер тохируулагдаагүй (501) үед л хуучин
  // unsigned preset-ийг түр ашиглана.
  const getUploadSignature = async () => {
    const user = auth.currentUser;
    if (!user) return { ok: false, reason: "auth" };
    try {
      const idToken = await user.getIdToken();
      const response = await fetch("/api/cloudinary-sign", {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (response.status === 501 || response.status === 404) {
        return { ok: false, reason: "not_configured" };
      }
      if (!response.ok) return { ok: false, reason: "forbidden" };
      return { ok: true, ...(await response.json()) };
    } catch (error) {
      console.error("Upload signature failed:", error);
      return { ok: false, reason: "network" };
    }
  };

  const uploadToCloudinary = async (file, type = "image") => {
    if (!file) return null;
    const allowedTypes = ["image", "video", "raw", "auto"];
    let resourceType = allowedTypes.includes(type) ? type : "auto";
    if (resourceType === "image" && file.type.startsWith("video/")) {
      resourceType = "video";
    }
    setUploading(file.name);

    try {
      // Том зургийг хөтөч дээр нь багасгаж, Cloudinary-ийн хязгаарт багтаана.
      let uploadFile = file;
      if (file.type.startsWith("image/")) {
        setUploading(`${file.name} — зургийг багасгаж байна...`);
        uploadFile = await shrinkImage(file);
        setUploading(file.name);
      }
      const limit = file.type.startsWith("video/")
        ? CLOUDINARY_VIDEO_LIMIT
        : CLOUDINARY_FILE_LIMIT;
      if (uploadFile.size > limit) {
        setDbError(
          file.type.startsWith("video/")
            ? `Видео ${formatBytes(uploadFile.size)} байна. ${formatBytes(
                limit
              )}-аас ихгүй байх ёстой. Том видеог YouTube-д байршуулаад холбоосоор нь нэмнэ үү.`
            : `Файл ${formatBytes(uploadFile.size)} байна. ${formatBytes(
                limit
              )}-аас ихгүй байх ёстой. PDF-ийг шахаж (жишээ нь ilovepdf.com) эсвэл хэд хэдэн хэсэгт хувааж байршуулна уу.`
        );
        return null;
      }

      const signed = await getUploadSignature();
      if (!signed.ok && signed.reason !== "not_configured") {
        setDbError(
          signed.reason === "forbidden" || signed.reason === "auth"
            ? "Файл байршуулах эрхгүй байна. Админаар дахин нэвтэрнэ үү."
            : "Байршуулах сервертэй холбогдож чадсангүй."
        );
        return null;
      }
      const fields = {};
      let cloudName = CLOUD_NAME;
      if (signed.ok) {
        cloudName = signed.cloudName || CLOUD_NAME;
        fields.api_key = signed.apiKey;
        fields.timestamp = String(signed.timestamp);
        fields.signature = signed.signature;
        fields.folder = signed.folder;
      } else {
        console.warn(
          "Cloudinary signed upload тохируулагдаагүй тул unsigned preset ашиглалаа."
        );
        fields.upload_preset = UPLOAD_PRESET;
      }
      const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
      const result =
        uploadFile.size > CHUNK_SIZE
          ? await uploadInChunks(endpoint, uploadFile, fields, (percent) =>
              setUploading(`${file.name} — ${percent}%`)
            )
          : await uploadOnce(endpoint, uploadFile, fields);
      if (!result.ok || !result.data?.secure_url) {
        setDbError(
          translateUploadError(result.data?.error?.message) ||
            "Файл байршуулж чадсангүй."
        );
        return null;
      }
      return result.data.secure_url;
    } catch (error) {
      console.error(error);
      setDbError("Байршуулах үед холболтын алдаа гарлаа. Дахин оролдоно уу.");
      return null;
    } finally {
      setUploading("");
    }
  };

  const uploadMany = async (files, type) => {
    const uploaded = [];
    for (const file of Array.from(files || [])) {
      const url = await uploadToCloudinary(file, type);
      if (url) uploaded.push(url);
    }
    return uploaded;
  };

  const updateField = (field, value) => {
    setData({ ...data, [field]: value });
  };

  const updateNested = (parent, field, value) => {
    setData({
      ...data,
      [parent]: {
        ...data[parent],
        [field]: value,
      },
    });
  };

  const loginWithRole = async (role) => {
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
      setDbError("");
      navigate(role === "admin" ? "/admin" : "/");
    } catch (error) {
      console.error(error);
      setDbError(
        "Нэвтрэх мэдээлэл буруу эсвэл Firebase Auth тохиргоо идэвхгүй байна."
      );
    }
  };

  const logout = async () => {
    await signOut(auth);
    setAdminLoggedIn(false);
    setAdminCheck("idle");
    setAuthUser(null);
    navigate("/");
  };

  const totalHalls = useMemo(
    () =>
      data.floors.reduce(
        (sum, floor) => sum + safeArray(floor.halls).length,
        0
      ),
    [data.floors]
  );

  const totalExhibits = useMemo(
    () =>
      data.floors.reduce(
        (sum, floor) =>
          sum +
          safeArray(floor.halls).reduce(
            (hallSum, hall) => hallSum + safeArray(hall.exhibits).length,
            0
          ),
        0
      ),
    [data.floors]
  );

  const unreadNotifications = useMemo(
    () => adminNotifications.filter((item) => !item.read).length,
    [adminNotifications]
  );

  const hallDetail = useMemo(() => {
    if (!isHallDetailPage) return null;
    const floorIndex = Number(floorSlug);
    const hallIndex = Number(hallSlug);
    const floor = data.floors[floorIndex];
    const hall = floor?.halls?.[hallIndex];
    if (!floor || !hall) return null;
    return { floor, hall, floorIndex, hallIndex };
  }, [data.floors, floorSlug, hallSlug, isHallDetailPage, routeTick]);

  const exhibitDetail = useMemo(() => {
    if (!isExhibitDetailPage) return null;
    if (hallSlug === undefined && exhibitSlug === undefined) {
      const exhibitId = decodeURIComponent(floorSlug || "");
      for (let fIndex = 0; fIndex < data.floors.length; fIndex += 1) {
        const floor = data.floors[fIndex];
        for (
          let hIndex = 0;
          hIndex < safeArray(floor?.halls).length;
          hIndex += 1
        ) {
          const hall = floor.halls[hIndex];
          const eIndex = safeArray(hall?.exhibits).findIndex(
            (item) => textValue(item?.id) === exhibitId
          );
          if (eIndex >= 0) {
            return {
              floor,
              hall,
              exhibit: hall.exhibits[eIndex],
              floorIndex: fIndex,
              hallIndex: hIndex,
              exhibitIndex: eIndex,
            };
          }
        }
      }
      return null;
    }
    const floorIndex = Number(floorSlug);
    const hallIndex = Number(hallSlug);
    const exhibitIndex = Number(exhibitSlug);
    const floor = data.floors[floorIndex];
    const hall = floor?.halls?.[hallIndex];
    const exhibit = hall?.exhibits?.[exhibitIndex];
    if (!floor || !hall || !exhibit) return null;
    return { floor, hall, exhibit, floorIndex, hallIndex, exhibitIndex };
  }, [
    data.floors,
    floorSlug,
    hallSlug,
    exhibitSlug,
    isExhibitDetailPage,
    routeTick,
  ]);

  const publicationDetail = useMemo(() => {
    if (!isPublicationDetailPage) return null;
    const id = decodeURIComponent(floorSlug || "");
    return safeArray(data.publications).find((item) => item.id === id) || null;
  }, [data.publications, floorSlug, isPublicationDetailPage, routeTick]);

  const addFloor = () =>
    setData({
      ...data,
      floors: [
        ...data.floors,
        {
          name: `${data.floors.length + 1} давхар`,
          title: "Шинэ давхар",
          desc: "",
          image: "",
          videos: [],
          halls: [],
        },
      ],
    });

  const updateFloor = (floorIndex, field, value) => {
    const floors = data.floors.map((floor, index) =>
      index === floorIndex ? { ...floor, [field]: value } : floor
    );
    setData({ ...data, floors });
  };

  const deleteFloor = (floorIndex) => {
    if (!window.confirm("Энэ давхрыг устгах уу?")) return;
    setData({
      ...data,
      floors: data.floors.filter((_, index) => index !== floorIndex),
    });
  };

  const addHall = (floorIndex) => {
    const floors = data.floors.map((floor, index) =>
      index === floorIndex
        ? {
            ...floor,
            halls: [
              ...safeArray(floor.halls),
              {
                title: "Шинэ танхим",
                category: "Танхим",
                shortDesc: "",
                desc: "",
                exhibits: [],
                ...emptyMedia,
              },
            ],
          }
        : floor
    );
    setData({ ...data, floors });
  };

  const updateHall = (floorIndex, hallIndex, field, value) => {
    const floors = data.floors.map((floor, index) =>
      index !== floorIndex
        ? floor
        : {
            ...floor,
            halls: safeArray(floor.halls).map((hall, hIndex) =>
              hIndex === hallIndex ? { ...hall, [field]: value } : hall
            ),
          }
    );
    setData({ ...data, floors });
  };

  const deleteHall = (floorIndex, hallIndex) => {
    if (!window.confirm("Энэ танхимыг устгах уу?")) return;
    const floors = data.floors.map((floor, index) =>
      index !== floorIndex
        ? floor
        : {
            ...floor,
            halls: safeArray(floor.halls).filter(
              (_, hIndex) => hIndex !== hallIndex
            ),
          }
    );
    setData({ ...data, floors });
  };

  const addExhibit = (floorIndex, hallIndex) => {
    const floors = data.floors.map((floor, index) =>
      index !== floorIndex
        ? floor
        : {
            ...floor,
            halls: safeArray(floor.halls).map((hall, hIndex) =>
              hIndex !== hallIndex
                ? hall
                : {
                    ...hall,
                    exhibits: [
                      ...safeArray(hall.exhibits),
                      {
                        id: createId(),
                        title: "Шинэ үзмэр",
                        category: "Үзмэр",
                        period: "",
                        material: "",
                        foundPlace: "",
                        shortDesc: "",
                        desc: "",
                        ...emptyMedia,
                      },
                    ],
                  }
            ),
          }
    );
    setData({ ...data, floors });
  };

  const updateExhibit = (floorIndex, hallIndex, exhibitIndex, field, value) => {
    const floors = data.floors.map((floor, index) =>
      index !== floorIndex
        ? floor
        : {
            ...floor,
            halls: safeArray(floor.halls).map((hall, hIndex) =>
              hIndex !== hallIndex
                ? hall
                : {
                    ...hall,
                    exhibits: safeArray(hall.exhibits).map((exhibit, eIndex) =>
                      eIndex === exhibitIndex
                        ? { ...exhibit, [field]: value }
                        : exhibit
                    ),
                  }
            ),
          }
    );
    setData({ ...data, floors });
  };

  const deleteExhibit = (floorIndex, hallIndex, exhibitIndex) => {
    if (!window.confirm("Энэ үзмэрийг устгах уу?")) return;
    const floors = data.floors.map((floor, index) =>
      index !== floorIndex
        ? floor
        : {
            ...floor,
            halls: safeArray(floor.halls).map((hall, hIndex) =>
              hIndex !== hallIndex
                ? hall
                : {
                    ...hall,
                    exhibits: safeArray(hall.exhibits).filter(
                      (_, eIndex) => eIndex !== exhibitIndex
                    ),
                  }
            ),
          }
    );
    setData({ ...data, floors });
  };

  const addItem = (key, item) =>
    setData({ ...data, [key]: [item, ...safeArray(data[key])] });
  const updateItem = (key, index, field, value) =>
    setData({
      ...data,
      [key]: safeArray(data[key]).map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    });
  const deleteItem = (key, index) =>
    setData({
      ...data,
      [key]: safeArray(data[key]).filter((_, itemIndex) => itemIndex !== index),
    });

  const appendHallMedia = (floorIndex, hallIndex, field, urls) => {
    const hall = data.floors[floorIndex]?.halls?.[hallIndex];
    updateHall(floorIndex, hallIndex, field, [
      ...safeArray(hall?.[field]),
      ...urls,
    ]);
  };

  const appendExhibitMedia = (
    floorIndex,
    hallIndex,
    exhibitIndex,
    field,
    urls
  ) => {
    const exhibit =
      data.floors[floorIndex]?.halls?.[hallIndex]?.exhibits?.[exhibitIndex];
    updateExhibit(floorIndex, hallIndex, exhibitIndex, field, [
      ...safeArray(exhibit?.[field]),
      ...urls,
    ]);
  };

  const uploadLogo = async (file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateField("logo", url);
  };
  const uploadHero = async (field, file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateField(field, url);
  };
  const uploadLoaderMedia = async (field, file, type) => {
    const url = await uploadToCloudinary(file, type);
    if (url) updateNested("loader", field, url);
  };
  const uploadFloorImage = async (floorIndex, file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateFloor(floorIndex, "image", url);
  };
  const uploadFloorVideos = async (floorIndex, files) => {
    const urls = await uploadMany(files, "video");
    if (!urls.length) return;
    const floor = data.floors[floorIndex];
    updateFloor(floorIndex, "videos", [...safeArray(floor.videos), ...urls]);
  };
  const uploadHallMedia = async (floorIndex, hallIndex, field, files, type) => {
    const urls = await uploadMany(files, type);
    if (urls.length) appendHallMedia(floorIndex, hallIndex, field, urls);
  };
  const uploadExhibitMedia = async (
    floorIndex,
    hallIndex,
    exhibitIndex,
    field,
    files,
    type
  ) => {
    const urls = await uploadMany(files, type);
    if (urls.length)
      appendExhibitMedia(floorIndex, hallIndex, exhibitIndex, field, urls);
  };

  const deleteMedia = (scope, indexes, field, mediaIndex) => {
    if (scope === "floor") {
      const [floorIndex] = indexes;
      const floor = data.floors[floorIndex];
      updateFloor(
        floorIndex,
        field,
        safeArray(floor?.[field]).filter((_, index) => index !== mediaIndex)
      );
    }
    if (scope === "hall") {
      const [floorIndex, hallIndex] = indexes;
      const hall = data.floors[floorIndex]?.halls?.[hallIndex];
      updateHall(
        floorIndex,
        hallIndex,
        field,
        safeArray(hall?.[field]).filter((_, index) => index !== mediaIndex)
      );
    }
    if (scope === "exhibit") {
      const [floorIndex, hallIndex, exhibitIndex] = indexes;
      const exhibit =
        data.floors[floorIndex]?.halls?.[hallIndex]?.exhibits?.[exhibitIndex];
      updateExhibit(
        floorIndex,
        hallIndex,
        exhibitIndex,
        field,
        safeArray(exhibit?.[field]).filter((_, index) => index !== mediaIndex)
      );
    }
  };

  const addUrlMedia = (scope, indexes, field, url) => {
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    if (scope === "floor") {
      const [floorIndex] = indexes;
      const floor = data.floors[floorIndex];
      updateFloor(floorIndex, field, [...safeArray(floor?.[field]), cleanUrl]);
    }
    if (scope === "hall") {
      appendHallMedia(indexes[0], indexes[1], field, [cleanUrl]);
    }
    if (scope === "exhibit") {
      appendExhibitMedia(indexes[0], indexes[1], indexes[2], field, [cleanUrl]);
    }
  };

  const uploadEducationMedia = async (programIndex, field, files, type) => {
    const urls = await uploadMany(files, type);
    if (!urls.length) return;
    const program = data.educationPrograms[programIndex];
    updateItem("educationPrograms", programIndex, field, [
      ...safeArray(program?.[field]),
      ...urls,
    ]);
  };

  const uploadArVrMedia = async (index, field, file, type) => {
    const url = await uploadToCloudinary(file, type);
    if (url) updateItem("arVrItems", index, field, url);
  };

  const uploadSeoImage = async (file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateNested("seo", "ogImage", url);
  };

  const uploadTimelineImage = async (index, file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateItem("timelineSlides", index, "image", url);
  };

  const updateAboutPage = (section, field, value) =>
    setData({
      ...data,
      aboutPages: {
        ...data.aboutPages,
        [section]: {
          ...data.aboutPages[section],
          [field]: value,
        },
      },
    });

  const uploadAboutImages = async (section, files) => {
    const urls = await uploadMany(files, "image");
    if (!urls.length) return;
    const pageData = data.aboutPages[section] || {};
    updateAboutPage(section, "images", [
      ...safeArray(pageData.images),
      ...urls,
    ]);
  };

  const uploadAboutVideo = async (section, file) => {
    const url = await uploadToCloudinary(file, "video");
    if (url) updateAboutPage(section, "video", url);
  };

  const uploadAboutDirectorImage = async (section, file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateAboutPage(section, "image", url);
  };

  const deleteAboutImage = (section, imageIndex) => {
    const pageData = data.aboutPages[section] || {};
    updateAboutPage(
      section,
      "images",
      safeArray(pageData.images).filter((_, index) => index !== imageIndex)
    );
  };

  const uploadPublicationCover = async (index, file) => {
    const url = await uploadToCloudinary(file, "image");
    if (url) updateItem("publications", index, "coverImage", url);
  };

  const uploadPublicationFiles = async (index, files) => {
    const urls = await uploadMany(files, "raw");
    if (!urls.length) return;
    const publication = data.publications[index];
    updateItem("publications", index, "files", [
      ...safeArray(publication?.files),
      ...urls.map((url) => normalizeFileItem(url)),
    ]);
  };

  const uploadTransparencyFiles = async (index, files) => {
    const urls = await uploadMany(files, "raw");
    if (!urls.length) return;
    const item = data.transparency[index];
    updateItem("transparency", index, "files", [
      ...safeArray(item?.files),
      ...urls.map((url) => normalizeFileItem(url)),
    ]);
  };

  const addTicketRequest = async (request) => {
    const ticketType =
      safeArray(data.paymentSettings.ticketTypes).find(
        (item) =>
          item.id === request.ticketTypeId || item.name === request.ticketType
      ) ||
      safeArray(data.paymentSettings.ticketTypes)[0] ||
      normalizeTicketType({});
    const quantity = Math.max(
      1,
      Number(request.quantity || request.guests || 1)
    );
    const unitPrice = Number(ticketType.price || request.unitPrice || 0);
    const totalAmount = unitPrice * quantity;
    const createdAt = new Date().toISOString();
    const nextRequest = normalizeTicket({
      ...request,
      id: createOrderId(),
      ticketType: ticketType.name,
      ticketTypeId: ticketType.id,
      quantity,
      guests: String(quantity),
      unitPrice,
      totalAmount,
      currency: data.paymentSettings.currency || "MNT",
      status: "pending",
      paymentStatus: "pending",
      paymentMode: data.paymentSettings.mode,
      source: "firebase",
      createdAt,
    });
    let invoice = null;
    try {
      invoice = await createQPayInvoice(nextRequest, data.paymentSettings.mode);
    } catch (error) {
      console.error("QPay invoice placeholder:", error);
      invoice = {
        invoiceId: "",
        qrPayload: "",
        paymentUrl: "",
      };
    }
    const orderWithInvoice = normalizeTicket({
      ...nextRequest,
      invoiceId: invoice?.invoiceId,
      qpayPayload: invoice?.qrPayload,
      paymentUrl: invoice?.paymentUrl,
    });
    const notification = normalizeNotification({
      id: createOrderId(),
      type: "ticket",
      title: "Шинэ тасалбарын захиалга",
      orderId: orderWithInvoice.id,
      customerName: orderWithInvoice.name,
      phone: orderWithInvoice.phone,
      email: orderWithInvoice.email,
      contact: orderWithInvoice.phone || orderWithInvoice.email,
      ticketType: orderWithInvoice.ticketType,
      quantity: orderWithInvoice.quantity,
      totalAmount: orderWithInvoice.totalAmount,
      paymentStatus: orderWithInvoice.paymentStatus,
      createdAt,
      read: false,
    });

    try {
      // Захиалга бүрийг тусдаа, олон нийтэд хаалттай зам руу бичнэ.
      // museumData-г бүхэлд нь дарж бичихгүй.
      await set(ref(db, `ticketOrders/${orderWithInvoice.id}`), orderWithInvoice);
      await set(ref(db, `adminNotifications/${notification.id}`), notification);
      return { ok: true, order: orderWithInvoice };
    } catch (error) {
      console.error("Ticket order save failed:", error);
      return { ok: false, error };
    }
  };

  const updateTicketOrder = async (orderId, changes) => {
    const existing =
      ticketOrders.find((order) => order.id === orderId) ||
      safeArray(data.ticketRequests).find((order) => order.id === orderId);
    if (!existing) return { ok: false };
    const updatedOrder = normalizeTicket({ ...existing, ...changes });
    const updates = { [`ticketOrders/${orderId}`]: updatedOrder };
    adminNotifications
      .filter((item) => item.orderId === orderId)
      .forEach((item) => {
        updates[`adminNotifications/${item.id}/paymentStatus`] =
          changes.paymentStatus || item.paymentStatus;
      });
    setSaving(true);
    try {
      await update(ref(db), updates);
      setDbStatus("Захиалгын төлөв шинэчлэгдлээ.");
      setDbError("");
      return { ok: true };
    } catch (error) {
      console.error("Ticket order update failed:", error);
      setDbError("Захиалгын төлөвийг хадгалж чадсангүй. Админ эрхээ шалгана уу.");
      return { ok: false, error };
    } finally {
      setSaving(false);
    }
  };

  const markTicketPaid = (orderId) =>
    updateTicketOrder(orderId, {
      status: "paid",
      paymentStatus: "paid",
      paidAt: new Date().toISOString(),
    });

  const cancelTicketOrder = (orderId) =>
    updateTicketOrder(orderId, {
      status: "cancelled",
      paymentStatus: "cancelled",
      cancelledAt: new Date().toISOString(),
    });

  const markNotificationRead = (notificationId) =>
    update(ref(db, `adminNotifications/${notificationId}`), { read: true }).catch(
      (error) => console.error("Notification update failed:", error)
    );

  const createBackup = () => {
    window.localStorage.setItem("museumDataBackup", JSON.stringify(data));
    setDbStatus("Browser backup үүслээ.");
  };

  const restoreBackup = () => {
    const backup = window.localStorage.getItem("museumDataBackup");
    if (!backup) {
      setDbError("Backup олдсонгүй.");
      return;
    }
    try {
      saveData(JSON.parse(backup));
    } catch {
      setDbError("Backup файл унших боломжгүй байна.");
    }
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `museum-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading && data.loader.enabled && !isAdminPage) {
    return <LoadingScreen loader={data.loader} museumName={data.museumName} />;
  }

  if (isAdminPage) {
    return (
      <Suspense fallback={<LoadingScreen loader={data.loader} museumName={data.museumName} />}>
        <AdminPage
          data={{
            ...data,
            ticketRequests: mergeTickets(
              ticketOrders,
              safeArray(data.ticketRequests)
            ),
            notifications: adminNotifications,
          }}
          adminLoggedIn={adminLoggedIn}
          adminCheck={adminCheck}
          unreadNotifications={unreadNotifications}
          authUser={authUser}
          email={email}
          password={password}
          setEmail={setEmail}
          setPassword={setPassword}
          loginWithRole={loginWithRole}
          logout={logout}
          saveData={saveData}
          saving={saving}
          uploading={uploading}
          dbStatus={dbStatus}
          dbError={dbError}
          navigate={navigate}
          totalHalls={totalHalls}
          totalExhibits={totalExhibits}
          updateField={updateField}
          updateNested={updateNested}
          uploadMany={uploadMany}
          uploadLogo={uploadLogo}
          uploadHero={uploadHero}
          uploadLoaderMedia={uploadLoaderMedia}
          addFloor={addFloor}
          updateFloor={updateFloor}
          deleteFloor={deleteFloor}
          addHall={addHall}
          updateHall={updateHall}
          deleteHall={deleteHall}
          addExhibit={addExhibit}
          updateExhibit={updateExhibit}
          deleteExhibit={deleteExhibit}
          uploadFloorImage={uploadFloorImage}
          uploadFloorVideos={uploadFloorVideos}
          uploadHallMedia={uploadHallMedia}
          uploadExhibitMedia={uploadExhibitMedia}
          deleteMedia={deleteMedia}
          addUrlMedia={addUrlMedia}
          addItem={addItem}
          updateItem={updateItem}
          deleteItem={deleteItem}
          markTicketPaid={markTicketPaid}
          cancelTicketOrder={cancelTicketOrder}
          markNotificationRead={markNotificationRead}
          uploadEducationMedia={uploadEducationMedia}
          uploadArVrMedia={uploadArVrMedia}
          uploadSeoImage={uploadSeoImage}
          uploadTimelineImage={uploadTimelineImage}
          updateAboutPage={updateAboutPage}
          uploadAboutImages={uploadAboutImages}
          uploadAboutVideo={uploadAboutVideo}
          uploadAboutDirectorImage={uploadAboutDirectorImage}
          deleteAboutImage={deleteAboutImage}
          uploadPublicationCover={uploadPublicationCover}
          uploadPublicationFiles={uploadPublicationFiles}
          uploadTransparencyFiles={uploadTransparencyFiles}
          createBackup={createBackup}
          restoreBackup={restoreBackup}
          downloadBackup={downloadBackup}
        />
      </Suspense>
    );
  }

  return (
    <div className="App">
      <PublicSiteHeader
        data={data}
        lang={lang}
        onLangChange={setLangState}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        navigate={navigate}
        scrolled={scrolled}
        page={page}
      />

      {isTicketPage ? (
        <TicketPage
          data={data}
          subPage={subPage}
          order={publicOrder}
          orderStatus={publicOrderStatus}
          addTicketRequest={addTicketRequest}
          navigate={navigate}
        />
      ) : isAboutPage ? (
        <AboutPage data={data} section={subPage} navigate={navigate} />
      ) : isEducationPage ? (
        <EducationPage data={data} navigate={navigate} />
      ) : isArVrPage ? (
        <ArVrPage data={data} navigate={navigate} />
      ) : isPublicationDetailPage ? (
        <PublicationDetailPage item={publicationDetail} navigate={navigate} />
      ) : isPublicationsPage ? (
        <PublicationsPage data={data} navigate={navigate} />
      ) : isTransparencyPage ? (
        <TransparencyPage data={data} />
      ) : isHallDetailPage ? (
        <HallDetailPage detail={hallDetail} navigate={navigate} />
      ) : isExhibitDetailPage ? (
        <ExhibitDetailPage detail={exhibitDetail} navigate={navigate} />
      ) : isHallsPage ? (
        <HallsPage
          data={data}
          selectedFloor={selectedFloor}
          setSelectedFloor={setSelectedFloor}
          navigate={navigate}
        />
      ) : (
        <HomePage
          data={data}
          totalHalls={totalHalls}
          totalExhibits={totalExhibits}
          navigate={navigate}
        />
      )}

      <Footer data={data} navigate={navigate} />
    </div>
  );
}

function LoadingScreen({ loader, museumName }) {
  return (
    <main className="loaderScreen">
      {loader.video ? (
        <video
          className="loaderMedia"
          src={loader.video}
          autoPlay
          muted
          loop
          playsInline
        />
      ) : loader.image ? (
        <img className="loaderMedia" src={cdnImage(loader.image, 1920)} alt={museumName} />
      ) : null}
      <div className="loaderPanel">
        <div className="loaderMark">
          <Sparkles size={28} />
        </div>
        <h1>{loader.text}</h1>
        <p>{loader.subText}</p>
        <div className="loaderBar">
          <span />
        </div>
      </div>
    </main>
  );
}

function PublicSiteHeader({
  data,
  lang,
  onLangChange,
  menuOpen,
  setMenuOpen,
  navigate,
  scrolled,
  page,
}) {
  const aboutItems = [
    { label: t("Мэндчилгээ"), path: "/about/greeting" },
    { label: t("Музейн бүтэц"), path: "/about/structure" },
    { label: t("Зохион байгуулалт"), path: "/about/organization" },
    { label: t("Товч танилцуулга"), path: "/about/intro" },
  ];
  const navItems = [
    { label: t("ТАНХИМ"), path: "/halls", key: "halls", icon: Layers3 },
    {
      label: t("БОЛОВСРОЛЫН ХӨТӨЛБӨР"),
      path: "/education",
      key: "education",
      icon: GraduationCap,
    },
    {
      label: t("НОМ ХЭВЛЭЛ"),
      path: "/publications",
      key: "publications",
      icon: BookOpen,
    },
    {
      label: t("ИЛ ТОД БАЙДАЛ"),
      path: "/transparency",
      key: "transparency",
      icon: FileText,
    },
    { label: t("ЦАХИМ ТАСАЛБАР"), path: "/ticket", key: "ticket", icon: Ticket },
    { label: t("VR/AR ҮЗМЭР"), path: "/vr-ar", key: "vr-ar", icon: Globe2 },
  ];

  return (
    <header className={`siteHeader ${scrolled ? "scrolled" : ""}`}>
      <NavLink to="/" navigate={navigate} className="brand asButton">
        <span className="brandMark" style={{ background: data.logoBg }}>
          {data.logo ? <img src={cdnImage(data.logo, 200)} alt="" /> : t("ХМ")}
        </span>
        <span>
          <strong>{tx(data, "museumName")}</strong>
          <small>{t(tx(data, "slogan"))}</small>
        </span>
      </NavLink>

      <div className="langSwitch" role="group" aria-label={t("Хэл сонгох")}>
        <button
          type="button"
          className={lang === "mn" ? "active" : ""}
          aria-pressed={lang === "mn"}
          onClick={() => onLangChange("mn")}
        >
          МН
        </button>
        <button
          type="button"
          className={lang === "en" ? "active" : ""}
          aria-pressed={lang === "en"}
          onClick={() => onLangChange("en")}
          lang="en"
        >
          EN
        </button>
      </div>

      <button
        className="iconButton menuButton"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={t("Цэс")}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      <nav className={menuOpen ? "nav open" : "nav"}>
        <div className="navDropdown">
          <button className={page === "about" ? "active" : ""} type="button">
            <Building2 size={17} />
            {t("БИДНИЙ ТУХАЙ")}<ChevronDown size={15} />
          </button>
          <div className="dropdownMenu">
            {aboutItems.map((item) => (
              <NavLink key={item.path} to={item.path} navigate={navigate}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            page === item.key || (item.key === "vr-ar" && page === "ar-vr");
          return (
            <NavLink
              key={item.key}
              to={item.path}
              navigate={navigate}
              className={active ? "active" : ""}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={17} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
    </header>
  );
}

function HomePage({ data, totalHalls, totalExhibits, navigate }) {
  const featuredHalls = data.floors
    .flatMap((floor, floorIndex) =>
      safeArray(floor.halls).map((hall, hallIndex) => ({
        floor,
        hall,
        floorIndex,
        hallIndex,
      }))
    )
    .slice(0, 4);
  const publicArVrItems = safeArray(data.arVrItems).filter(isPublicArVrItem);

  return (
    <main>
      <section
        className="hero"
        style={{
          backgroundImage: `url("${cdnImage(data.heroImage || museumImages.hero, 1920)}")`,
        }}
      >
        <div className="heroContent">
          <span className="eyebrow">
            <Sparkles size={16} />
            {t(tx(data, "slogan"))}
          </span>
          <h1>{tx(data, "heroTitle")}</h1>
          <p>{tx(data, "heroText")}</p>
          <div className="heroActions">
            <button
              className="primaryButton"
              onClick={() => navigate("/ticket")}
            >
              <Ticket size={18} />
              {t("Тасалбар захиалах")}</button>
            <button className="ghostButton" onClick={() => navigate("/halls")}>
              <Layers3 size={18} />
              {t("Танхим үзэх")}</button>
          </div>
        </div>
      </section>

      <InfoStrip data={data} />

      <section className="metricBand" aria-label={t("Музейн үзүүлэлт")}>
        <Metric value={data.floors.length} label={t("Давхар")} icon={Building2} />
        <Metric value={totalHalls} label={t("Танхим")} icon={Layers3} />
        <Metric value={totalExhibits} label={t("Үзмэр")} icon={Sparkles} />
        <Metric
          value={safeArray(data.educationPrograms).length}
          label={t("Хөтөлбөр")}
          icon={GraduationCap}
        />
      </section>

      <section className="sectionSplit aboutOnly" id="about">
        <div>
          <span className="sectionKicker">{t("Танилцуулга")}</span>
          <h2>
            {t("Өв соёлыг судалгаа, боловсрол, орчин үеийн туршлагатай холбох орон зай")}</h2>
        </div>
        <div>
          <p>{tx(data, "about")}</p>
        </div>
      </section>

      <ExhibitionsSection exhibitions={data.exhibitions} />

      <section className="sectionWrap">
        <div className="sectionHeader">
          <div>
            <span className="sectionKicker">{t("Танхим")}</span>
            <h2>{t("Онцлох танхимууд")}</h2>
          </div>
          <button className="textButton" onClick={() => navigate("/halls")}>
            {t("Бүгдийг харах")}<ChevronRight size={18} />
          </button>
        </div>

        <div className="hallGrid">
          {featuredHalls.map(({ floor, hall, floorIndex, hallIndex }) => (
            <button
              className="hallCard"
              key={`${floorIndex}-${hallIndex}`}
              onClick={() => navigate(`/hall/${floorIndex}/${hallIndex}`)}
            >
              <img
                src={cdnImage(hall.images?.[0] || floor.image || museumImages.halls, 1600)}
                alt={tx(hall, "title")}
              />
              <span>{tx(floor, "name")}</span>
              <h3>{tx(hall, "title")}</h3>
              <p>{tx(hall, "shortDesc") || tx(hall, "desc")}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="sectionWrap">
        <div className="sectionHeader">
          <div>
            <span className="sectionKicker">{t("Боловсрол")}</span>
            <h2>{t("Боловсролын хөтөлбөр")}</h2>
          </div>
          <button className="textButton" onClick={() => navigate("/education")}>
            {t("Хөтөлбөрүүд")}<ChevronRight size={18} />
          </button>
        </div>
        <EducationGrid programs={data.educationPrograms} />
      </section>

      {publicArVrItems.length > 0 && (
        <section className="sectionWrap compactTop">
          <div className="sectionHeader">
            <div>
              <span className="sectionKicker">{t("Дижитал үзмэр")}</span>
              <h2>{t("VR/AR үзмэр")}</h2>
            </div>
            <button className="textButton" onClick={() => navigate("/vr-ar")}>
              {t("Бүгдийг үзэх")}<ChevronRight size={18} />
            </button>
          </div>
          <ArVrGrid items={publicArVrItems.slice(0, 3)} compact />
        </section>
      )}

      <MuseumIntroSection video={data.introVideo} guides={data.guides} />
      <VisitSection visit={data.visit} />
      <NewsSection news={data.news} />
    </main>
  );
}

function Metric({ value, label, icon: Icon }) {
  return (
    <div className="metricItem">
      <Icon size={22} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function PageHero({ title, text, image, eyebrow = t("Цахим музей") }) {
  return (
    <section
      className="pageHero"
      style={{ backgroundImage: `url("${cdnImage(image || museumImages.halls, 1920)}")` }}
    >
      <div>
        <span className="eyebrow">
          <Sparkles size={16} />
          {eyebrow}
        </span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}

function sortPublished(items) {
  return safeArray(items)
    .filter((item) => item?.published !== false)
    .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
}

function RichText({ text }) {
  return (
    <div className="richText">
      {textValue(text)
        .split(/\n{2,}/)
        .filter(Boolean)
        .map((paragraph, index) => (
          <p key={`${paragraph.slice(0, 18)}-${index}`}>{paragraph}</p>
        ))}
    </div>
  );
}

function AboutMedia({ content }) {
  const images = mediaList(content.images);
  return (
    <>
      {content.video && (
        <div className="aboutVideo">
          {isYoutube(content.video) ? (
            <iframe
              title={content.title}
              src={youtubeEmbed(content.video)}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video src={content.video} controls playsInline />
          )}
        </div>
      )}
      {images.length > 0 && (
        <div className="aboutImageGrid">
          {images.map((image, index) => (
            <img
              src={cdnImage(image, 480)}
              alt={`${content.title} ${index + 1}`}
              key={`${image}-${index}`}
            />
          ))}
        </div>
      )}
    </>
  );
}

function AboutPage({ data, section, navigate }) {
  const current = section || "greeting";
  const content = data.aboutPages[current] || data.aboutPages.greeting;
  if (content?.published === false) {
    return (
      <NotFound navigate={navigate} title={t("Мэдээлэл нийтлэгдээгүй байна")} />
    );
  }
  if (current === "structure") {
    return <StructurePage content={data.aboutPages.structure} />;
  }
  if (current === "organization") {
    return <OrganizationPage content={data.aboutPages.organization} />;
  }
  if (current === "intro") {
    return (
      <IntroTimelinePage
        content={data.aboutPages.intro}
        slides={data.timelineSlides}
        navigate={navigate}
      />
    );
  }
  return <GreetingPage content={data.aboutPages.greeting} />;
}

function GreetingPage({ content }) {
  return (
    <main>
      <PageHero
        title={content.title}
        text={
          content.subtitle ||
          t("Музейн алсын хараа, үнэт зүйл, олон нийтэд чиглэсэн үйл ажиллагааны мэндчилгээ.")
        }
        image={content.image || museumImages.gallery}
        eyebrow={t("Бидний тухай")}
      />
      <section className="directorLayout">
        <div className="directorImage">
          <img
            src={cdnImage(content.image || museumImages.gallery, 1600)}
            alt={content.directorName}
          />
        </div>
        <article className="articlePanel">
          <span className="sectionKicker">{content.role}</span>
          <h2>{content.directorName}</h2>
          <RichText text={content.body} />
        </article>
      </section>
      <section className="articleShell compactTop">
        <AboutMedia content={content} />
      </section>
    </main>
  );
}

function StructurePage({ content }) {
  return (
    <main>
      <section className="articleHero">
        <span className="sectionKicker">{t("Бидний тухай")}</span>
        <h1>{content.title || t("МУЗЕЙН БҮТЭЦ")}</h1>
        {content.subtitle && <p>{content.subtitle}</p>}
      </section>
      <section className="articleShell">
        <article className="articlePanel largeText">
          <RichText text={content.body} />
        </article>
        <AboutMedia content={content} />
      </section>
    </main>
  );
}

function OrganizationPage({ content }) {
  return (
    <main>
      <section className="articleHero">
        <span className="sectionKicker">{t("Бидний тухай")}</span>
        <h1>{content.title}</h1>
        <p>{content.subtitle || content.description}</p>
      </section>
      <section className="sectionWrap compactTop">
        <article className="articlePanel orgIntro">
          <RichText text={content.description} />
        </article>
        <div className="departmentGrid">
          {safeArray(content.departments).map((department, index) => (
            <article className="departmentCard" key={`${department}-${index}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{department}</h3>
            </article>
          ))}
        </div>
        <AboutMedia content={content} />
      </section>
    </main>
  );
}

function IntroTimelinePage({ content, slides, navigate }) {
  const timeline = safeArray(slides).length
    ? safeArray(slides)
    : defaultData.timelineSlides;
  const [current, setCurrent] = useState(0);
  const active = timeline[current] || timeline[0];

  useEffect(() => {
    if (timeline.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setCurrent((value) => (value + 1) % timeline.length);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [timeline.length]);

  const move = (direction) => {
    setCurrent((value) => {
      const next = value + direction;
      if (next < 0) return timeline.length - 1;
      if (next >= timeline.length) return 0;
      return next;
    });
  };

  return (
    <main>
      <section className="articleHero">
        <span className="sectionKicker">{t("Бидний тухай")}</span>
        <h1>{content.title}</h1>
        <p>{content.subtitle}</p>
      </section>
      <section className="articleShell introCopy">
        <article className="articlePanel">
          <RichText text={content.body} />
        </article>
        <AboutMedia content={content} />
      </section>
      <section className="timelineShell">
        <div className="timelineSlide">
          <div className="timelineMedia">
            <img src={cdnImage(active.image || museumImages.halls, 1600)} alt={tx(active, "title")} />
          </div>
          <article>
            <span className="timelineYear">{active.year}</span>
            <h2>{tx(active, "title")}</h2>
            <p>{tx(active, "desc")}</p>
            <button className="textButton" onClick={() => navigate("/halls")}>
              {t("Танхим үзэх")}<ChevronRight size={18} />
            </button>
          </article>
        </div>
        <div className="timelineControls">
          <button
            onClick={() => move(-1)}
            type="button"
            aria-label={t("Өмнөх слайд")}
          >
            <ArrowLeft size={18} />
          </button>
          <div className="timelineDots">
            {timeline.map((slide, index) => (
              <button
                key={`${slide.year}-${index}`}
                className={index === current ? "active" : ""}
                onClick={() => setCurrent(index)}
                type="button"
                aria-label={`${slide.year} ${t("слайд")}`}
              />
            ))}
          </div>
          <button
            onClick={() => move(1)}
            type="button"
            aria-label={t("Дараагийн слайд")}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </section>
    </main>
  );
}

function PublicationsPage({ data, navigate }) {
  const publications = sortPublished(data.publications);
  return (
    <main>
      <PageHero
        title={t("Ном хэвлэл")}
        text={t("Судалгааны эмхэтгэл, үзэсгэлэнгийн каталог, боловсролын материал болон музейн хэвлэмэл эх сурвалж.")}
        image={museumImages.gallery}
        eyebrow={t("Ном хэвлэл")}
      />
      <section className="sectionWrap compactTop">
        <div className="publicationGrid">
          {publications.map((item, index) => (
            <button
              className="publicationCard"
              key={item.id || `${tx(item, "title")}-${index}`}
              onClick={() =>
                navigate(`/publication/${encodeURIComponent(item.id)}`)
              }
            >
              <img
                src={cdnImage(item.coverImage || museumImages.gallery, 1600)}
                alt={tx(item, "title")}
              />
              <span>{item.year || item.date || t("Ном хэвлэл")}</span>
              <h2>{tx(item, "title")}</h2>
              <strong>{tx(item, "category")}</strong>
              <p>{tx(item, "desc")}</p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function PublicationDetailPage({ item, navigate }) {
  if (!item || item.published === false) {
    return <NotFound navigate={navigate} title={t("Ном хэвлэл олдсонгүй")} />;
  }

  const primaryPdf = safeArray(item.files).find((file) => file.type === "pdf");

  return (
    <main>
      <DetailHero
        eyebrow={tx(item, "category")}
        title={tx(item, "title")}
        text={`${item.year || item.date || ""} ${
          item.author ? `• ${item.author}` : ""
        }`}
        image={item.coverImage || museumImages.gallery}
        navigate={navigate}
      />
      <section className="publicationDetail">
        <div className="publicationCover">
          <img src={cdnImage(item.coverImage || museumImages.gallery, 1600)} alt={tx(item, "title")} />
        </div>
        <article className="articlePanel">
          <span className="sectionKicker">{tx(item, "category")}</span>
          <h2>{tx(item, "title")}</h2>
          <div className="metaGrid">
            <Meta label={t("Он")} value={item.year || item.date} />
            <Meta label={t("Зохиогч / редактор")} value={item.author} />
            <Meta label={t("Ангилал")} value={tx(item, "category")} />
          </div>
          <RichText text={item.fullDesc || item.desc} />
          <PublicationActions files={item.files} primaryPdf={primaryPdf} />
        </article>
      </section>
    </main>
  );
}

function PublicationActions({ files, primaryPdf }) {
  const list = safeArray(files);
  return (
    <div className="publicationFiles">
      <div className="qrActions">
        {primaryPdf && (
          <a
            className="primaryButton"
            href={primaryPdf.url}
            target="_blank"
            rel="noreferrer"
          >
            <Eye size={17} />
            {t("PDF харах")}</a>
        )}
        {list[0] && (
          <a className="ghostButton" href={list[0].url} download>
            <Download size={17} />
            {t("Татах")}</a>
        )}
        {list[0] && (
          <a
            className="ghostButton"
            href={list[0].url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={17} />
            {t("Баримт нээх")}</a>
        )}
      </div>
      <DocumentLinks items={list} title={t("Хавсралт файлууд")} />
    </div>
  );
}

function TransparencyPage({ data }) {
  const items = sortPublished(data.transparency);
  return (
    <main>
      <PageHero
        title={t("Ил тод байдал")}
        text={t("Музейн үйл ажиллагаа, тайлан, зар, худалдан авалт болон олон нийтэд нээлттэй мэдээлэл.")}
        image={museumImages.halls}
        eyebrow={t("Ил тод байдал")}
      />
      <section className="sectionWrap compactTop">
        <div className="transparencyGrid">
          {items.map((item, index) => (
            <article
              className="transparencyCard"
              key={`${tx(item, "title")}-${index}`}
            >
              <span>{item.category || String(index + 1).padStart(2, "0")}</span>
              <h2>{tx(item, "title")}</h2>
              <time>{item.date}</time>
              <p>{tx(item, "desc")}</p>
              <DocumentLinks items={item.files} title={t("Файлууд")} />
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function HallsPage({ data, selectedFloor, setSelectedFloor, navigate }) {
  const floor = data.floors[selectedFloor] || data.floors[0];

  return (
    <main>
      <PageHero
        title={t("Танхим ба үзмэрийн аялал")}
        text={t("Давхар бүрийн танхим, үзмэр, зураг, видео, аудио болон баримт бичгийн мэдээлэлтэй танилцана уу.")}
        image={data.hallsHeroImage || museumImages.halls}
      />

      <section className="sectionWrap compactTop">
        <div className="floorTabs" role="tablist">
          {data.floors.map((item, index) => (
            <button
              key={item.name + index}
              className={selectedFloor === index ? "active" : ""}
              onClick={() => setSelectedFloor(index)}
            >
              <Building2 size={17} />
              {tx(item, "name")}
            </button>
          ))}
        </div>

        {floor ? (
          <div className="floorFeature">
            <div className="floorMedia">
              <img src={cdnImage(floor.image || data.hallsHeroImage, 1600)} alt={tx(floor, "title")} />
            </div>
            <div className="floorText">
              <span className="sectionKicker">{tx(floor, "name")}</span>
              <h2>{tx(floor, "title")}</h2>
              <p>{tx(floor, "desc")}</p>
              <div className="miniStats">
                <span>{safeArray(floor.halls).length} {" "}{t("танхим")}</span>
                <span>
                  {safeArray(floor.halls).reduce(
                    (sum, hall) => sum + safeArray(hall.exhibits).length,
                    0
                  )}{" "}
                  {t("үзмэр")}</span>
              </div>
            </div>
          </div>
        ) : (
          <EmptyState title={t("Давхар бүртгэгдээгүй байна.")} />
        )}

        <div className="hallGrid wide">
          {safeArray(floor?.halls).map((hall, hallIndex) => (
            <button
              className="hallCard"
              key={hall.title + hallIndex}
              onClick={() => navigate(`/hall/${selectedFloor}/${hallIndex}`)}
            >
              <img
                src={cdnImage(hall.images?.[0] || floor.image || museumImages.halls, 1600)}
                alt={tx(hall, "title")}
              />
              <span>{safeArray(hall.exhibits).length} {" "}{t("үзмэр")}</span>
              <h3>{tx(hall, "title")}</h3>
              <p>{tx(hall, "shortDesc") || tx(hall, "desc")}</p>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function EducationPage({ data, navigate }) {
  return (
    <main>
      <PageHero
        title={t("Боловсролын хөтөлбөр")}
        text={t("Музейн хичээл, сургуулийн хамтын ажиллагаа, сургалтын хэрэглэгдэхүүн, багшийн сургалт, дижитал өвийн хичээлүүд.")}
        image={data.educationHeroImage || museumImages.education}
        eyebrow={t("Боловсрол")}
      />
      <section className="sectionSplit educationIntro">
        <div>
          <span className="sectionKicker">{t("Музейн боловсрол")}</span>
          <h2>{t("Сургуулийн хөтөлбөрийг музейн бодит эх сурвалжтай холбож өгнө")}</h2>
        </div>
        <div>
          <p>
            {t("Хэнтий аймгийн музей нь багш, сурагч, эцэг эх, судлаачдад зориулсан танхимын болон цахим сургалтын хэлбэрүүдийг санал болгодог.")}</p>
          <div className="educationPillGrid">
            <span>{t("Сургуулийн хамтын ажиллагаа")}</span>
            <span>{t("Музейн хичээл")}</span>
            <span>{t("Сургалтын хэрэглэгдэхүүн")}</span>
            <span>{t("Дижитал өвийн хичээл")}</span>
            <span>{t("Багшийн сургалт")}</span>
          </div>
        </div>
      </section>
      <section className="sectionWrap compactTop">
        <div className="sectionHeader">
          <div>
            <span className="sectionKicker">{t("Хөтөлбөр")}</span>
            <h2>{t("Хөтөлбөрүүд")}</h2>
          </div>
          <button className="textButton" onClick={() => navigate("/ticket")}>
            {t("Хүсэлт илгээх")}<ChevronRight size={18} />
          </button>
        </div>
        <EducationGrid programs={data.educationPrograms} detailed />
      </section>
    </main>
  );
}

function EducationGrid({ programs, detailed = false }) {
  return (
    <div className="educationGrid">
      {safeArray(programs).map((program, index) => (
        <article className="programCard" key={`${tx(program, "title")}-${index}`}>
          <span>
            <BookOpen size={18} />
            {program.type || t("Хөтөлбөр")}
          </span>
          <h3>{tx(program, "title")}</h3>
          <p>{tx(program, "desc")}</p>
          <strong>{tx(program, "audience")}</strong>
          {detailed && (
            <>
              <DocumentLinks items={program.resources} title={t("Хэрэглэгдэхүүн")} />
              <MediaSection videos={program.videos} title={t("Сургалтын видео")} />
            </>
          )}
        </article>
      ))}
    </div>
  );
}

function ArVrPage({ data }) {
  const publicItems = safeArray(data.arVrItems).filter(isPublicArVrItem);
  const hasModels = publicItems.some((item) => isModel3d(item.url));

  useEffect(() => {
    if (!hasModels || typeof window === "undefined") return;
    if (window.customElements?.get("model-viewer")) return;
    if (document.querySelector("script[data-model-viewer]")) return;
    const script = document.createElement("script");
    script.type = "module";
    script.src = MODEL_VIEWER_SRC;
    script.dataset.modelViewer = "true";
    document.head.appendChild(script);
  }, [hasModels]);

  return (
    <main>
      <PageHero
        title={t("VR/AR үзмэр")}
        text={t("360 видео, виртуал аялал, 3D загвар болон AR үзмэрийг нэг дор үзэх боломжтой.")}
        image={data.arVrHeroImage || museumImages.vr}
        eyebrow={t("Дижитал өв")}
      />
      <section className="sectionWrap compactTop">
        <div className="sectionHeader">
          <div>
            <span className="sectionKicker">{t("Дижитал үзмэр")}</span>
            <h2>{t("VR/AR үзмэр")}</h2>
          </div>
        </div>
        <div className="vrHeadsetGuide">
          <div>
            <span>Meta Quest / Pico</span>
            <h3>{t("VR нүдний шилээр үзэх бол энэ хуудсыг төхөөрөмжийн хөтчөөр нээнэ.")}</h3>
            <p>
              {t("Компьютер, утсан дээр үзмэр шууд тоглогдоно. VR нүдний шилэн дээр «VR төхөөрөмжөөр үзэх» товчийг дараад бүтэн дэлгэцийн горимд шилжинэ.")}</p>
          </div>
          <div className="vrGuideSteps">
            <span>{t("1. Хуудсыг нээх")}</span>
            <span>{t("2. Үзмэрээ сонгох")}</span>
            <span>{t("3. Бүтэн дэлгэцээр үзэх")}</span>
          </div>
        </div>
        {publicItems.length ? (
          <ArVrGrid items={publicItems} />
        ) : (
          <EmptyState title={t("Дижитал үзмэр удахгүй нэмэгдэнэ.")} />
        )}
      </section>
    </main>
  );
}

function ArVrGrid({ items, compact = false }) {
  const playableItems = safeArray(items).filter(isPublicArVrItem);
  return (
    <div className={compact ? "arVrGrid compact" : "arVrGrid"}>
      {playableItems.map((item, index) => (
        <ArVrCard item={item} index={index} key={`${tx(item, "title")}-${index}`} />
      ))}
    </div>
  );
}

function ArVrCard({ item, index }) {
  const rawId = useId().replace(/:/g, "");
  const mediaId = `vr-media-${rawId}-${index}`;
  const mediaUrl = textValue(item.url);
  const openUrl = mediaUrl || textValue(item.fallbackVideo);
  const model3d = isModel3d(mediaUrl);
  const directVideo = Boolean(item.fallbackVideo || isDirectVideo(mediaUrl));
  const directImage = isDirectImage(mediaUrl);
  const youtube = isYoutube(mediaUrl);
  const mediaLabel = model3d
    ? t("3D загвар")
    : youtube
    ? t("360 видео")
    : directVideo
    ? t("360 видео")
    : directImage
    ? t("360 зураг")
    : t("Медиа");
  // Админаас англиар оруулсан төрлийн нэрийн оронд монгол шошго харуулна.
  const typeLabel = /[а-яөүё]/i.test(textValue(item.type))
    ? item.type
    : mediaLabel;

  return (
    <article className="arVrCard headsetCard">
      <div className="arVrMedia headsetMedia" id={mediaId}>
        <span className="vrModePill">{mediaLabel}</span>
        {model3d ? (
          <model-viewer
            className="modelViewer"
            src={mediaUrl}
            poster={item.thumbnail || museumImages.vr}
            camera-controls="true"
            auto-rotate="true"
            ar="true"
            ar-modes="webxr scene-viewer quick-look"
            ar-scale="auto"
            shadow-intensity="1"
            exposure="1"
            interaction-prompt="auto"
            touch-action="pan-y"
          >
            <div className="modelLoading" slot="poster">
              <Sparkles size={22} />
              {t("3D загвар ачаалж байна")}</div>
            <button className="arViewButton" slot="ar-button">
              {t("AR-аар үзэх")}</button>
          </model-viewer>
        ) : directVideo ? (
          <video
            src={item.fallbackVideo || mediaUrl}
            controls
            playsInline
            preload="metadata"
            poster={item.thumbnail}
          />
        ) : youtube ? (
          <iframe
            title={tx(item, "title")}
            src={`${youtubeEmbed(mediaUrl)}?rel=0&playsinline=1`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; xr-spatial-tracking; fullscreen"
            allowFullScreen
          />
        ) : directImage ? (
          <img className="panoramaImage" src={cdnImage(mediaUrl, 4096)} alt={tx(item, "title")} />
        ) : (
          <img src={cdnImage(item.thumbnail || museumImages.vr, 480)} alt={tx(item, "title")} />
        )}
      </div>
      <div className="headsetContent">
        <span>{typeLabel}</span>
        <h3>{tx(item, "title")}</h3>
        <p>{tx(item, "desc")}</p>
        <div className="vrActionRow">
          {model3d && (
            <button
              type="button"
              className="primaryButton vrBigButton"
              onClick={() => activateModelAr(mediaId)}
            >
              <Sparkles size={20} />
              {t("AR / 3D харах")}</button>
          )}

          {openUrl && (
            <button
              type="button"
              className="primaryButton vrBigButton"
              onClick={() => {
                if (model3d) {
                  requestFullscreen(mediaId);
                } else {
                  const target = safeUrl(openUrl);
                  if (target) window.open(target, "_blank", "noopener,noreferrer");
                }
              }}
            >
              <Globe2 size={20} />
              {t("VR төхөөрөмжөөр үзэх")}</button>
          )}

          <button
            type="button"
            className="ghostButton vrBigButton"
            onClick={() => requestFullscreen(mediaId)}
          >
            <Maximize2 size={20} />
            {t("Бүтэн дэлгэц")}</button>
        </div>
      </div>
    </article>
  );
}

function HallDetailPage({ detail, navigate }) {
  const initialImage =
    detail?.hall?.images?.[0] || detail?.floor?.image || museumImages.halls;
  const [mainImage, setMainImage] = useState(initialImage);

  useEffect(() => setMainImage(initialImage), [initialImage]);

  if (!detail) {
    return <NotFound navigate={navigate} title={t("Танхим олдсонгүй")} />;
  }

  const { floor, hall, floorIndex, hallIndex } = detail;
  const url = `${window.location.origin}/hall/${floorIndex}/${hallIndex}`;

  return (
    <main>
      <DetailHero
        eyebrow={tx(floor, "name")}
        title={tx(hall, "title")}
        text={hall.desc || hall.shortDesc}
        image={mainImage}
        navigate={navigate}
      />

      <section className="detailLayout">
        <article className="detailMain">
          <Gallery
            images={hall.images}
            title={tx(hall, "title")}
            mainImage={mainImage}
            setMainImage={setMainImage}
          />
          <div className="contentBlock">
            <h2>{t("Танхимын тухай")}</h2>
            <p>{hall.desc || hall.shortDesc}</p>
          </div>
          <AudioList items={hall.audios} />
          <MediaSection videos={hall.videos} title={t("Танхимын видео")} />
          <DocumentLinks items={hall.documents} title={t("Танхимын материал")} />

          <div className="sectionHeader">
            <div>
              <span className="sectionKicker">{t("Үзмэрүүд")}</span>
              <h2>{t("Үзмэрүүд")}</h2>
            </div>
          </div>

          <div className="exhibitGrid">
            {safeArray(hall.exhibits).map((exhibit, exhibitIndex) => (
              <button
                className="exhibitCard"
                key={exhibit.id || exhibit.title + exhibitIndex}
                onClick={() =>
                  navigate(
                    exhibitPublicPath(
                      exhibit,
                      floorIndex,
                      hallIndex,
                      exhibitIndex
                    )
                  )
                }
              >
                <img
                  src={cdnImage(exhibit.images?.[0] || hall.images?.[0] || floor.image, 1600)}
                  alt={tx(exhibit, "title")}
                />
                <span>{exhibit.period || t("Үзмэр")}</span>
                <h3>{tx(exhibit, "title")}</h3>
                <p>{tx(exhibit, "shortDesc") || tx(exhibit, "desc")}</p>
              </button>
            ))}
          </div>
        </article>

        <aside className="detailAside">
          <QrBox url={url} />
          <button
            className="primaryButton full"
            onClick={() => navigate("/ticket")}
          >
            <Ticket size={18} />
            {t("Аялал захиалах")}</button>
        </aside>
      </section>
    </main>
  );
}

function ExhibitDetailPage({ detail, navigate }) {
  const initialImage =
    detail?.exhibit?.images?.[0] ||
    detail?.hall?.images?.[0] ||
    detail?.floor?.image ||
    museumImages.artifact;
  const [mainImage, setMainImage] = useState(initialImage);

  useEffect(() => setMainImage(initialImage), [initialImage]);

  if (!detail) {
    return <NotFound navigate={navigate} title={t("Үзмэр олдсонгүй")} />;
  }

  const { floor, hall, exhibit, floorIndex, hallIndex, exhibitIndex } = detail;
  const url = exhibitPublicUrl(exhibit, floorIndex, hallIndex, exhibitIndex);

  return (
    <main>
      <DetailHero
        eyebrow={`${tx(floor, "name")} • ${tx(hall, "title")}`}
        title={tx(exhibit, "title")}
        text={tx(exhibit, "shortDesc") || tx(exhibit, "desc")}
        image={mainImage}
        navigate={navigate}
      />

      <section className="detailLayout">
        <article className="detailMain">
          <Gallery
            images={exhibit.images}
            title={tx(exhibit, "title")}
            mainImage={mainImage}
            setMainImage={setMainImage}
          />
          <div className="contentBlock">
            <h2>{t("Үзмэрийн тайлбар")}</h2>
            <p>{exhibit.desc || exhibit.shortDesc}</p>
          </div>

          <div className="metaGrid">
            <Meta label={t("Ангилал")} value={tx(exhibit, "category")} />
            <Meta label={t("Он цаг")} value={tx(exhibit, "period")} />
            <Meta label={t("Материал")} value={tx(exhibit, "material")} />
            <Meta label={t("Олдсон газар")} value={tx(exhibit, "foundPlace")} />
          </div>

          {safeArray(exhibit.sidePhotos).length > 0 && (
            <div className="contentBlock">
              <h2>{t("4 талын зураг")}</h2>
              <div className="sidePhotoGrid">
                {safeArray(exhibit.sidePhotos).map((image, index) => (
                  <img
                    src={cdnImage(image, 480)}
                    alt={`${tx(exhibit, "title")} ${t("тал")} ${index + 1}`}
                    key={image + index}
                  />
                ))}
              </div>
            </div>
          )}

          <AudioList items={exhibit.audios} />
          <MediaSection videos={exhibit.videos} title={t("Үзмэрийн видео")} />
          <DocumentLinks items={exhibit.documents} title={t("Үзмэрийн материал")} />
        </article>

        <aside className="detailAside">
          <QrBox url={url} />
          <button
            className="ghostButton full"
            onClick={() => navigate(`/hall/${floorIndex}/${hallIndex}`)}
          >
            <ArrowLeft size={18} />
            {t("Танхим руу буцах")}</button>
        </aside>
      </section>
    </main>
  );
}

function DetailHero({ eyebrow, title, text, image, navigate }) {
  return (
    <section
      className="detailHero"
      style={{ backgroundImage: `url("${cdnImage(image || museumImages.halls, 1920)}")` }}
    >
      <button className="backButton" onClick={() => navigate("/halls")}>
        <ArrowLeft size={18} />
        {t("Танхимууд")}</button>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}

function Gallery({ images, title, mainImage, setMainImage }) {
  const safeImages = safeArray(images);
  const current = mainImage || safeImages[0] || museumImages.halls;

  return (
    <div className="gallery">
      <img className="galleryMain" src={cdnImage(current, 1600)} alt={title} />
      {safeImages.length > 1 && (
        <div className="galleryThumbs">
          {safeImages.map((image, index) => (
            <button
              key={image + index}
              className={image === current ? "active" : ""}
              onClick={() => setMainImage(image)}
            >
              <img src={cdnImage(image, 480)} alt={`${title} ${index + 1}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MediaSection({ videos, title }) {
  if (!safeArray(videos).length) return null;
  return (
    <div className="contentBlock">
      <h2>{title}</h2>
      <div className="videoGrid">
        {safeArray(videos).map((video) =>
          isYoutube(video) ? (
            <iframe
              key={video}
              title={video}
              src={youtubeEmbed(video)}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <video key={video} src={video} controls playsInline />
          )
        )}
      </div>
    </div>
  );
}

function AudioList({ items }) {
  if (!safeArray(items).length) return null;
  return (
    <div className="audioPanel stacked">
      <Headphones size={22} />
      <div>
        <h3>{t("Аудио тайлбар")}</h3>
        {safeArray(items).map((item) => (
          <audio src={item} controls key={item} />
        ))}
      </div>
    </div>
  );
}

function DocumentLinks({ items, title }) {
  if (!safeArray(items).length) return null;
  const files = safeArray(items)
    .map(normalizeFileItem)
    .filter((item) => item.url);
  return (
    <div className="docBlock">
      <h3>{title}</h3>
      <div className="docList">
        {files.map((item, index) => (
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            key={item.url + index}
          >
            <FileText size={18} />
            {item.title || `${t("Материал")} ${index + 1}`}
            <ExternalLink size={15} />
          </a>
        ))}
      </div>
    </div>
  );
}

function Meta({ label, value }) {
  return (
    <div className="metaItem">
      <span>{label}</span>
      <strong>{value || t("Тодорхойгүй")}</strong>
    </div>
  );
}

function TicketPage({
  data,
  subPage,
  order,
  orderStatus,
  addTicketRequest,
  navigate,
}) {
  const [sent, setSent] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [submitting, setSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const ticketTypes = safeArray(data.paymentSettings.ticketTypes);
  const defaultTicket = ticketTypes[0] || normalizeTicketType({});
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    ticketTypeId: defaultTicket.id,
    quantity: "1",
    name: "",
    phone: "",
    email: "",
    date: "",
    note: "",
  });

  const selectedTicket =
    ticketTypes.find((item) => item.id === form.ticketTypeId) || defaultTicket;
  const total =
    Number(selectedTicket.price || 0) * Math.max(1, Number(form.quantity || 1));
  const contactPhone = isPlaceholderPhone(data.contact.phone)
    ? ""
    : data.contact.phone;

  const setField = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.date) {
      setMessageType("error");
      setSent(t("Нэр, утас, үзэх өдрөө заавал бөглөнө үү."));
      return;
    }
    setSubmitting(true);
    try {
      const result = await addTicketRequest({
        ...form,
        ticketType: selectedTicket.name,
        unitPrice: selectedTicket.price,
      });
      if (!result.ok) {
        setMessageType("error");
        setSent(
          contactPhone
            ? `${t("Захиалга илгээж чадсангүй. Дахин оролдох эсвэл утсаар холбогдоно уу:")} ${contactPhone}`
            : t("Захиалга илгээж чадсангүй. Түр хүлээгээд дахин оролдоно уу.")
        );
        return;
      }
      setCreatedOrder(result.order);
      setMessageType("success");
      setSent(t("Захиалга амжилттай илгээгдлээ."));
      setForm((current) => ({
        ...current,
        name: "",
        phone: "",
        email: "",
        note: "",
      }));
    } catch (error) {
      console.error("Ticket order error:", error);
      setMessageType("error");
      setSent(t("Захиалга илгээх явцад алдаа гарлаа. Дахин оролдоно уу."));
    } finally {
      setSubmitting(false);
    }
  };

  if (subPage && orderStatus === "loading") {
    return (
      <main className="notFound">
        <Loader2 size={28} />
        <p>{t("Захиалгыг ачаалж байна...")}</p>
      </main>
    );
  }

  if (subPage && orderStatus === "missing") {
    return <NotFound navigate={navigate} title={t("Захиалга олдсонгүй")} />;
  }

  const activeOrder = subPage ? order : createdOrder;

  return (
    <main>
      <PageHero
        title={t("Цахим тасалбар")}
        text={t("Тасалбарын төрөл, тоо, үзэх өдрөө сонгоод захиалгаа илгээнэ үү. Музейн ажилтан захиалгыг баталгаажуулна.")}
        image={data.hallsHeroImage || museumImages.halls}
        eyebrow={t("Тасалбар")}
      />
      <section className="ticketLayout checkoutLayout">
        {!subPage && (
          <form className="ticketForm" onSubmit={submit}>
            {sent && (
              <div
                className={
                  messageType === "error" ? "successNote error" : "successNote"
                }
                role="status"
              >
                {sent}
              </div>
            )}
            <label className="field">
              <span>{t("Тасалбарын төрөл")}</span>
              <select
                value={form.ticketTypeId}
                onChange={(event) =>
                  setField("ticketTypeId", event.target.value)
                }
              >
                {ticketTypes.map((item) => (
                  <option value={item.id} key={item.id}>
                    {tx(item, "name")} — {Number(item.price).toLocaleString()} ₮
                  </option>
                ))}
              </select>
            </label>
            <TextField
              label={t("Тоо ширхэг")}
              type="number"
              min="1"
              max="50"
              value={form.quantity}
              onChange={(value) => setField("quantity", value)}
              required
            />
            <TextField
              label={t("Үзэх өдөр")}
              type="date"
              min={today}
              value={form.date}
              onChange={(value) => setField("date", value)}
              required
            />
            <TextField
              label={t("Нэр")}
              value={form.name}
              onChange={(value) => setField("name", value)}
              autoComplete="name"
              required
            />
            <TextField
              label={t("Утас")}
              type="tel"
              value={form.phone}
              onChange={(value) => setField("phone", value)}
              autoComplete="tel"
              required
            />
            <TextField
              label={t("И-мэйл")}
              type="email"
              value={form.email}
              onChange={(value) => setField("email", value)}
              autoComplete="email"
            />
            <TextArea
              label={t("Нэмэлт тэмдэглэл")}
              value={form.note}
              onChange={(value) => setField("note", value)}
            />
            <div className="checkoutTotal">
              <span>{t("Нийт дүн")}</span>
              <strong>{total.toLocaleString()} ₮</strong>
            </div>
            <button
              className="primaryButton"
              type="submit"
              disabled={submitting}
            >
              <CalendarCheck size={18} />
              {submitting ? t("Илгээж байна...") : t("Захиалга илгээх")}
            </button>
          </form>
        )}

        <aside
          className={activeOrder ? "ticketAside paymentPanel" : "ticketAside"}
        >
          {activeOrder ? (
            <TicketPaymentPanel
              order={activeOrder}
              paymentMode={data.paymentSettings.mode}
              contactPhone={contactPhone}
            />
          ) : (
            <>
              <h2>{t("Захиалгын тухай")}</h2>
              <p>
                {t("Захиалга илгээсний дараа музейн ажилтан баталгаажуулж, тантай холбогдоно. Төлбөр баталгаажмагц захиалгын холбоосоор цахим тасалбараа нээж, үүдэнд QR кодоо үзүүлнэ.")}</p>
              {data.visit?.time && (
                <InfoLine icon={Clock} text={data.visit.time} />
              )}
              {contactPhone && <InfoLine icon={Phone} text={contactPhone} />}
              <button
                className="ghostButton full"
                onClick={() => navigate("/education")}
              >
                <GraduationCap size={18} />
                {t("Боловсролын хөтөлбөр")}</button>
            </>
          )}
        </aside>
      </section>
    </main>
  );
}

function TicketPaymentPanel({ order, paymentMode, contactPhone }) {
  const status = paymentStatusKey(order.paymentStatus || order.status);
  const paid = status === "paid";
  const cancelled = status === "cancelled";
  const orderUrl = `${window.location.origin}/ticket/${order.id}`;
  const orderNumber = String(order.id).slice(0, 8).toUpperCase();
  const liveQr = paymentMode === "live" && (order.qpayPayload || order.paymentUrl);

  return (
    <>
      <h2>
        {paid
          ? t("Цахим тасалбар бэлэн")
          : cancelled
          ? t("Захиалга цуцлагдсан")
          : t("Захиалга хүлээн авлаа")}
      </h2>
      <p>
        {t("Захиалгын дугаар:")}{" "}<strong>{orderNumber}</strong>
      </p>
      <p>
        {order.ticketType} • {order.quantity} {" "}{t("ширхэг •")}{" "}
        {Number(order.totalAmount).toLocaleString()} ₮
        {order.date ? ` • ${order.date}` : ""}
      </p>
      {paid && (
        <div className="qpayCard">
          <span>{t("Цахим тасалбар")}</span>
          <img src={qrUrl(orderUrl)} alt={t("Цахим тасалбарын QR код")} />
          <strong>{t("Төлбөр төлөгдсөн")}</strong>
        </div>
      )}
      {!paid && !cancelled && liveQr && (
        <div className="qpayCard">
          <span>QPay</span>
          <img
            src={qrUrl(order.qpayPayload || order.paymentUrl)}
            alt={t("QPay төлбөрийн QR код")}
          />
          <strong>{t("Төлбөр хүлээгдэж байна")}</strong>
        </div>
      )}
      {!paid && !cancelled && !liveQr && (
        <div className="adminNotice">
          {t("Музейн ажилтан захиалгыг баталгаажуулж, тантай холбогдоно. Төлбөрийг музейн касс дээр төлж болно. Төлбөр баталгаажсаны дараа энэ холбоосоор цахим тасалбараа нээнэ.")}{contactPhone ? ` ${t("Лавлах утас:")} ${contactPhone}.` : ""}
        </div>
      )}
      <a className="ghostButton full" href={orderUrl}>
        <ExternalLink size={18} />
        {t("Захиалгын холбоос")}</a>
    </>
  );
}

function VisitSection({ visit }) {
  return (
    <section className="visitSection" id="visit">
      <div className="visitInfo">
        <span className="sectionKicker">{t("Зочлох")}</span>
        <h2>{t(tx(visit, "title"))}</h2>
        <InfoLine icon={Clock} text={t(tx(visit, "time"))} />
        <InfoLine icon={Ticket} text={t(tx(visit, "ticket"))} />
        <InfoLine icon={MapPin} text={t(tx(visit, "address"))} />
      </div>
      {visit.mapEmbed && (
        <iframe
          title={`${visit.address || t("Музей")} — ${t("газрын зураг")}`}
          src={visit.mapEmbed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </section>
  );
}

function InfoLine({ icon: Icon, text }) {
  return (
    <p className="infoLine">
      <Icon size={19} />
      {text}
    </p>
  );
}

function todayIso() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}

// Нүүр хуудасны дээд хэсгийн доорх ажлын цаг, холбоо барих, сошиал мөр.
function InfoStrip({ data }) {
  const visit = data.visit || {};
  const contact = data.contact || {};
  const phone = isPlaceholderPhone(contact.phone) ? "" : contact.phone;
  const socials = [
    ["Facebook", contact.facebook],
    ["Instagram", contact.instagram],
    ["YouTube", contact.youtube],
  ]
    .map(([label, url]) => [label, safeUrl(url)])
    .filter(([, url]) => url);
  const seasonal = visit.hoursSummer || visit.hoursWinter;

  return (
    <section className="infoStrip" aria-label={t("Ажлын цаг")}>
      <div className="infoItem">
        <Clock size={20} />
        <div>
          <span>{t("Ажлын цаг")}</span>
          {seasonal ? (
            <>
              {visit.hoursSummer && (
                <strong>
                  {t("Зун")} {visit.hoursSummer}
                </strong>
              )}
              {visit.hoursWinter && (
                <strong>
                  {t("Өвөл")} {visit.hoursWinter}
                </strong>
              )}
            </>
          ) : (
            <strong>{t(tx(visit, "time"))}</strong>
          )}
        </div>
      </div>
      {(phone || contact.email) && (
        <div className="infoItem">
          <Phone size={20} />
          <div>
            <span>{t("Холбоо барих")}</span>
            {phone && (
              <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}>{phone}</a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            )}
          </div>
        </div>
      )}
      {socials.length > 0 && (
        <div className="infoItem">
          <Globe2 size={20} />
          <div>
            <span>{t("Биднийг дагаарай")}</span>
            <div className="socialLinks">
              {socials.map(([label, url]) => (
                <a key={label} href={url} target="_blank" rel="noreferrer">
                  {label}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function ExhibitionsSection({ exhibitions }) {
  const today = todayIso();
  const items = safeArray(exhibitions)
    .filter((item) => !item.endDate || item.endDate >= today)
    .sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  if (!items.length) return null;

  return (
    <section className="sectionWrap" id="exhibitions">
      <div className="sectionHeader">
        <div>
          <span className="sectionKicker">{t("Үзэсгэлэн")}</span>
          <h2>{t("Одоо үзүүлж буй үзэсгэлэн")}</h2>
        </div>
      </div>
      <div className="exhibitionGrid">
        {items.map((item) => {
          const upcoming = item.startDate && item.startDate > today;
          return (
            <article className="exhibitionCard" key={item.id}>
              {item.image && (
                <img src={cdnImage(item.image, 1200)} alt={tx(item, "title")} />
              )}
              <div>
                <span className={upcoming ? "statusChip upcoming" : "statusChip"}>
                  {item.startDate || item.endDate
                    ? upcoming
                      ? t("Удахгүй")
                      : t("Үргэлжилж байна")
                    : t("Байнгын")}
                </span>
                <h3>{tx(item, "title")}</h3>
                {(item.startDate || item.endDate) && (
                  <time>
                    {item.startDate} — {item.endDate}
                  </time>
                )}
                {tx(item, "desc") && <p>{tx(item, "desc")}</p>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function MuseumIntroSection({ video, guides }) {
  const embed = video?.url ? youtubeEmbed(video.url) : "";
  const videoReady = embed.includes("youtube.com/embed/");
  const guideList = safeArray(guides);
  if (!videoReady && !guideList.length) return null;

  return (
    <section className="sectionWrap" id="intro">
      <div className="sectionHeader">
        <div>
          <span className="sectionKicker">{t("Музейтэй танилцах")}</span>
          <h2>{tx(video, "title") || t("Танилцуулга видео")}</h2>
        </div>
      </div>
      <div className={videoReady && guideList.length ? "introGrid" : "introGrid single"}>
        {videoReady && (
          <div className="introVideo">
            <iframe
              src={`${embed.replace("www.youtube.com", "www.youtube-nocookie.com")}?rel=0`}
              title={tx(video, "title") || t("Танилцуулга видео")}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
            />
          </div>
        )}
        {guideList.length > 0 && (
          <div className="guideBox">
            <h3>{t("Музейн хөтөч")}</h3>
            {guideList.map((guide) => (
              <a
                key={guide.id}
                className="ghostButton full"
                href={guide.url}
                target="_blank"
                rel="noreferrer"
              >
                <Download size={18} />
                {t("Хөтөч татах")} — {guide.language}
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function NewsSection({ news }) {
  const items = safeArray(news).filter((item) => textValue(item?.title));
  if (!items.length) return null;
  return (
    <section className="sectionWrap" id="news">
      <div className="sectionHeader">
        <div>
          <span className="sectionKicker">{t("Мэдээ")}</span>
          <h2>{t("Мэдээ, зарлал")}</h2>
        </div>
      </div>
      <div className="newsGrid">
        {items.map((item, index) => (
          <article
            className="newsCard"
            id={`news-${index}`}
            key={item.title + index}
          >
            <time>{item.date}</time>
            <h3>{tx(item, "title")}</h3>
            <p>{tx(item, "desc")}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function QrBox({ url }) {
  return (
    <div className="qrBox">
      <QrCode size={24} />
      <h3>{t("QR тайлбар")}</h3>
      <img src={qrUrl(url)} alt={t("QR код")} />
      <p>{t("Энэ хуудсыг зочин утсаараа нээж тайлбартай танилцана.")}</p>
    </div>
  );
}

function Footer({ data, navigate }) {
  return (
    <footer className="footer" id="contact">
      <div>
        <strong>{tx(data, "museumName")}</strong>
        <p>{t(tx(data, "slogan"))}</p>
      </div>
      <div>
        <NavLink to="/halls" navigate={navigate}>
          {t("Танхим")}</NavLink>
        <NavLink to="/education" navigate={navigate}>
          {t("Боловсролын хөтөлбөр")}</NavLink>
        <NavLink to="/vr-ar" navigate={navigate}>
          {t("VR/AR үзмэр")}</NavLink>
        <NavLink to="/ticket" navigate={navigate}>
          {t("Цахим тасалбар")}</NavLink>
      </div>
      <address>
        {data.contact.address && (
          <span>
            <MapPin size={16} />
            {tx(data.contact, "address")}
          </span>
        )}
        {data.contact.email && (
          <a href={`mailto:${data.contact.email}`}>
            <Mail size={16} />
            {data.contact.email}
          </a>
        )}
        {!isPlaceholderPhone(data.contact.phone) && (
          <a href={`tel:${data.contact.phone.replace(/[^0-9+]/g, "")}`}>
            <Phone size={16} />
            {data.contact.phone}
          </a>
        )}
        <small>
          © {new Date().getFullYear()} {tx(data, "museumName")}
        </small>
      </address>
    </footer>
  );
}

// Жинхэнэ <a href> холбоос: шинэ табд нээх, хуваалцах, хайлтын системд
// харагдах боломжтой. Энгийн дарахад хуудас дахин ачаалахгүй шилжинэ.
function NavLink({ to, navigate, children, ...rest }) {
  return (
    <a
      href={to}
      {...rest}
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        ) {
          return;
        }
        event.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

function NotFound({ navigate, title }) {
  return (
    <main className="notFound">
      <h1>{title}</h1>
      <p>{t("Хуудас устсан эсвэл холбоос өөрчлөгдсөн байж болно.")}</p>
      <button className="primaryButton" onClick={() => navigate("/halls")}>
        <Layers3 size={18} />
        {t("Танхим руу очих")}</button>
    </main>
  );
}

function EmptyState({ title }) {
  return (
    <div className="emptyState">
      <Database size={26} />
      <p>{title}</p>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  required,
  min,
  max,
  autoComplete,
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        value={value || ""}
        min={min}
        max={max}
        required={required}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

function TextArea({ label, value, onChange }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        value={value || ""}
        rows={5}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}

export {
  cdnImage,
  EmptyState,
  safeArray,
  textValue,
  normalizeArVr,
  museumImages,
  normalizeTimelineSlide,
  normalizeTransparency,
  normalizeFileItem,
  normalizePublication,
  normalizeEducation,
  exhibitPublicUrl,
  qrUrl,
  TextArea,
  TextField,
  createId,
  normalizeTicketType,
  paymentStatusKey,
};
