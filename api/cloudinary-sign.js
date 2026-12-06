// Cloudinary-д файл байршуулах гарын үсгийг зөвхөн админд олгоно.
// Vercel → Settings → Environment Variables:
//   CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET (заавал)
//   CLOUDINARY_CLOUD_NAME (сонголтоор, анхдагч: dsg5ey8do)
import crypto from "node:crypto";

const FIREBASE_API_KEY =
  process.env.FIREBASE_API_KEY || "AIzaSyC8BuafpyUUA2qI255Cvo3YLFG1C7c1fDM";
const FIREBASE_DATABASE_URL =
  process.env.FIREBASE_DATABASE_URL ||
  "https://khentii-museum-app-default-rtdb.asia-southeast1.firebasedatabase.app";
const UPLOAD_FOLDER = "khentii-museum";

function send(res, status, body) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.statusCode = status;
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });

  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || "dsg5ey8do";
  if (!apiKey || !apiSecret) return send(res, 501, { error: "not_configured" });

  const header = req.headers.authorization || "";
  const idToken = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!idToken || idToken.length > 4096) return send(res, 401, { error: "unauthenticated" });

  try {
    // 1. Firebase ID token хүчинтэй эсэхийг шалгана.
    const lookup = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${FIREBASE_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!lookup.ok) return send(res, 401, { error: "invalid_token" });
    const { users } = await lookup.json();
    const uid = users?.[0]?.localId;
    if (!uid) return send(res, 401, { error: "invalid_token" });

    // 2. admins/{uid} === true эсэхийг database-аас (хэрэглэгчийн өөрийн эрхээр) шалгана.
    const adminResponse = await fetch(
      `${FIREBASE_DATABASE_URL}/admins/${encodeURIComponent(uid)}.json?auth=${encodeURIComponent(idToken)}`
    );
    const isAdmin = adminResponse.ok && (await adminResponse.json()) === true;
    if (!isAdmin) return send(res, 403, { error: "forbidden" });

    // 3. Богино хугацаанд хүчинтэй гарын үсэг үүсгэнэ.
    const timestamp = Math.floor(Date.now() / 1000);
    const toSign = `folder=${UPLOAD_FOLDER}&timestamp=${timestamp}`;
    const signature = crypto
      .createHash("sha1")
      .update(toSign + apiSecret)
      .digest("hex");

    return send(res, 200, {
      signature,
      timestamp,
      folder: UPLOAD_FOLDER,
      apiKey,
      cloudName,
    });
  } catch (error) {
    console.error("cloudinary-sign failed", error);
    return send(res, 500, { error: "server_error" });
  }
}
