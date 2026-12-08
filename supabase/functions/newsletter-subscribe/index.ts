import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function welcomeEmail(name: string | null) {
  const selamlama = name ? `Merhaba ${name},` : "Merhaba,";
  return `
    <div style="font-family:Georgia,'Times New Roman',serif;background:#F4F6F9;padding:32px 16px;">
      <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:8px;overflow:hidden;">
        <div style="background:#132238;padding:24px 32px;">
          <span style="font-size:22px;font-weight:bold;color:#FFFFFF;">Food<span style="color:#E67E22;">Econ</span></span>
          <div style="color:#94A3B8;font-size:12px;margin-top:4px;">Küresel Gıda Ekonomisi ve Tarım Piyasaları</div>
        </div>
        <div style="padding:32px;">
          <h1 style="font-size:20px;color:#132238;margin:0 0 16px;">Bülten aboneliğiniz aktif</h1>
          <p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 12px;">${selamlama}</p>
          <p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 12px;">
            GıdaEkonomisi bültenine abone olduğunuz için teşekkür ederiz. Bundan sonra her sabah küresel gıda
            ekonomisinin öne çıkan başlıkları, emtia fiyatları ve tarım piyasası verileri e-posta adresinize
            ulaşacak.
          </p>
          <p style="color:#334155;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Piyasa verilerini ve analizleri dilediğiniz an sitemizden takip edebilirsiniz.
          </p>
          <div style="border-top:1px solid #E2E8F0;padding-top:16px;color:#94A3B8;font-size:12px;line-height:1.6;">
            Bu e-postayı GıdaEkonomisi bültenine abone olduğunuz için aldınız.
          </div>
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

    let payload: { email?: unknown; name?: unknown };
    try {
      payload = await req.json();
    } catch {
      return json({ error: "Geçersiz istek gövdesi." }, 400);
    }

    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
    const name = typeof payload.name === "string" ? payload.name.trim() : "";

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return json({ error: "Geçerli bir e-posta adresi girin." }, 400);
    }
    if (name.length > 80) {
      return json({ error: "Ad soyad çok uzun." }, 400);
    }

    const dbAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error: dbError } = await dbAdmin
      .from("newsletter_subscribers")
      .insert({ email, name: name || null });

    if (dbError) {
      if (dbError.code === "23505") {
        return json({ ok: true, message: "Bu e-posta adresi zaten abone." });
      }
      console.error("Insert failed:", dbError);
      return json({ error: "Abonelik kaydedilemedi." }, 500);
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) {
      console.error("RESEND_API_KEY is not configured");
      return json({ ok: true, message: "Aboneliğiniz kaydedildi ancak hoş geldiniz e-postası gönderilemedi." });
    }

    const from = Deno.env.get("NEWSLETTER_FROM_EMAIL") || "GıdaEkonomisi <onboarding@resend.dev>";

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        reply_to: "gidaekomisi@kladogram.com",
        to: [email],
        subject: "GıdaEkonomisi bülten aboneliğiniz aktif",
        html: welcomeEmail(name || null),
      }),
    });

    if (!resendRes.ok) {
      console.error("Resend send failed:", resendRes.status, await resendRes.text());
      return json({ ok: true, message: "Aboneliğiniz kaydedildi ancak hoş geldiniz e-postası gönderilemedi." });
    }

    return json({ ok: true, message: "Aboneliğiniz alındı. Hoş geldiniz e-postası gönderildi." });
  } catch (err) {
    console.error("Unhandled error:", err);
    return json({ error: "Beklenmeyen bir hata oluştu." }, 500);
  }
});
