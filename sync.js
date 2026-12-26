const { mainGuildId, departments } = require('./config');

// Empty or placeholder IDs are treated as not set up.
const isId = (id) => /^\d{17,20}$/.test(id ?? '');
const isReady = (dept) => isId(dept.guildId);

// Verification stays off until the department has its own Dock key in .env
const dockKey = (key) => process.env[`DOCKSYS_API_KEY_${key.toUpperCase()}`];

// Returns the linked Roblox ID, or null if the user isn't verified with Dock.
async function getRobloxId(key, discordId) {
  const query = new URLSearchParams({ discordId, guildId: departments[key].guildId });
  const res = await fetch(`https://api.docksys.xyz/api/v1/public/discord-to-roblox?${query}`, {
    headers: { Authorization: `Bearer ${dockKey(key)}` },
    signal: AbortSignal.timeout(10000),
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Dock API returned ${res.status}`);

  const body = await res.json();
  const id = body.robloxId ?? body.roblox_id ?? body.data?.robloxId ?? body.data?.roblox_id;
  if (!id) console.log('Dock response without a Roblox ID:', JSON.stringify(body));
  return id ?? null;
}

// Returns the member, or null if they aren't in that server.
const findMember = (guild, userId) => guild.members.fetch({ user: userId, force: true })
  .catch((err) => {
    if (err.code === 10007) return null; // Unknown Member
    throw err;
  });

// The DEPARTMENT servers are the source of truth. Copies ranks to the main server.
async function syncMember(client, userId) {
  const main = await client.guilds.fetch(mainGuildId);
  const mainMember = await findMember(main, userId);
  if (!mainMember) return false;

  const wanted = new Map(); // main role ID -> should they have it?
  const unknown = new Set(); // couldn't check, so leave these alone

  for (const [key, dept] of Object.entries(departments)) {
    if (!isReady(dept)) continue;
    const ranks = Object.values(dept.ranks).filter((r) => isId(r.main) && isId(r.dept));
    try {
      const guild = await client.guilds.fetch(dept.guildId);
      const member = await findMember(guild, userId);
      for (const rank of ranks) {
        const has = Boolean(member?.roles.cache.has(rank.dept));
        wanted.set(rank.main, wanted.get(rank.main) || has);
      }
    } catch (err) {
      console.error(`Couldn't check ${key}:`, err.message);
      ranks.forEach((r) => unknown.add(r.main));
    }
  }

  for (const [roleId, should] of wanted) {
    const has = mainMember.roles.cache.has(roleId);
    try {
      if (should && !has) await mainMember.roles.add(roleId);
      if (!should && has && !unknown.has(roleId)) await mainMember.roles.remove(roleId);
    } catch (err) {
      console.error(`Couldn't update main role ${roleId}:`, err.message);
    }
  }
  return true;
}

module.exports = { isId, isReady, dockKey, getRobloxId, findMember, syncMember };