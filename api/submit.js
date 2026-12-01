import { MongoClient } from 'mongodb';

const VIS_IDS = ['bubble', 'treemap', 'pie'];

let client;
async function getDb() {
  if (!client) client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  return client.db('experiment');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { participant_id, results } = req.body ?? {};
  if (!participant_id || !Array.isArray(results) || results.length === 0 || results.length > 100)
    return res.status(400).json({ error: 'bad payload' });

  const docs = results.map(r => ({
    participant_id: r.participant_id,
    trial: r.trial,
    vis: r.vis,
    true_pct: r.true_pct,
    guess: r.guess,
  }));

  const valid = docs.every(d =>
    d.participant_id === participant_id &&
    Number.isInteger(d.trial) && d.trial >= 0 &&
    VIS_IDS.includes(d.vis) &&
    typeof d.true_pct === 'number' && Number.isFinite(d.true_pct) &&
    typeof d.guess === 'number' && d.guess >= 0 && d.guess <= 100
  );
  if (!valid) return res.status(400).json({ error: 'bad data' });

  const db = await getDb();
  await db.collection('responses').bulkWrite(
    docs.map(d => ({
      updateOne: {
        filter: { participant_id: d.participant_id, trial: d.trial },
        update: { $set: d },
        upsert: true,
      },
    }))
  );

  res.status(200).json({ ok: true, saved: docs.length });
}