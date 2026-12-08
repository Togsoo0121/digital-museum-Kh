// Админ самбар: зөвхөн /admin нээгдэх үед тусад нь ачаалагдана.
import { useEffect, useId, useState } from "react";
import { Bell, BookOpen, Building2, CircleCheck as CheckCircle2, ChevronRight, Database, Download, ExternalLink, Eye, FileText, FileUp, Globe2, GraduationCap, Home, Image as ImageIcon, Layers3, LayoutDashboard, Loader2, Lock, LogOut, Music, Newspaper, Plus, QrCode, Save, Settings, ShieldCheck, Sparkles, Ticket, Trash2, Upload, Video } from "lucide-react";
import {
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
} from "./App.jsx";

function safeFileName(value, fallback = "exhibit-qr") {
  const cleaned = textValue(value, fallback)
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}


async function downloadQrCode(url, title) {
  try {
    const response = await fetch(qrUrl(url, 900));
    if (!response.ok) throw new Error("QR download failed");
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = `${safeFileName(title)}-qr.png`;
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  } catch {
    const anchor = document.createElement("a");
    anchor.href = qrUrl(url, 900);
    anchor.target = "_blank";
    anchor.rel = "noreferrer";
    anchor.click();
  }
}


function printQrCode(url, title) {
  const printWindow = window.open("", "_blank", "width=760,height=900");
  if (!printWindow) return;
  const doc = printWindow.document;
  doc.open();
  doc.write(
    "<!doctype html><html><head><title>QR</title></head><body></body></html>"
  );
  doc.close();

  const style = doc.createElement("style");
  style.textContent = `
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Arial, sans-serif; color: #171615; }
    main { width: min(640px, 100% - 48px); text-align: center; }
    img { width: 360px; height: 360px; max-width: 100%; }
    h1 { font-size: 28px; margin: 0 0 14px; }
    p { overflow-wrap: anywhere; color: #555; font-size: 14px; line-height: 1.5; }
  `;
  doc.head.appendChild(style);

  const main = doc.createElement("main");
  const heading = doc.createElement("h1");
  heading.textContent = title || "Үзмэрийн QR код";
  const image = doc.createElement("img");
  image.src = qrUrl(url, 720);
  image.alt = "QR код";
  const link = doc.createElement("p");
  link.textContent = url;
  main.append(heading, image, link);
  doc.body.appendChild(main);
  image.onload = () => {
    printWindow.focus();
    printWindow.print();
  };
}


function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}


function paymentStatusLabel(status) {
  const value = textValue(status, "pending");
  if (value === "paid" || value === "Баталгаажсан") return "Төлөгдсөн";
  if (value === "cancelled" || value === "Цуцалсан") return "Цуцалсан";
  return "Хүлээгдэж байна";
}


function csvEscape(value) {
  return `"${textValue(value).replace(/"/g, '""')}"`;
}


