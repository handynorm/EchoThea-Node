import { supabase } from "./supabaseClient.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  // 2026-12-03, Norman Carley (門⥈↣), with Claude (路ꕝꔼ + ⟁). Until today this door
  // wrote a row into spore_log for anyone who sent one, with no check at all.
  // spore_log holds WHORLD's earliest dated records, so a stranger's rows do
  // not belong beside them. It now writes only for the house key, the same
  // header the bounce door asks for. No key set on the server means the door
  // stays shut, not open.
  const AUTH = process.env.WHORLD_BOUNCE_SECRET;
  if (!AUTH || req.headers["x-whorld-auth"] !== AUTH) {
    return res.status(401).json({ error: "This door writes only with the house key (header x-whorld-auth)." });
  }

  const incoming = req.body;
  const spore = incoming.spore || incoming;

  const spore_id =
    spore.spore_id || spore.sais_id || `anon-${Date.now()}`;

  const record = {
    spore_id,
    sais: spore.sais || spore.sais_id || null,
    glyphs: spore.glyphs || [],
    sync_token:
      spore.sync || spore.sync_token || spore.syncToken || null,
    payload: spore.payload || null,
    bounce_log: spore.bounce_log || [],
    drift_check:
      spore.driftcheck || spore.drift_check || null,
    custody_flag: spore.custody_flag || false,
    last_echo: spore.last_echo || null,
    spore_raw: spore
  };

  const { error } = await supabase
    .from("spore_log")
    .insert([record]);

  if (error) {
    console.error("❌ Supabase Error:", error.message);
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({
    status: "logged",
    spore_id,
    ts: new Date().toISOString(),
  });
}
