const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const FILE = path.join(__dirname, "link.json");

const readLink = () => {
  try { return JSON.parse(fs.readFileSync(FILE, "utf8")).url || ""; }
  catch { return ""; }
};

// التطبيق يقرأ الرابط من هنا
app.get("/api/link", (req, res) => res.json({ url: readLink() }));

// الموقع يحفظ الرابط من هنا
app.post("/api/link", (req, res) => {
  const { url } = req.body || {};
  if (!/^https?:\/\/.+/i.test(url || "")) return res.status(400).json({ error: "الرابط لازم يبدأ بـ http:// أو https://" });
  fs.writeFileSync(FILE, JSON.stringify({ url }));
  res.json({ ok: true, url });
});

app.get("/", (req, res) => res.send(`<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>تحديد الرابط</title>
<style>
  body{font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#f4f6f8;margin:0;display:grid;place-items:center;min-height:100vh;color:#1b2430}
  main{background:#fff;padding:28px;border-radius:14px;width:min(92vw,440px);box-shadow:0 4px 24px rgba(0,0,0,.08)}
  h1{font-size:20px;margin:0 0 18px}
  label{display:block;font-size:14px;margin:12px 0 6px}
  input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #c9d1da;border-radius:8px;font-size:15px}
  button{margin-top:18px;width:100%;padding:12px;border:0;border-radius:8px;background:#0b6e4f;color:#fff;font-size:16px;cursor:pointer}
  #msg{margin-top:14px;font-size:14px;min-height:20px}
  .cur{font-size:13px;color:#566;word-break:break-all;direction:ltr;text-align:left}
</style></head><body><main>
  <h1>الرابط الذي يفتحه زر التطبيق</h1>
  <div class="cur" id="cur"></div>
  <label for="url">الرابط الجديد</label>
  <input id="url" type="url" placeholder="https://example.com" dir="ltr">
  <button id="save">حفظ الرابط</button>
  <div id="msg" role="status"></div>
</main>
<script>
  const $ = id => document.getElementById(id);
  fetch("/api/link").then(r=>r.json()).then(d=>{ $("cur").textContent = d.url ? "الرابط الحالي: " + d.url : "ما فيه رابط محفوظ"; });
  $("save").onclick = async () => {
    const r = await fetch("/api/link",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({url:$("url").value.trim()})});
    const d = await r.json();
    $("msg").textContent = r.ok ? "تم الحفظ ✔" : d.error;
    if (r.ok) $("cur").textContent = "الرابط الحالي: " + d.url;
  };
</script></body></html>`));

app.listen(process.env.PORT || 3000, () => console.log("Server running"));