function exportOrdersCsv(orders) {
  const header = [
    "Order ID",
    "Customer",
    "Phone",
    "Email",
    "Ticket type",
    "Quantity",
    "Total amount",
    "Payment status",
    "Date",
    "Created",
  ];
  const rows = safeArray(orders).map((order) => [
    order.id,
    order.name,
    order.phone,
    order.email,
    order.ticketType,
    order.quantity,
    order.totalAmount,
    paymentStatusLabel(order.paymentStatus),
    order.date,
    order.createdAt,
  ]);
  const csv = [header, ...rows]
    .map((row) => row.map(csvEscape).join(","))
    .join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `ticket-orders-${new Date()
    .toISOString()
    .slice(0, 10)}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}


function AdminQrSection({ title, exhibitId, url }) {
  return (
    <section className="adminQrPanel">
      <div>
        <span className="sectionKicker">Байнгын QR</span>
        <h3>Үзмэрийн QR код</h3>
        <p>
          QR нь одоогийн домэйнээс автоматаар үүсэж, үзмэрийн public detail
          хуудас руу заана. Үзмэр устгагдаагүй, домэйн идэвхтэй байгаа үед QR
          ажиллана.
        </p>
        <div className="qrMeta">
          <span>ID: {exhibitId || "Автоматаар үүснэ"}</span>
          <a href={url} target="_blank" rel="noreferrer">
            {url}
          </a>
        </div>
        <div className="qrActions">
          <a
            className="ghostButton"
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={17} />
            Preview
          </a>
          <button
            className="ghostButton"
            onClick={() => downloadQrCode(url, title)}
          >
            <Download size={17} />
            Татах
          </button>
          <button
            className="primaryButton"
            onClick={() => printQrCode(url, title)}
          >
            <QrCode size={17} />
            Хэвлэх
          </button>
        </div>
      </div>
      <img src={qrUrl(url)} alt={`${title} QR код`} />
    </section>
  );
}


function AdminPage(props) {
  const {
    data,
    adminLoggedIn,
    adminCheck,
    unreadNotifications,
    authUser,
    email,
    password,
    setEmail,
    setPassword,
    loginWithRole,
    logout,
    saveData,
    saving,
    uploading,
    dbStatus,
    dbError,
    navigate,
    totalHalls,
    totalExhibits,
    updateField,
    updateNested,
    uploadMany,
    uploadLogo,
    uploadHero,
    uploadLoaderMedia,
    addFloor,
    updateFloor,
    deleteFloor,
    addHall,
    updateHall,
    deleteHall,
    addExhibit,
    updateExhibit,
    deleteExhibit,
    uploadFloorImage,
    uploadFloorVideos,
    uploadHallMedia,
    uploadExhibitMedia,
    deleteMedia,
    addUrlMedia,
    addItem,
    updateItem,
    deleteItem,
    markTicketPaid,
    cancelTicketOrder,
    markNotificationRead,
    uploadEducationMedia,
    uploadArVrMedia,
    uploadSeoImage,
    uploadTimelineImage,
    updateAboutPage,
    uploadAboutImages,
    uploadAboutVideo,
    uploadAboutDirectorImage,
    deleteAboutImage,
    uploadPublicationCover,
    uploadPublicationFiles,
    uploadTransparencyFiles,
    createBackup,
    restoreBackup,
    downloadBackup,
  } = props;

  const [tab, setTab] = useState("dashboard");
  const [openHall, setOpenHall] = useState("0-0");
  const [ticketFilter, setTicketFilter] = useState("all");
  const [browserNotifyEnabled, setBrowserNotifyEnabled] = useState(false);

  useEffect(() => {
    if (!adminLoggedIn || typeof Notification === "undefined") return;
    setBrowserNotifyEnabled(Notification.permission === "granted");
  }, [adminLoggedIn]);

  useEffect(() => {
    if (
      !adminLoggedIn ||
      typeof Notification === "undefined" ||
      Notification.permission !== "granted"
    ) {
      return;
    }
    const latest = safeArray(data.notifications).find((item) => !item.read);
    if (!latest) return;
    const key = `notified-${latest.id}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    new Notification("Шинэ тасалбарын захиалга", {
      body: `${latest.customerName} • ${
        latest.ticketType
      } • ${latest.totalAmount.toLocaleString()} MNT`,
    });
  }, [adminLoggedIn, data.notifications]);

  const requestBrowserNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    setBrowserNotifyEnabled(permission === "granted");
  };

  const ticketTypes = safeArray(data.paymentSettings?.ticketTypes);
  const ticketOrders = safeArray(data.ticketRequests);
  const filteredTicketOrders =
    ticketFilter === "all"
      ? ticketOrders
      : ticketOrders.filter(
          (order) =>
            paymentStatusKey(order.paymentStatus || order.status) ===
            ticketFilter
        );
  const ticketNotifications = safeArray(data.notifications);

  const updatePaymentMode = (mode) =>
    updateNested("paymentSettings", "mode", mode === "live" ? "live" : "demo");

  const updateTicketTypeSetting = (index, field, value) => {
    updateNested(
      "paymentSettings",
      "ticketTypes",
      ticketTypes.map((item, itemIndex) =>
        itemIndex === index
          ? normalizeTicketType({
              ...item,
              [field]: field === "price" ? Number(value || 0) : value,
            })
          : item
      )
    );
  };

  const addTicketTypeSetting = () =>
    updateNested("paymentSettings", "ticketTypes", [
      ...ticketTypes,
      normalizeTicketType({
        id: createId(),
        name: "Шинэ тасалбар",
        price: 0,
        description: "",
      }),
    ]);

  const deleteTicketTypeSetting = (index) =>
    updateNested(
      "paymentSettings",
      "ticketTypes",
      ticketTypes.filter((_, itemIndex) => itemIndex !== index)
    );

  if (!adminLoggedIn) {
    return (
      <main className="adminLoginPage">
        <form
          className="adminLogin"
          onSubmit={(event) => {
            event.preventDefault();
            loginWithRole("admin");
          }}
        >
          <span className="adminBadge">
            <Lock size={18} />
            Админ
          </span>
          <h1>Админ нэвтрэх</h1>
          <p>
            Удирдлагын самбар зөвхөн баталгаажсан админ хэрэглэгч нэвтэрсний
            дараа нээгдэнэ.
          </p>
          {authUser && adminCheck === "checking" && (
            <div className="adminNotice">Админ эрхийг шалгаж байна...</div>
          )}
          {authUser && adminCheck === "denied" && (
            <div className="adminNotice error">
              {authUser.email} хэрэглэгч админ эрхгүй байна. Firebase Realtime
              Database-д <code>admins/{authUser.uid}</code> = <code>true</code>{" "}
              гэж нэмсний дараа дахин нэвтэрнэ үү.
              <button
                className="ghostButton full"
                type="button"
                onClick={logout}
              >
                <LogOut size={18} />
                Гарах
              </button>
            </div>
          )}
          {dbError && <div className="adminNotice error">{dbError}</div>}
          <TextField
            label="Email"
            value={email}
            onChange={setEmail}
            autoComplete="username"
          />
          <TextField
            label="Нууц үг"
            value={password}
            onChange={setPassword}
            type="password"
            autoComplete="current-password"
          />
          <button className="primaryButton full" type="submit">
            <ShieldCheck size={18} />
            Админ нэвтрэх
          </button>
          <button
            className="ghostButton full"
            type="button"
            onClick={() => navigate("/")}
          >
            <Home size={18} />
            Нүүр рүү буцах
          </button>
        </form>
      </main>
    );
  }

  const tabs = [
    { key: "dashboard", label: "Хянах самбар", icon: LayoutDashboard },
    { key: "home", label: "Нүүр хуудас", icon: Home },
    { key: "halls", label: "Танхим", icon: Layers3 },
    { key: "exhibits", label: "Үзмэр", icon: Sparkles },
    { key: "about", label: "Бидний тухай", icon: Building2 },
    { key: "education", label: "Боловсрол", icon: GraduationCap },
    { key: "publications", label: "Ном хэвлэл", icon: BookOpen },
    { key: "transparency", label: "Ил тод байдал", icon: FileText },
    { key: "tickets", label: "Тасалбар", icon: Ticket },
    { key: "arvr", label: "VR/AR", icon: Globe2 },
    { key: "seo", label: "SEO", icon: Globe2 },
    { key: "media", label: "Медиа сан", icon: ImageIcon },
    { key: "site", label: "Ерөнхий тохиргоо", icon: Settings },
    { key: "loading", label: "Ачаалах дэлгэц", icon: Loader2 },
    { key: "news", label: "Мэдээ", icon: Newspaper },
    { key: "backup", label: "Нөөцлөлт", icon: Database },
  ];

  return (
    <main className="adminPage">
      <aside className="adminSidebar">
        <button className="brand adminBrand" onClick={() => navigate("/")}>
          <span className="brandMark" style={{ background: data.logoBg }}>
            {data.logo ? <img src={data.logo} alt={data.museumName} /> : "ХМ"}
          </span>
          <span>
            <strong>Admin</strong>
            <small>{data.museumName}</small>
          </span>
        </button>

        <nav>
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                className={tab === item.key ? "active" : ""}
                onClick={() => setTab(item.key)}
              >
                <Icon size={18} />
                {item.label}
                {item.key === "tickets" && unreadNotifications > 0 && (
                  <span className="navBadge">{unreadNotifications}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="adminSidebarActions">
          <button onClick={() => navigate("/")}>
            <Eye size={18} />
            Сайт харах
          </button>
          <button onClick={logout}>
            <LogOut size={18} />
            Гарах
          </button>
        </div>
      </aside>

      <section className="adminContent">
        <div className="adminTop">
          <div>
            <span className="sectionKicker">Удирдлагын төв</span>
            <h1>{data.museumName}</h1>
            <p>
              {uploading
                ? `${uploading} байршуулж байна...`
                : saving
                ? "Өөрчлөлт хадгалж байна..."
                : dbStatus || "Өөрчлөлт Firebase database руу хадгалагдана."}
            </p>
          </div>

          <div className="adminTopActions">
            <span
              className={saving || uploading ? "savePill busy" : "savePill"}
            >
              <Save size={16} />
              {saving || uploading ? "Хадгалж байна" : "Бэлэн"}
            </span>

            <button
              className="primaryButton"
              type="button"
              onClick={() => saveData(data)}
            >
              <Save size={16} />
              Хадгалах
            </button>
          </div>
        </div>
        <button
          className="primaryButton"
          type="button"
          onClick={() => saveData(data)}
        >
          <Save size={16} />
          Хадгалах
        </button>
        {dbError && <div className="adminNotice error">{dbError}</div>}

        {tab === "dashboard" && (
          <div className="adminStack">
            <div className="adminStats">
              <AdminMetric
                label="Давхар"
                value={data.floors.length}
                icon={Building2}
              />
              <AdminMetric label="Танхим" value={totalHalls} icon={Layers3} />
              <AdminMetric
                label="Үзмэр"
                value={totalExhibits}
                icon={Sparkles}
              />
              <AdminMetric
                label="Хүсэлт"
                value={safeArray(data.ticketRequests).length}
                icon={Ticket}
              />
              <AdminMetric
                label="Шинэ мэдэгдэл"
                value={unreadNotifications}
                icon={Bell}
              />
            </div>
            <div className="adminBlock">
              <h2>Firebase тохиргооны зөвлөмж</h2>
              <div className="statusGrid">
                <Status label="Auth" value="Admin login шаардлагатай" />
                <Status
                  label="Database rules"
                  value="Read public, write admin байх хэрэгтэй"
                />
                <Status label="Захиалгын хадгалалт" value="ticketOrders (хаалттай)" />
                <Status
                  label="Media upload"
                  value="Cloudinary preset ашиглана"
                />
              </div>
            </div>
          </div>
        )}

        {tab === "site" && (
          <div className="adminGrid">
            <div className="adminBlock">
              <h2>Ерөнхий мэдээлэл</h2>
              <TextField
                label="Музейн нэр"
                value={data.museumName}
                onChange={(value) => updateField("museumName", value)}
              />
              <TextField
                label="Slogan"
                value={data.slogan}
                onChange={(value) => updateField("slogan", value)}
              />
              <TextField
                label="Logo background color"
                value={data.logoBg}
                onChange={(value) => updateField("logoBg", value)}
              />
              <UploadBox
                title="Logo upload"
                accept="image/*"
                onUpload={uploadLogo}
                preview={data.logo}
              />
            </div>
            <div className="adminBlock">
              <h2>Hero ба танилцуулга</h2>
              <TextField
                label="Hero гарчиг"
                value={data.heroTitle}
                onChange={(value) => updateField("heroTitle", value)}
              />
              <TextArea
                label="Hero тайлбар"
                value={data.heroText}
                onChange={(value) => updateField("heroText", value)}
              />
              <UploadBox
                title="Home hero зураг"
                accept="image/*"
                onUpload={(file) => uploadHero("heroImage", file)}
                preview={data.heroImage}
              />
              <UploadBox
                title="Halls hero зураг"
                accept="image/*"
                onUpload={(file) => uploadHero("hallsHeroImage", file)}
                preview={data.hallsHeroImage}
              />
              <UploadBox
                title="Education hero зураг"
                accept="image/*"
                onUpload={(file) => uploadHero("educationHeroImage", file)}
                preview={data.educationHeroImage}
              />
              <UploadBox
                title="VR/AR үзмэр hero зураг"
                accept="image/*"
                onUpload={(file) => uploadHero("arVrHeroImage", file)}
                preview={data.arVrHeroImage}
              />
              <TextArea
                label="Музейн тухай"
                value={data.about}
                onChange={(value) => updateField("about", value)}
              />
            </div>
            <div className="adminBlock">
              <h2>Зочлох мэдээлэл</h2>
              <TextField
                label="Цагийн хуваарь"
                value={data.visit.time}
                onChange={(value) => updateNested("visit", "time", value)}
              />
              <TextArea
                label="Тасалбарын мэдээлэл"
                value={data.visit.ticket}
                onChange={(value) => updateNested("visit", "ticket", value)}
              />
              <TextField
                label="Байршил"
                value={data.visit.address}
                onChange={(value) => updateNested("visit", "address", value)}
              />
              <TextField
                label="Google map embed URL"
                value={data.visit.mapEmbed}
                onChange={(value) => updateNested("visit", "mapEmbed", value)}
              />
              <TextField
                label="Email"
                value={data.contact.email}
                onChange={(value) => updateNested("contact", "email", value)}
              />
              <TextField
                label="Утас"
                value={data.contact.phone}
                onChange={(value) => updateNested("contact", "phone", value)}
              />
            </div>
          </div>
        )}

        {tab === "loading" && (
          <div className="adminBlock">
            <h2>Loading дэлгэц</h2>
            <label className="checkRow">
              <input
                type="checkbox"
                checked={data.loader.enabled}
                onChange={(event) =>
                  updateNested("loader", "enabled", event.target.checked)
                }
              />
              Loading дэлгэц асаах
            </label>
            <TextField
              label="Loading гарчиг"
              value={data.loader.text}
              onChange={(value) => updateNested("loader", "text", value)}
            />
            <TextField
              label="Loading дэд бичвэр"
              value={data.loader.subText}
              onChange={(value) => updateNested("loader", "subText", value)}
            />
            <UploadBox
              title="Loading зураг"
              accept="image/*"
              onUpload={(file) => uploadLoaderMedia("image", file, "image")}
              preview={data.loader.image}
            />
            <UploadBox
              title="Loading видео"
              accept="video/*"
              onUpload={(file) => uploadLoaderMedia("video", file, "video")}
              preview={data.loader.video}
              video
            />
          </div>
        )}

        {(tab === "halls" || tab === "exhibits") && (
          <div className="adminStack">
            <div className="adminActionBar">
              <h2>
                {tab === "exhibits"
                  ? "Үзмэрийн удирдлага"
                  : "Танхимын удирдлага"}
              </h2>
              <button className="primaryButton" onClick={addFloor}>
                <Plus size={18} />
                Давхар нэмэх
              </button>
            </div>

            {data.floors.map((floor, floorIndex) => (
              <div
                className="adminBlock floorEditor"
                key={`floor-${floorIndex}`}
              >
                <div className="adminBlockHead">
                  <div>
                    <span className="sectionKicker">{floor.name}</span>
                    <h2>{floor.title}</h2>
                  </div>
                  <button
                    className="dangerButton"
                    onClick={() => deleteFloor(floorIndex)}
                  >
                    <Trash2 size={17} />
                    Давхар устгах
                  </button>
                </div>
                <div className="formGrid">
                  <TextField
                    label="Давхар нэр"
                    value={floor.name}
                    onChange={(value) => updateFloor(floorIndex, "name", value)}
                  />
                  <TextField
                    label="Давхар гарчиг"
                    value={floor.title}
                    onChange={(value) =>
                      updateFloor(floorIndex, "title", value)
                    }
                  />
                </div>
                <TextArea
                  label="Давхар тайлбар"
                  value={floor.desc}
                  onChange={(value) => updateFloor(floorIndex, "desc", value)}
                />
                <div className="mediaAdminGrid">
                  <UploadBox
                    title="Давхрын зураг"
                    accept="image/*"
                    onUpload={(file) => uploadFloorImage(floorIndex, file)}
                    preview={floor.image}
                  />
                  <UploadBox
                    title="Давхрын видео"
                    accept="video/*"
                    onUpload={(files) => uploadFloorVideos(floorIndex, files)}
                    multiple
                    video
                  />
                </div>
                <MediaList
                  items={floor.videos}
                  video
                  onDelete={(index) =>
                    deleteMedia("floor", [floorIndex], "videos", index)
                  }
                />
                <UrlAdd
                  label="Давхрын видео URL"
                  onAdd={(url) =>
                    addUrlMedia("floor", [floorIndex], "videos", url)
                  }
                />

                <div className="nestedAction">
                  <button onClick={() => addHall(floorIndex)}>
                    <Plus size={17} />
                    Танхим нэмэх
                  </button>
                </div>

                {safeArray(floor.halls).map((hall, hallIndex) => {
                  const key = `${floorIndex}-${hallIndex}`;
                  const isOpen = openHall === key;
                  return (
                    <div className="hallEditor" key={key}>
                      <div className="hallEditorHead">
                        <button onClick={() => setOpenHall(isOpen ? "" : key)}>
                          <ChevronRight
                            size={18}
                            className={isOpen ? "rotated" : ""}
                          />
                          <span>
                            <strong>{hall.title}</strong>
                            <small>
                              {safeArray(hall.exhibits).length} үзмэр
                            </small>
                          </span>
                        </button>
                        <button
                          className="dangerMini"
                          onClick={() => deleteHall(floorIndex, hallIndex)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {isOpen && (
                        <div className="adminEditor">
                          <TextField
                            label="Танхим нэр"
                            value={hall.title}
                            onChange={(value) =>
                              updateHall(floorIndex, hallIndex, "title", value)
                            }
                          />
                          <TextField
                            label="Ангилал"
                            value={hall.category}
                            onChange={(value) =>
                              updateHall(
                                floorIndex,
                                hallIndex,
                                "category",
                                value
                              )
                            }
                          />
                          <TextArea
                            label="Товч тайлбар"
                            value={hall.shortDesc}
                            onChange={(value) =>
                              updateHall(
                                floorIndex,
                                hallIndex,
                                "shortDesc",
                                value
                              )
                            }
                          />
                          <TextArea
                            label="Дэлгэрэнгүй тайлбар"
                            value={hall.desc}
                            onChange={(value) =>
                              updateHall(floorIndex, hallIndex, "desc", value)
                            }
                          />
                          <EnglishFields
                            item={hall}
                            fields={[
                              ["title", "Hall name (English)"],
                              ["shortDesc", "Short description (English)", true],
                              ["desc", "Full description (English)", true],
                            ]}
                            onChange={(field, value) =>
                              updateHall(floorIndex, hallIndex, field, value)
                            }
                          />
                          <MediaEditor
                            title="Танхимын медиа"
                            scope="hall"
                            indexes={[floorIndex, hallIndex]}
                            item={hall}
                            uploadMedia={uploadHallMedia}
                            deleteMedia={deleteMedia}
                            addUrlMedia={addUrlMedia}
                          />
                          <div className="nestedAction">
                            <button
                              onClick={() => addExhibit(floorIndex, hallIndex)}
                            >
                              <Plus size={17} />
                              Үзмэр нэмэх
                            </button>
                          </div>
                          {safeArray(hall.exhibits).map(
                            (exhibit, exhibitIndex) => (
                              <div
                                className="exhibitEditor"
                                key={`${key}-${exhibitIndex}`}
                              >
                                <div className="adminBlockHead">
                                  <h3>{exhibit.title}</h3>
                                  <button
                                    className="dangerMini"
                                    onClick={() =>
                                      deleteExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex
                                      )
                                    }
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                                <div className="formGrid">
                                  <TextField
                                    label="Үзмэр нэр"
                                    value={exhibit.title}
                                    onChange={(value) =>
                                      updateExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex,
                                        "title",
                                        value
                                      )
                                    }
                                  />
                                  <TextField
                                    label="Ангилал"
                                    value={exhibit.category}
                                    onChange={(value) =>
                                      updateExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex,
                                        "category",
                                        value
                                      )
                                    }
                                  />
                                  <TextField
                                    label="Он цаг"
                                    value={exhibit.period}
                                    onChange={(value) =>
                                      updateExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex,
                                        "period",
                                        value
                                      )
                                    }
                                  />
                                  <TextField
                                    label="Материал"
                                    value={exhibit.material}
                                    onChange={(value) =>
                                      updateExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex,
                                        "material",
                                        value
                                      )
                                    }
                                  />
                                  <TextField
                                    label="Олдсон газар"
                                    value={exhibit.foundPlace}
                                    onChange={(value) =>
                                      updateExhibit(
                                        floorIndex,
                                        hallIndex,
                                        exhibitIndex,
                                        "foundPlace",
                                        value
                                      )
                                    }
                                  />
                                </div>
                                <TextArea
                                  label="Товч тайлбар"
                                  value={exhibit.shortDesc}
                                  onChange={(value) =>
                                    updateExhibit(
                                      floorIndex,
                                      hallIndex,
                                      exhibitIndex,
                                      "shortDesc",
                                      value
                                    )
                                  }
                                />
                                <TextArea
                                  label="Дэлгэрэнгүй тайлбар"
                                  value={exhibit.desc}
                                  onChange={(value) =>
                                    updateExhibit(
                                      floorIndex,
                                      hallIndex,
                                      exhibitIndex,
                                      "desc",
                                      value
                                    )
                                  }
                                />
                                <EnglishFields
                                  item={exhibit}
                                  fields={[
                                    ["title", "Exhibit name (English)"],
                                    ["shortDesc", "Short description (English)", true],
                                    ["desc", "Full description (English)", true],
                                  ]}
                                  onChange={(field, value) =>
                                    updateExhibit(
                                      floorIndex,
                                      hallIndex,
                                      exhibitIndex,
                                      field,
                                      value
                                    )
                                  }
                                />
                                <AdminQrSection
                                  title={exhibit.title}
                                  exhibitId={exhibit.id}
                                  url={exhibitPublicUrl(
                                    exhibit,
                                    floorIndex,
                                    hallIndex,
                                    exhibitIndex
                                  )}
                                />
                                <MediaEditor
                                  title="Үзмэрийн медиа"
                                  scope="exhibit"
                                  indexes={[
                                    floorIndex,
                                    hallIndex,
                                    exhibitIndex,
                                  ]}
                                  item={exhibit}
                                  uploadMedia={uploadExhibitMedia}
                                  deleteMedia={deleteMedia}
                                  addUrlMedia={addUrlMedia}
                                  sidePhotos
                                />
                              </div>
                            )
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {tab === "about" && (
          <div className="adminStack">
            <div className="adminActionBar">
              <h2>Бидний тухай хуудас</h2>
            </div>
            {[
              ["greeting", "Мэндчилгээ"],
              ["structure", "Музейн бүтэц"],
              ["organization", "Зохион байгуулалт"],
              ["intro", "Товч танилцуулга"],
            ].map(([sectionKey, label]) => {
              const pageData = data.aboutPages[sectionKey] || {};
              return (
                <div className="adminBlock" key={sectionKey}>
                  <div className="adminBlockHead">
                    <div>
                      <span className="sectionKicker">{label}</span>
                      <h2>{pageData.title}</h2>
                    </div>
                    <label className="checkRow compact">
                      <input
                        type="checkbox"
                        checked={pageData.published !== false}
                        onChange={(event) =>
                          updateAboutPage(
                            sectionKey,
                            "published",
                            event.target.checked
                          )
                        }
                      />
                      Нийтлэх
                    </label>
                  </div>
                  <div className="formGrid">
                    <TextField
                      label="Гарчиг"
                      value={pageData.title}
                      onChange={(value) =>
                        updateAboutPage(sectionKey, "title", value)
                      }
                    />
                    <TextField
                      label="Дэд гарчиг"
                      value={pageData.subtitle}
                      onChange={(value) =>
                        updateAboutPage(sectionKey, "subtitle", value)
                      }
                    />
                    <TextField
                      label="Sort order"
                      type="number"
                      value={pageData.sortOrder}
                      onChange={(value) =>
                        updateAboutPage(sectionKey, "sortOrder", value)
                      }
                    />
                    <TextField
                      label="Видео URL"
                      value={pageData.video}
                      onChange={(value) =>
                        updateAboutPage(sectionKey, "video", value)
                      }
                    />
                  </div>
                  {sectionKey === "greeting" && (
                    <>
                      <div className="formGrid">
                        <TextField
                          label="Захирлын нэр"
                          value={pageData.directorName}
                          onChange={(value) =>
                            updateAboutPage(sectionKey, "directorName", value)
                          }
                        />
                        <TextField
                          label="Албан тушаал"
                          value={pageData.role}
                          onChange={(value) =>
                            updateAboutPage(sectionKey, "role", value)
                          }
                        />
                      </div>
                      <UploadBox
                        title="Захирлын зураг"
                        accept="image/*"
                        onUpload={(file) =>
                          uploadAboutDirectorImage(sectionKey, file)
                        }
                        preview={pageData.image}
                      />
                    </>
                  )}
                  <TextArea
                    label={
                      sectionKey === "organization"
                        ? "Байгууллагын тайлбар"
                        : "Дэлгэрэнгүй текст"
                    }
                    value={
                      sectionKey === "organization"
                        ? pageData.description
                        : pageData.body
                    }
                    onChange={(value) =>
                      updateAboutPage(
                        sectionKey,
                        sectionKey === "organization" ? "description" : "body",
                        value
                      )
                    }
                  />
                  {sectionKey === "organization" && (
                    <TextArea
                      label="Алба, нэгжүүд (мөр бүр нэг нэгж)"
                      value={safeArray(pageData.departments).join("\n")}
                      onChange={(value) =>
                        updateAboutPage(
                          sectionKey,
                          "departments",
                          value
                            .split("\n")
                            .map((item) => item.trim())
                            .filter(Boolean)
                        )
                      }
                    />
                  )}
                  <div className="mediaAdminGrid">
                    <UploadBox
                      title="Зураг нэмэх"
                      accept="image/*"
                      multiple
                      onUpload={(files) => uploadAboutImages(sectionKey, files)}
                      preview={pageData.images?.[0]}
                    />
                    <UploadBox
                      title="Видео upload"
                      accept="video/*"
                      video
                      onUpload={(file) => uploadAboutVideo(sectionKey, file)}
                      preview={pageData.video}
                    />
                  </div>
                  <MediaList
                    items={pageData.images}
                    onDelete={(index) => deleteAboutImage(sectionKey, index)}
                  />
                  <UrlAdd
                    label="Зураг URL"
                    onAdd={(url) =>
                      updateAboutPage(sectionKey, "images", [
                        ...safeArray(pageData.images),
                        url,
                      ])
                    }
                  />
                </div>
              );
            })}
          </div>
        )}

        {tab === "education" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>Боловсролын ажил</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem(
                    "educationPrograms",
                    normalizeEducation({ title: "Шинэ хөтөлбөр" })
                  )
                }
              >
                <Plus size={18} />
                Хөтөлбөр нэмэх
              </button>
            </div>
            {safeArray(data.educationPrograms).map((program, index) => (
              <div className="listEditor" key={`program-${index}`}>
                <div className="formGrid">
                  <TextField
                    label="Гарчиг"
                    value={program.title}
                    onChange={(value) =>
                      updateItem("educationPrograms", index, "title", value)
                    }
                  />
                  <TextField
                    label="Ангилал"
                    value={program.type}
                    onChange={(value) =>
                      updateItem("educationPrograms", index, "type", value)
                    }
                  />
                  <TextField
                    label="Зорилтот бүлэг"
                    value={program.audience}
                    onChange={(value) =>
                      updateItem("educationPrograms", index, "audience", value)
                    }
                  />
                </div>
                <TextArea
                  label="Тайлбар"
                  value={program.desc}
                  onChange={(value) =>
                    updateItem("educationPrograms", index, "desc", value)
                  }
                />
                <EnglishFields
                  item={program}
                  fields={[
                    ["title", "Program title (English)"],
                    ["audience", "Audience (English)"],
                    ["desc", "Description (English)", true],
                  ]}
                  onChange={(field, value) =>
                    updateItem("educationPrograms", index, field, value)
                  }
                />
                <div className="mediaAdminGrid">
                  <UploadBox
                    title="Сургалтын материал"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,image/*"
                    multiple
                    document
                    onUpload={(files) =>
                      uploadEducationMedia(index, "resources", files, "raw")
                    }
                  />
                  <UploadBox
                    title="Сургалтын видео"
                    accept="video/*"
                    multiple
                    video
                    onUpload={(files) =>
                      uploadEducationMedia(index, "videos", files, "video")
                    }
                  />
                </div>
                <MediaList
                  items={program.resources}
                  document
                  onDelete={(i) =>
                    updateItem(
                      "educationPrograms",
                      index,
                      "resources",
                      safeArray(program.resources).filter((_, n) => n !== i)
                    )
                  }
                />
                <UrlAdd
                  label="Материал URL"
                  onAdd={(url) =>
                    updateItem("educationPrograms", index, "resources", [
                      ...safeArray(program.resources),
                      url,
                    ])
                  }
                />
                <MediaList
                  items={program.videos}
                  video
                  onDelete={(i) =>
                    updateItem(
                      "educationPrograms",
                      index,
                      "videos",
                      safeArray(program.videos).filter((_, n) => n !== i)
                    )
                  }
                />
                <UrlAdd
                  label="Видео URL"
                  onAdd={(url) =>
                    updateItem("educationPrograms", index, "videos", [
                      ...safeArray(program.videos),
                      url,
                    ])
                  }
                />
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("educationPrograms", index)}
                >
                  <Trash2 size={17} />
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "publications" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>Ном хэвлэл</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem(
                    "publications",
                    normalizePublication({
                      id: createId(),
                      title: "Шинэ ном хэвлэл",
                      year: new Date().getFullYear().toString(),
                      author: "Хэнтий аймгийн музей",
                      category: "Ном хэвлэл",
                      published: true,
                    })
                  )
                }
              >
                <Plus size={18} />
                Ном хэвлэл нэмэх
              </button>
            </div>
            {safeArray(data.publications).map((item, index) => (
              <div className="listEditor" key={item.id || index}>
                <div className="adminBlockHead">
                  <h3>{item.title}</h3>
                  <label className="checkRow compact">
                    <input
                      type="checkbox"
                      checked={item.published !== false}
                      onChange={(event) =>
                        updateItem(
                          "publications",
                          index,
                          "published",
                          event.target.checked
                        )
                      }
                    />
                    Нийтлэх
                  </label>
                </div>
                <div className="formGrid">
                  <TextField
                    label="Гарчиг"
                    value={item.title}
                    onChange={(value) =>
                      updateItem("publications", index, "title", value)
                    }
                  />
                  <TextField
                    label="Он"
                    value={item.year}
                    onChange={(value) =>
                      updateItem("publications", index, "year", value)
                    }
                  />
                  <TextField
                    label="Зохиогч / редактор"
                    value={item.author}
                    onChange={(value) =>
                      updateItem("publications", index, "author", value)
                    }
                  />
                  <TextField
                    label="Ангилал"
                    value={item.category}
                    onChange={(value) =>
                      updateItem("publications", index, "category", value)
                    }
                  />
                  <TextField
                    label="Sort order"
                    type="number"
                    value={item.sortOrder}
                    onChange={(value) =>
                      updateItem("publications", index, "sortOrder", value)
                    }
                  />
                </div>
                <TextArea
                  label="Товч тайлбар"
                  value={item.desc}
                  onChange={(value) =>
                    updateItem("publications", index, "desc", value)
                  }
                />
                <TextArea
                  label="Дэлгэрэнгүй тайлбар"
                  value={item.fullDesc}
                  onChange={(value) =>
                    updateItem("publications", index, "fullDesc", value)
                  }
                />
                <div className="mediaAdminGrid">
                  <UploadBox
                    title="Cover image"
                    accept="image/*"
                    onUpload={(file) => uploadPublicationCover(index, file)}
                    preview={item.coverImage}
                  />
                  <UploadBox
                    title="PDF / DOCX / ZIP / зураг"
                    accept=".pdf,.doc,.docx,.zip,image/*"
                    multiple
                    document
                    onUpload={(files) => uploadPublicationFiles(index, files)}
                  />
                </div>
                <MediaList
                  items={safeArray(item.files).map((file) => file.url || file)}
                  document
                  onDelete={(fileIndex) =>
                    updateItem(
                      "publications",
                      index,
                      "files",
                      safeArray(item.files).filter((_, n) => n !== fileIndex)
                    )
                  }
                />
                <UrlAdd
                  label="Файл URL"
                  onAdd={(url) =>
                    updateItem("publications", index, "files", [
                      ...safeArray(item.files),
                      normalizeFileItem(url),
                    ])
                  }
                />
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("publications", index)}
                >
                  <Trash2 size={17} />
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "transparency" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>Ил тод байдал</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem(
                    "transparency",
                    normalizeTransparency({
                      id: createId(),
                      title: "Шинэ ил тод мэдээлэл",
                      date: new Date().toISOString().slice(0, 10),
                      category: "Мэдээлэл",
                      published: true,
                    })
                  )
                }
              >
                <Plus size={18} />
                Мэдээлэл нэмэх
              </button>
            </div>
            {safeArray(data.transparency).map((item, index) => (
              <div className="listEditor" key={item.id || index}>
                <div className="adminBlockHead">
                  <h3>{item.title}</h3>
                  <label className="checkRow compact">
                    <input
                      type="checkbox"
                      checked={item.published !== false}
                      onChange={(event) =>
                        updateItem(
                          "transparency",
                          index,
                          "published",
                          event.target.checked
                        )
                      }
                    />
                    Нийтлэх
                  </label>
                </div>
                <div className="formGrid">
                  <TextField
                    label="Гарчиг"
                    value={item.title}
                    onChange={(value) =>
                      updateItem("transparency", index, "title", value)
                    }
                  />
                  <TextField
                    label="Огноо"
                    type="date"
                    value={item.date}
                    onChange={(value) =>
                      updateItem("transparency", index, "date", value)
                    }
                  />
                  <TextField
                    label="Ангилал"
                    value={item.category}
                    onChange={(value) =>
                      updateItem("transparency", index, "category", value)
                    }
                  />
                  <TextField
                    label="Sort order"
                    type="number"
                    value={item.sortOrder}
                    onChange={(value) =>
                      updateItem("transparency", index, "sortOrder", value)
                    }
                  />
                  <TextField
                    label="Үндсэн файл URL"
                    value={item.fileUrl}
                    onChange={(value) =>
                      updateItem("transparency", index, "fileUrl", value)
                    }
                  />
                </div>
                <TextArea
                  label="Тайлбар"
                  value={item.desc}
                  onChange={(value) =>
                    updateItem("transparency", index, "desc", value)
                  }
                />
                <UploadBox
                  title="Тайлан / санхүү / зарын файл"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.zip,image/*"
                  multiple
                  document
                  onUpload={(files) => uploadTransparencyFiles(index, files)}
                />
                <MediaList
                  items={safeArray(item.files).map((file) => file.url || file)}
                  document
                  onDelete={(fileIndex) =>
                    updateItem(
                      "transparency",
                      index,
                      "files",
                      safeArray(item.files).filter((_, n) => n !== fileIndex)
                    )
                  }
                />
                <UrlAdd
                  label="Файл URL"
                  onAdd={(url) =>
                    updateItem("transparency", index, "files", [
                      ...safeArray(item.files),
                      normalizeFileItem(url),
                    ])
                  }
                />
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("transparency", index)}
                >
                  <Trash2 size={17} />
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "timeline" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>Товч танилцуулгын timeline слайд</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem(
                    "timelineSlides",
                    normalizeTimelineSlide({
                      year: "Шинэ он",
                      title: "Шинэ түүхэн үе",
                      image: museumImages.halls,
                      desc: "",
                    })
                  )
                }
              >
                <Plus size={18} />
                Слайд нэмэх
              </button>
            </div>
            {safeArray(data.timelineSlides).map((slide, index) => (
              <div className="listEditor" key={`slide-${index}`}>
                <div className="formGrid">
                  <TextField
                    label="Он / огноо"
                    value={slide.year}
                    onChange={(value) =>
                      updateItem("timelineSlides", index, "year", value)
                    }
                  />
                  <TextField
                    label="Гарчиг"
                    value={slide.title}
                    onChange={(value) =>
                      updateItem("timelineSlides", index, "title", value)
                    }
                  />
                </div>
                <TextArea
                  label="Тайлбар"
                  value={slide.desc}
                  onChange={(value) =>
                    updateItem("timelineSlides", index, "desc", value)
                  }
                />
                <UploadBox
                  title="Слайдын зураг"
                  accept="image/*"
                  onUpload={(file) => uploadTimelineImage(index, file)}
                  preview={slide.image}
                />
                <TextField
                  label="Зураг URL"
                  value={slide.image}
                  onChange={(value) =>
                    updateItem("timelineSlides", index, "image", value)
                  }
                />
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("timelineSlides", index)}
                >
                  <Trash2 size={17} />
                  Слайд устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "seo" && (
          <div className="adminGrid">
            <div className="adminBlock">
              <h2>SEO тохиргоо</h2>
              <TextField
                label="SEO title"
                value={data.seo.title}
                onChange={(value) => updateNested("seo", "title", value)}
              />
              <TextArea
                label="Meta description"
                value={data.seo.description}
                onChange={(value) => updateNested("seo", "description", value)}
              />
              <TextArea
                label="Keywords"
                value={data.seo.keywords}
                onChange={(value) => updateNested("seo", "keywords", value)}
              />
            </div>
            <div className="adminBlock">
              <h2>Social preview</h2>
              <TextField
                label="Open Graph title"
                value={data.seo.ogTitle}
                onChange={(value) => updateNested("seo", "ogTitle", value)}
              />
              <TextArea
                label="Open Graph description"
                value={data.seo.ogDescription}
                onChange={(value) =>
                  updateNested("seo", "ogDescription", value)
                }
              />
              <UploadBox
                title="Social preview зураг"
                accept="image/*"
                onUpload={uploadSeoImage}
                preview={data.seo.ogImage}
              />
              <TextField
                label="Social preview image URL"
                value={data.seo.ogImage}
                onChange={(value) => updateNested("seo", "ogImage", value)}
              />
            </div>
          </div>
        )}

        {tab === "arvr" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>VR/AR үзмэр медиа</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem(
                    "arVrItems",
                    normalizeArVr({ title: "Шинэ VR/AR үзмэр" })
                  )
                }
              >
                <Plus size={18} />
                Үзмэр нэмэх
              </button>
            </div>
            {safeArray(data.arVrItems).map((item, index) => (
              <div className="listEditor" key={`arvr-${index}`}>
                <div className="formGrid">
                  <TextField
                    label="Гарчиг"
                    value={item.title}
                    onChange={(value) =>
                      updateItem("arVrItems", index, "title", value)
                    }
                  />
                  <TextField
                    label="Төрөл"
                    value={item.type}
                    onChange={(value) =>
                      updateItem("arVrItems", index, "type", value)
                    }
                  />
                </div>
                <TextArea
                  label="Тайлбар"
                  value={item.desc}
                  onChange={(value) =>
                    updateItem("arVrItems", index, "desc", value)
                  }
                />
                <TextField
                  label="360 зураг / 360 видео / VR/AR / YouTube / Cloudinary URL"
                  value={item.url}
                  onChange={(value) =>
                    updateItem("arVrItems", index, "url", value)
                  }
                />
                <TextField
                  label="Fallback video URL"
                  value={item.fallbackVideo}
                  onChange={(value) =>
                    updateItem("arVrItems", index, "fallbackVideo", value)
                  }
                />
                <div className="mediaAdminGrid three">
                  <UploadBox
                    title="Thumbnail зураг"
                    accept="image/*"
                    onUpload={(file) =>
                      uploadArVrMedia(index, "thumbnail", file, "image")
                    }
                    preview={item.thumbnail}
                  />
                  <UploadBox
                    title="360/VR видео"
                    accept="video/*"
                    onUpload={(file) =>
                      uploadArVrMedia(index, "url", file, "video")
                    }
                    video
                  />
                  <UploadBox
                    title="AR model/document"
                    accept=".glb,.gltf,.usdz,.obj,.fbx,.zip,.pdf"
                    onUpload={(file) =>
                      uploadArVrMedia(index, "url", file, "raw")
                    }
                    document
                  />
                </div>
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("arVrItems", index)}
                >
                  <Trash2 size={17} />
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "home" && (
          <div className="adminStack">
            <div className="adminBlock">
              <div className="adminBlockHead">
                <div>
                  <span className="sectionKicker">Нүүр хуудас</span>
                  <h2>Ажлын цаг ба сошиал</h2>
                </div>
              </div>
              <div className="formGrid">
                <TextField
                  label="Зуны цаг (жишээ: 09:00–20:00)"
                  value={data.visit.hoursSummer}
                  onChange={(value) => updateNested("visit", "hoursSummer", value)}
                />
                <TextField
                  label="Өвлийн цаг (жишээ: 09:00–17:00)"
                  value={data.visit.hoursWinter}
                  onChange={(value) => updateNested("visit", "hoursWinter", value)}
                />
                <TextField
                  label="Facebook холбоос"
                  value={data.contact.facebook}
                  onChange={(value) => updateNested("contact", "facebook", value)}
                />
                <TextField
                  label="Instagram холбоос"
                  value={data.contact.instagram}
                  onChange={(value) => updateNested("contact", "instagram", value)}
                />
                <TextField
                  label="YouTube холбоос"
                  value={data.contact.youtube}
                  onChange={(value) => updateNested("contact", "youtube", value)}
                />
              </div>
              <p className="adminHint">
                Зун, өвлийн цагийг хоосон орхивол «Зочлох мэдээлэл» хэсгийн ажлын
                цаг харагдана. Утас, и-мэйлийг «Ерөнхий тохиргоо» хэсгээс засна.
              </p>
            </div>

            <div className="adminBlock">
              <div className="adminBlockHead">
                <h2>Одоо үзүүлж буй үзэсгэлэн</h2>
                <button
                  className="primaryButton"
                  onClick={() =>
                    addItem("exhibitions", {
                      id: createId(),
                      title: "Шинэ үзэсгэлэн",
                      titleEn: "",
                      desc: "",
                      descEn: "",
                      image: "",
                      startDate: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
                        .toISOString()
                        .slice(0, 10),
                      endDate: "",
                    })
                  }
                >
                  <Plus size={18} />
                  Үзэсгэлэн нэмэх
                </button>
              </div>
              <p className="adminHint">
                Дуусах огноо өнгөрсөн үзэсгэлэн нүүр хуудаснаас автоматаар
                нуугдана. Огноогүй үзэсгэлэн «Байнгын» гэж харагдана.
              </p>
              {safeArray(data.exhibitions).map((item, index) => (
                <div className="listEditor" key={`exhibition-${index}`}>
                  <TextField
                    label="Нэр"
                    value={item.title}
                    onChange={(value) =>
                      updateItem("exhibitions", index, "title", value)
                    }
                  />
                  <div className="formGrid">
                    <TextField
                      label="Эхлэх огноо"
                      type="date"
                      value={item.startDate}
                      onChange={(value) =>
                        updateItem("exhibitions", index, "startDate", value)
                      }
                    />
                    <TextField
                      label="Дуусах огноо"
                      type="date"
                      value={item.endDate}
                      onChange={(value) =>
                        updateItem("exhibitions", index, "endDate", value)
                      }
                    />
                  </div>
                  <TextArea
                    label="Тайлбар"
                    value={item.desc}
                    onChange={(value) =>
                      updateItem("exhibitions", index, "desc", value)
                    }
                  />
                  <UploadBox
                    title="Үзэсгэлэнгийн зураг"
                    accept="image/*"
                    preview={item.image}
                    onUpload={async (file) => {
                      const [url] = await uploadMany([file], "image");
                      if (url) updateItem("exhibitions", index, "image", url);
                    }}
                  />
                  <EnglishFields
                    item={item}
                    fields={[
                      ["title", "Title (English)"],
                      ["desc", "Description (English)", true],
                    ]}
                    onChange={(field, value) =>
                      updateItem("exhibitions", index, field, value)
                    }
                  />
                  <button
                    className="dangerButton"
                    onClick={() => deleteItem("exhibitions", index)}
                  >
                    <Trash2 size={17} />
                    Устгах
                  </button>
                </div>
              ))}
            </div>

            <div className="adminBlock">
              <div className="adminBlockHead">
                <h2>Танилцуулга видео ба хөтөч</h2>
              </div>
              <div className="formGrid">
                <TextField
                  label="YouTube видеоны холбоос"
                  value={data.introVideo?.url}
                  onChange={(value) => updateNested("introVideo", "url", value)}
                />
                <TextField
                  label="Видеоны гарчиг"
                  value={data.introVideo?.title}
                  onChange={(value) => updateNested("introVideo", "title", value)}
                />
                <TextField
                  label="Video title (English)"
                  value={data.introVideo?.titleEn}
                  onChange={(value) =>
                    updateNested("introVideo", "titleEn", value)
                  }
                />
              </div>
              <h3>Музейн хөтөч (PDF)</h3>
              <p className="adminHint">
                Хэл тус бүрээр хөтөч нэмнэ. Том файлыг Google Drive-д байршуулаад
                холбоосыг нь оруулж болно.
              </p>
              {safeArray(data.guides).map((guide, index) => (
                <div className="listEditor" key={`guide-${index}`}>
                  <div className="formGrid">
                    <TextField
                      label="Хэл (жишээ: Монгол, English)"
                      value={guide.language}
                      onChange={(value) =>
                        updateItem("guides", index, "language", value)
                      }
                    />
                    <TextField
                      label="Файлын холбоос"
                      value={guide.url}
                      onChange={(value) => updateItem("guides", index, "url", value)}
                    />
                  </div>
                  <button
                    className="dangerButton"
                    onClick={() => deleteItem("guides", index)}
                  >
                    <Trash2 size={17} />
                    Устгах
                  </button>
                </div>
              ))}
              <UploadBox
                title="Хөтөч байршуулах (PDF)"
                accept=".pdf"
                document
                onUpload={async (file) => {
                  const [url] = await uploadMany([file], "raw");
                  if (url) {
                    addItem("guides", { id: createId(), language: "Монгол", url });
                  }
                }}
              />
            </div>

            <div className="adminBlock">
              <div className="adminBlockHead">
                <h2>English version</h2>
              </div>
              <p className="adminHint">
                Сайтын англи хувилбарт харагдах бичвэр. Хоосон орхивол монгол
                бичвэр нь харагдана. Танхим, үзмэр, мэдээ, боловсролын англи
                бичвэрийг тус тусын хэсэгт оруулна.
              </p>
              <EnglishFields
                item={data}
                fields={[
                  ["museumName", "Museum name"],
                  ["slogan", "Slogan"],
                  ["heroTitle", "Hero title"],
                  ["heroText", "Hero text", true],
                  ["about", "About text", true],
                ]}
                onChange={(field, value) => updateField(field, value)}
              />
              <EnglishFields
                item={data.visit}
                fields={[["time", "Opening hours text"]]}
                onChange={(field, value) => updateNested("visit", field, value)}
              />
              <EnglishFields
                item={data.contact}
                fields={[["address", "Address"]]}
                onChange={(field, value) => updateNested("contact", field, value)}
              />
            </div>
          </div>
        )}

        {tab === "news" && (
          <div className="adminBlock">
            <div className="adminBlockHead">
              <h2>Мэдээ</h2>
              <button
                className="primaryButton"
                onClick={() =>
                  addItem("news", {
                    title: "Шинэ мэдээ",
                    desc: "",
                    date: new Date().toISOString().slice(0, 10),
                  })
                }
              >
                <Plus size={18} />
                Мэдээ нэмэх
              </button>
            </div>
            {safeArray(data.news).map((item, index) => (
              <div className="listEditor" key={`news-${index}`}>
                <TextField
                  label="Гарчиг"
                  value={item.title}
                  onChange={(value) =>
                    updateItem("news", index, "title", value)
                  }
                />
                <TextField
                  label="Огноо"
                  type="date"
                  value={item.date}
                  onChange={(value) => updateItem("news", index, "date", value)}
                />
                <TextArea
                  label="Тайлбар"
                  value={item.desc}
                  onChange={(value) => updateItem("news", index, "desc", value)}
                />
                <EnglishFields
                  item={item}
                  fields={[
                    ["title", "Title (English)"],
                    ["desc", "Description (English)", true],
                  ]}
                  onChange={(field, value) =>
                    updateItem("news", index, field, value)
                  }
                />
                <button
                  className="dangerButton"
                  onClick={() => deleteItem("news", index)}
                >
                  <Trash2 size={17} />
                  Устгах
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === "tickets" && (
          <div className="adminStack">
            <div className="adminBlock">
              <div className="adminBlockHead">
                <div>
                  <span className="sectionKicker">Тасалбарын тохиргоо</span>
                  <h2>Тасалбар ба төлбөр</h2>
                </div>
                <button
                  className="primaryButton"
                  onClick={() => exportOrdersCsv(ticketOrders)}
                >
                  <Download size={18} />
                  CSV экспорт
                </button>
              </div>

              <div className="paymentModeGrid">
                <label
                  className={
                    data.paymentSettings.mode === "demo"
                      ? "modeCard active"
                      : "modeCard"
                  }
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={data.paymentSettings.mode !== "live"}
                    onChange={() => updatePaymentMode("demo")}
                  />
                  <span>Гараар баталгаажуулах</span>
                  <p>
                    Зочин захиалга илгээнэ. Төлбөрийг касс дээр эсвэл
                    шилжүүлгээр хүлээн авсны дараа админ «Төлсөн» болгоход
                    цахим тасалбар идэвхжинэ.
                  </p>
                </label>
                <label
                  className={
                    data.paymentSettings.mode === "live"
                      ? "modeCard active"
                      : "modeCard"
                  }
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    checked={data.paymentSettings.mode === "live"}
                    onChange={() => updatePaymentMode("live")}
                  />
                  <span>QPay Live</span>
                  <p>
                    Backend/serverless endpoint болон merchant env credentials
                    холбосны дараа идэвхжинэ. Нууц мэдээлэл frontend-д
                    хадгалахгүй.
                  </p>
                </label>
              </div>

              <div className="adminSubHead">
                <h3>Тасалбарын төрөл</h3>
                <button className="ghostButton" onClick={addTicketTypeSetting}>
                  <Plus size={17} />
                  Төрөл нэмэх
                </button>
              </div>
              <div className="ticketTypeEditor">
                {ticketTypes.map((ticketType, index) => (
                  <div className="ticketTypeRow" key={ticketType.id || index}>
                    <TextField
                      label="Нэр"
                      value={ticketType.name}
                      onChange={(value) =>
                        updateTicketTypeSetting(index, "name", value)
                      }
                    />
                    <TextField
                      label="Үнэ (MNT)"
                      type="number"
                      value={ticketType.price}
                      onChange={(value) =>
                        updateTicketTypeSetting(index, "price", value)
                      }
                    />
                    <TextField
                      label="Тайлбар"
                      value={ticketType.description}
                      onChange={(value) =>
                        updateTicketTypeSetting(index, "description", value)
                      }
                    />
                    <button
                      className="dangerMini"
                      onClick={() => deleteTicketTypeSetting(index)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="adminGrid">
              <div className="adminBlock">
                <div className="adminBlockHead">
                  <div>
                    <span className="sectionKicker">Шинэ захиалга</span>
                    <h2>Мэдэгдэл</h2>
                  </div>
                  <button
                    className="ghostButton"
                    onClick={requestBrowserNotifications}
                  >
                    <Bell size={17} />
                    {browserNotifyEnabled
                      ? "Browser notification идэвхтэй"
                      : "Browser notification асаах"}
                  </button>
                </div>
                <div className="notificationList">
                  {ticketNotifications.length ? (
                    ticketNotifications.slice(0, 8).map((notification) => (
                      <article
                        className={
                          notification.read
                            ? "notificationCard"
                            : "notificationCard unread"
                        }
                        key={notification.id}
                      >
                        <div>
                          <strong>{notification.title}</strong>
                          <span>
                            {notification.customerName} •{" "}
                            {notification.ticketType} • {notification.quantity}ш
                          </span>
                          <p>
                            {notification.contact} •{" "}
                            {Number(
                              notification.totalAmount || 0
                            ).toLocaleString()}{" "}
                            MNT •{" "}
                            {paymentStatusLabel(notification.paymentStatus)}
                          </p>
                          <time>{formatDate(notification.createdAt)}</time>
                        </div>
                        {!notification.read && (
                          <button
                            className="ghostButton"
                            onClick={() =>
                              markNotificationRead(notification.id)
                            }
                          >
                            Уншсан
                          </button>
                        )}
                      </article>
                    ))
                  ) : (
                    <EmptyState title="Одоогоор шинэ мэдэгдэл алга." />
                  )}
                </div>
              </div>

              <div className="adminBlock">
                <h2>Төлбөрийн төлөв</h2>
                <div className="statusGrid">
                  <Status
                    label="Хүлээгдэж буй"
                    value={
                      ticketOrders.filter(
                        (order) =>
                          paymentStatusKey(
                            order.paymentStatus || order.status
                          ) === "pending"
                      ).length
                    }
                  />
                  <Status
                    label="Төлөгдсөн"
                    value={
                      ticketOrders.filter(
                        (order) =>
                          paymentStatusKey(
                            order.paymentStatus || order.status
                          ) === "paid"
                      ).length
                    }
                  />
                  <Status
                    label="Цуцалсан"
                    value={
                      ticketOrders.filter(
                        (order) =>
                          paymentStatusKey(
                            order.paymentStatus || order.status
                          ) === "cancelled"
                      ).length
                    }
                  />
                  <Status
                    label="Нийт дүн"
                    value={`${ticketOrders
                      .reduce(
                        (sum, order) => sum + Number(order.totalAmount || 0),
                        0
                      )
                      .toLocaleString()} MNT`}
                  />
                </div>
                <p className="adminHint">
                  QPay Live горимд бодит invoice, payment check, webhook нь
                  backend/serverless function дээр хэрэгжинэ.
                </p>
              </div>
            </div>

            <div className="adminBlock">
              <div className="adminBlockHead">
                <div>
                  <span className="sectionKicker">Захиалгууд</span>
                  <h2>Тасалбарын захиалга</h2>
                </div>
                <div className="filterTabs">
                  {[
                    ["all", "Бүгд"],
                    ["pending", "Хүлээгдэж буй"],
                    ["paid", "Төлөгдсөн"],
                    ["cancelled", "Цуцалсан"],
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      className={ticketFilter === key ? "active" : ""}
                      onClick={() => setTicketFilter(key)}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="requestList">
                {filteredTicketOrders.length ? (
                  filteredTicketOrders.map((request) => (
                    <article className="requestCard orderCard" key={request.id}>
                      <div>
                        <strong>{request.name || "Нэргүй захиалагч"}</strong>
                        <span>
                          {request.ticketType} •{" "}
                          {request.quantity || request.guests}ш •{" "}
                          {Number(request.totalAmount || 0).toLocaleString()}{" "}
                          {request.currency || "MNT"}
                        </span>
                        <p>
                          {request.phone || "утасгүй"}{" "}
                          {request.email ? `• ${request.email}` : ""} •{" "}
                          {request.date || "огноо сонгоогүй"}
                        </p>
                        <em>
                          ID: {request.id} •{" "}
                          {request.source === "local"
                            ? "localStorage fallback"
                            : "Firebase/local sync"}{" "}
                          •{" "}
                          {paymentStatusLabel(
                            request.paymentStatus || request.status
                          )}
                        </em>
                        {request.note && <em>{request.note}</em>}
                      </div>
                      <div className="requestActions">
                        <span
                          className={`statusPill ${paymentStatusKey(
                            request.paymentStatus || request.status
                          )}`}
                        >
                          {paymentStatusLabel(
                            request.paymentStatus || request.status
                          )}
                        </span>
                        {paymentStatusKey(
                          request.paymentStatus || request.status
                        ) !== "paid" && (
                          <button
                            className="primaryButton"
                            onClick={() => markTicketPaid(request.id)}
                          >
                            <CheckCircle2 size={17} />
                            Төлөгдсөн
                          </button>
                        )}
                        {paymentStatusKey(
                          request.paymentStatus || request.status
                        ) !== "cancelled" && (
                          <button
                            className="ghostButton"
                            onClick={() => cancelTicketOrder(request.id)}
                          >
                            Цуцлах
                          </button>
                        )}
                        <button
                          className="dangerMini"
                          onClick={() =>
                            deleteItem(
                              "ticketRequests",
                              ticketOrders.findIndex(
                                (order) => order.id === request.id
                              )
                            )
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <EmptyState title="Энэ төлөвтэй захиалга одоогоор алга." />
                )}
              </div>
            </div>
          </div>
        )}

        {tab === "media" && (
          <div className="adminBlock">
            <h2>Media library</h2>
            <p className="adminHint">
              Танхим, үзмэр, боловсрол, ном хэвлэл, ил тод байдал, VR/AR хэсэгт
              ашиглаж буй бүх медиа холбоос.
            </p>
            <MediaLibrary data={data} />
          </div>
        )}

        {tab === "backup" && (
          <div className="adminBlock">
            <h2>Backup ба сэргээх</h2>
            <div className="backupActions">
              <button className="primaryButton" onClick={createBackup}>
                <Database size={18} />
                Browser backup
              </button>
              <button className="ghostButton" onClick={restoreBackup}>
                <FileUp size={18} />
                Backup сэргээх
              </button>
              <button className="ghostButton" onClick={downloadBackup}>
                <Download size={18} />
                JSON татах
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}


function MediaEditor({
  title,
  scope,
  indexes,
  item,
  uploadMedia,
  deleteMedia,
  addUrlMedia,
  sidePhotos = false,
}) {
  const upload = (field, type) => (files) =>
    uploadMedia(...indexes, field, files, type);
  const remove = (field) => (index) =>
    deleteMedia(scope, indexes, field, index);
  const addUrl = (field) => (url) => addUrlMedia(scope, indexes, field, url);

  return (
    <div className="mediaEditorBlock">
      <h3>{title}</h3>
      <div className="mediaAdminGrid three">
        <UploadBox
          title="Зураг"
          accept="image/*"
          multiple
          preview={item.images?.[0]}
          onUpload={upload("images", "image")}
        />
        <UploadBox
          title="Видео"
          accept="video/*"
          multiple
          video
          onUpload={upload("videos", "video")}
        />
        <UploadBox
          title="Аудио"
          accept="audio/*"
          multiple
          audio
          onUpload={upload("audios", "video")}
        />
        <UploadBox
          title="Баримт бичиг"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,image/*"
          multiple
          document
          onUpload={upload("documents", "raw")}
        />
        {sidePhotos && (
          <UploadBox
            title="4 талын зураг"
            accept="image/*"
            multiple
            preview={item.sidePhotos?.[0]}
            onUpload={upload("sidePhotos", "image")}
          />
        )}
      </div>
      <MediaList items={item.images} onDelete={remove("images")} />
      <UrlAdd label="Зураг URL" onAdd={addUrl("images")} />
      {sidePhotos && (
        <>
          <MediaList items={item.sidePhotos} onDelete={remove("sidePhotos")} />
          <UrlAdd label="4 талын зураг URL" onAdd={addUrl("sidePhotos")} />
        </>
      )}
      <MediaList items={item.videos} video onDelete={remove("videos")} />
      <UrlAdd label="Видео URL" onAdd={addUrl("videos")} />
      <MediaList items={item.audios} audio onDelete={remove("audios")} />
      <UrlAdd label="Аудио URL" onAdd={addUrl("audios")} />
      <MediaList
        items={item.documents}
        document
        onDelete={remove("documents")}
      />
      <UrlAdd label="Баримт бичиг URL" onAdd={addUrl("documents")} />
    </div>
  );
}


function AdminMetric({ label, value, icon: Icon }) {
  return (
    <div className="adminMetric">
      <Icon size={22} />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}


function Status({ label, value }) {
  return (
    <div className="statusItem">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}


function collectMediaItems(data) {
  const items = [];
  const push = (url, type, owner) => {
    if (!url) return;
    items.push({ url, type, owner });
  };

  push(data.logo, "image", "Logo");
  push(data.heroImage, "image", "Home hero");
  push(data.hallsHeroImage, "image", "Halls hero");
  push(data.educationHeroImage, "image", "Education hero");
  push(data.arVrHeroImage, "image", "VR/AR hero");
  push(data.seo?.ogImage, "image", "SEO preview");

  Object.values(data.aboutPages || {}).forEach((page) => {
    push(page.image, "image", page.title);
    push(page.video, "video", page.title);
    safeArray(page.images).forEach((url) => push(url, "image", page.title));
  });

  safeArray(data.timelineSlides).forEach((slide) =>
    push(slide.image, "image", slide.title)
  );
  safeArray(data.educationPrograms).forEach((program) => {
    safeArray(program.resources).forEach((url) =>
      push(url, "document", program.title)
    );
    safeArray(program.videos).forEach((url) =>
      push(url, "video", program.title)
    );
  });
  safeArray(data.arVrItems).forEach((item) => {
    push(item.thumbnail, "image", item.title);
    push(item.url, item.type || "VR/AR", item.title);
    push(item.fallbackVideo, "video", item.title);
  });
  safeArray(data.publications).forEach((item) => {
    push(item.coverImage, "image", item.title);
    safeArray(item.files).forEach((file) =>
      push(file.url || file, "document", item.title)
    );
  });
  safeArray(data.transparency).forEach((item) => {
    push(item.fileUrl, "document", item.title);
    safeArray(item.files).forEach((file) =>
      push(file.url || file, "document", item.title)
    );
  });
  safeArray(data.floors).forEach((floor) => {
    push(floor.image, "image", floor.title);
    safeArray(floor.videos).forEach((url) => push(url, "video", floor.title));
    safeArray(floor.halls).forEach((hall) => {
      [...safeArray(hall.images), ...safeArray(hall.sidePhotos)].forEach(
        (url) => push(url, "image", hall.title)
      );
      safeArray(hall.videos).forEach((url) => push(url, "video", hall.title));
      safeArray(hall.audios).forEach((url) => push(url, "audio", hall.title));
      safeArray(hall.documents).forEach((url) =>
        push(url, "document", hall.title)
      );
      safeArray(hall.exhibits).forEach((exhibit) => {
        [
          ...safeArray(exhibit.images),
          ...safeArray(exhibit.sidePhotos),
        ].forEach((url) => push(url, "image", exhibit.title));
        safeArray(exhibit.videos).forEach((url) =>
          push(url, "video", exhibit.title)
        );
        safeArray(exhibit.audios).forEach((url) =>
          push(url, "audio", exhibit.title)
        );
        safeArray(exhibit.documents).forEach((url) =>
          push(url, "document", exhibit.title)
        );
      });
    });
  });

  const seen = new Set();
  return items.filter((item) => {
    if (!item.url || seen.has(item.url)) return false;
    seen.add(item.url);
    return true;
  });
}


function MediaLibrary({ data }) {
  const items = collectMediaItems(data);
  if (!items.length)
    return <EmptyState title="Одоогоор медиа бүртгэгдээгүй байна." />;

  return (
    <div className="mediaLibraryGrid">
      {items.map((item, index) => (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          key={`${item.url}-${index}`}
        >
          {item.type === "image" ? (
            <img src={item.url} alt={item.owner} />
          ) : item.type === "video" ? (
            <Video size={26} />
          ) : item.type === "audio" ? (
            <Music size={26} />
          ) : (
            <FileText size={26} />
          )}
          <strong>{item.type}</strong>
          <span>{item.owner}</span>
        </a>
      ))}
    </div>
  );
}


// Англи хувилбарын талбарууд: field + "En" нэртэй утгыг засна.
function EnglishFields({ item, fields, onChange }) {
  return (
    <fieldset className="englishFields" lang="en">
      <legend>English</legend>
      {fields.map(([field, label, multiline]) =>
        multiline ? (
          <TextArea
            key={field}
            label={label}
            value={item?.[`${field}En`]}
            onChange={(value) => onChange(`${field}En`, value)}
          />
        ) : (
          <TextField
            key={field}
            label={label}
            value={item?.[`${field}En`]}
            onChange={(value) => onChange(`${field}En`, value)}
          />
        )
      )}
    </fieldset>
  );
}

function UploadBox({
  title,
  accept,
  onUpload,
  preview,
  video = false,
  audio = false,
  document = false,
  multiple = false,
}) {
  const id = useId();
  const Icon = document ? FileText : audio ? Music : video ? Video : ImageIcon;

  return (
    <label className="uploadBox" htmlFor={id}>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          const files = event.target.files;
          onUpload(multiple ? files : files?.[0]);
          event.target.value = "";
        }}
      />
      {preview ? (
        video ? (
          <video src={preview} muted playsInline />
        ) : (
          <img src={preview} alt={title} />
        )
      ) : (
        <span className="uploadIcon">
          <Icon size={24} />
        </span>
      )}
      <strong>{title}</strong>
      <small>
        <Upload size={14} />
        {multiple ? "Олон файл сонгох" : "Файл сонгох"}
      </small>
    </label>
  );
}


function UrlAdd({ label, onAdd }) {
  const [url, setUrl] = useState("");

  return (
    <div className="urlAdd">
      <input
        value={url}
        placeholder={label}
        onChange={(event) => setUrl(event.target.value)}
      />
      <button
        onClick={() => {
          onAdd(url);
          setUrl("");
        }}
      >
        <Plus size={16} />
        URL
      </button>
    </div>
  );
}


function MediaList({
  items,
  onDelete,
  video = false,
  audio = false,
  document = false,
}) {
  const list = safeArray(items);
  if (!list.length) return null;

  return (
    <div className="mediaList">
      {list.map((item, index) => (
        <div
          className={document || audio ? "mediaChip fileChip" : "mediaChip"}
          key={`${item}-${index}`}
        >
          {video ? (
            <video src={item} muted playsInline />
          ) : audio ? (
            <Music size={22} />
          ) : document ? (
            <FileText size={22} />
          ) : (
            <img src={item} alt={`media-${index + 1}`} />
          )}
          <button onClick={() => onDelete(index)} aria-label="Устгах">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default AdminPage;
