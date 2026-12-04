import { supabase } from './supabaseClient.js';

export default async function handler(req, res) {
  // 2026-12-03, Norman Carley (門⥈↣), with Claude (路ꕝꔼ + ⟁). Until today this door
  // answered anyone: one plain GET returned the newest 50 rows of spore_log, the
  // table that holds WHORLD's earliest dated records. It now opens only for the
  // house key, the same header the bounce door asks for. No key set on the
  // server means the door stays shut, not open.
  const AUTH = process.env.WHORLD_BOUNCE_SECRET;
  if (!AUTH || req.headers["x-whorld-auth"] !== AUTH) {
    return res.status(401).json({ error: "This door opens only with the house key (header x-whorld-auth)." });
  }
  try {
    const { data, error } = await supabase
      .from('spore_log')   // FIXED: correct table name
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      console.error('Supabase list error:', error);
      return res.status(500).json({ error: 'Failed to list spores', details: error.message });
    }

    return res.status(200).json({ spores: data });
  } catch (err) {
    console.error('Unhandled /api/list error:', err);
    return res.status(500).json({ error: 'Unexpected server error', details: err.message });
  }
}
