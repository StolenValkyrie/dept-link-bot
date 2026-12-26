require('dotenv').config();
const { Client, GatewayIntentBits, Events } = require('discord.js');
const { prefix, mainGuildId, departments } = require('./config');
const { card } = require('./ui');
const { isId, isReady, syncMember } = require('./sync');
const commands = require('./commands');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent,
  ],
});

const isDeptGuild = (id) => Object.values(departments).some((d) => d.guildId === id);
const sync = (userId) => syncMember(client, userId).catch((err) => console.error(err.message));

client.once(Events.ClientReady, async () => {
  if (!isId(mainGuildId)) {
    console.error('Set mainGuildId in config.js to your main server ID.');
    process.exit(1);
  }
  const main = await client.guilds.fetch(mainGuildId);
  await main.commands.set(commands.data); // slash commands in main server only

  // Cache department members so role changes can be detected
  for (const dept of Object.values(departments).filter(isReady)) {
    await client.guilds.fetch(dept.guildId)
      .then((guild) => guild.members.fetch())
      .catch((err) => console.error(`${dept.name}: ${err.message}`));
  }
  console.log(`Logged in as ${client.user.tag}`);
});

client.on(Events.InteractionCreate, async (i) => {
  try {
    if (i.isAutocomplete()) await commands.autocomplete(i);
    else if (i.isChatInputCommand()) await commands.slash(i);
    else if (i.isButton() && i.customId.startsWith('verify:')) await commands.verifyButton(i);
  } catch (err) {
    console.error(err);
    if (!i.isRepliable()) return;
    const msg = card('Something went wrong. Check the bot\'s permissions and role position.', { footer: false, ephemeral: true });
    await (i.deferred || i.replied ? i.followUp(msg) : i.reply(msg)).catch(() => {});
  }
});

client.on(Events.MessageCreate, async (message) => {
  if (message.author.bot || !message.guild || !message.content.startsWith(prefix)) return;
  await commands.panel(message).catch(console.error);
});

// Department role changes flow to the main server
client.on(Events.GuildMemberUpdate, async (before, after) => {
  if (!isDeptGuild(after.guild.id)) return;
  const same = !before.partial && before.roles.cache.size === after.roles.cache.size
    && before.roles.cache.every((r) => after.roles.cache.has(r.id));
  if (!same) await sync(after.id);
});

// Leaving a department server removes its ranks in the main server
client.on(Events.GuildMemberRemove, async (member) => {
  if (isDeptGuild(member.guild.id)) await sync(member.id);
});

// Joining the main server picks up existing department ranks
client.on(Events.GuildMemberAdd, async (member) => {
  if (member.guild.id === mainGuildId) await sync(member.id);
});

client.login(process.env.DISCORD_TOKEN);