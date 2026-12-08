import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

interface ArticleRow {
  id: string;
  title: string;
  lede: string;
  author: string;
  image_url: string | null;
  read_minutes: number;
  published_at: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function articleEmail(article: ArticleRow): string {
  const gorsel = article.image_url
    ? `<img src="${escapeHtml(article.image_url)}" alt="" style="width:100%;border-radius:8px 8px 0 0;display:block;" />`
    : "";
  const siteUrl = `${Deno.env.get("SITE_PUBLIC_URL") ?? "https://exwnzexfezvykpzfirex.supabase.co"}/#/haber/${article.id}`;
  return `
    <div style="font-family:Georgia,'Times New Roman',serif;background:#F4F6F9;padding:32px 16px;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
        <div style="background:#132238;padding:24px 32px;">
          <span style="font-size:22px;font-weight:bold;color:#FFFFFF;">Gıda<span style="color:#E67E22;">Ekonomisi</span></span>
          <div style="color:#94A3B8;font-size:12px;margin-top:4px;">Küresel Gıda Ekonomisi ve Tarım Piyasaları</div>
        </div>
        ${gorsel}
        <div style="padding:32px;">
          <p style="color:#94A3B8;font-size:11px;letter-spacing:0.1em;text-transform:uppercase;margin:0 0 12px;">Yeni Haber</p>
          <h1 style="font-size:20px;color:#132238;margin:0 0 12px;line-height:1.4;">${escapeHtml(article.title)}</h1>
          ${article.lede ? `<p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 20px;">${escapeHtml(article.lede)}</p>` : ""}
          <a href="${siteUrl}" style="display:inline-block;background:#D99B26;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:bold;padding:12px 24px;border-radius:6px;">Haberi Oku</a>
          <p style="color:#94A3B8;font-size:12px;margin:24px 0 0;">${escapeHtml(article.author)} · ${article.read_minutes} dk okuma</p>
        </div>
        <div style="border-top:1px solid #E2E8F0;padding:16px 32px;color:#94A3B8;font-size:12px;line-height:1.6;">
          Bu e-postayı GıdaEkonomisi bültenine abone olduğunuz için aldınız.
        </div>
      </div>
    </div>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    if (req.method !== "POST") {
      return json({ error: "Yalnızca POST istekleri kabul edilir." }, 405);
    }

    let payload: { article_id?: unknown };
    try {
      payload = await req.json();
    } catch {
      return json({ error: "Geçersiz istek gövdesi." }, 400);
    }

    const articleId = typeof payload.article_id === "string" ? payload.article_id : "";
    if (!/^[0-9a-f-]{36}$/i.test(articleId)) {
      return json({ error: "Geçersiz haber kimliği." }, 400);
    }

    const dbAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: settings, error: settingsError } = await dbAdmin
      .from("app_settings")
      .select("key, value")
      .in("key", ["newsletter_function_secret"]);

    if (settingsError) {
      console.error("Settings fetch failed:", settingsError);
      return json({ error: "Ayarlar alınamadı." }, 500);
    }

    const beklenenDbSecret = (settings ?? []).find((s) => s.key === "newsletter_function_secret")?.value ?? "";
    if (beklenenDbSecret) {
      const auth = req.headers.get("Authorization") ?? "";
      if (auth !== `Bearer ${beklenenDbSecret}`) {
        return json({ error: "Yetkisiz istek." }, 401);
      }
    }

    const { data: article, error: articleError } = await dbAdmin
      .from("articles")
      .select("id, title, lede, author, image_url, read_minutes, published, published_at")
      .eq("id", articleId)
      .maybeSingle();

    if (articleError) {
      console.error("Article fetch failed:", articleError);
      return json({ error: "Haber bilgisi alınamadı." }, 500);
    }
    if (!article || !article.published) {
      return json({ ok: true, message: "Haber bulunamadı ya da yayında değil, e-posta gönderilmedi." });
    }

    const { data: subscribers, error: subsError } = await dbAdmin
      .from("newsletter_subscribers")
      .select("email, name");

    if (subsError) {
      console.error("Subscriber fetch failed:", subsError);
      return json({ error: "Abone listesi alınamadı." }, 500);
    }

    const alıcılar = (subscribers ?? []).map((s) => s.email).filter(Boolean);
    if (alıcılar.length === 0) {
      return json({ ok: true, message: "Abone listesi boş, e-posta gönderilmedi." });
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      console.error("RESEND_API_KEY is not configured");
      return json({ ok: true, message: "E-posta gönderilemedi: gönderim anahtarı tanımlı değil." });
    }

    const from = Deno.env.get("NEWSLETTER_FROM_EMAIL") || "GıdaEkonomisi <onboarding@resend.dev>";
    const replyTo = Deno.env.get("NEWSLETTER_REPLY_TO_EMAIL") || "gidaekomisi@kladogram.com";

    let gönderilen = 0;
    const hatalar: string[] = [];
    for (const email of alıcılar) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from,
          reply_to: replyTo,
          to: [email],
          subject: `GıdaEkonomisi · ${article.title}`,
          html: articleEmail(article as ArticleRow),
        }),
      });
      if (resendRes.ok) {
        gönderilen += 1;
      } else {
        hatalar.push(`${email}: ${resendRes.status}`);
      }
    }

    if (hatalar.length > 0) {
      console.error("Resend send failures:", hatalar.join(", "));
    }

    return json({ ok: true, message: `${gönderilen} aboneye gönderildi, ${hatalar.length} hata.` });
  } catch (err) {
    console.error("Unhandled error:", err);
    return json({ error: "Beklenmeyen bir hata oluştu." }, 500);
  }
});
