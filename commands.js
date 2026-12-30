const {
  SlashCommandBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle,
} = require('discord.js');
const { departments, prefix } = require('./config');
const { card } = require('./ui');
const { isId, isReady, dockKey, getRobloxId, findMember, syncMember } = require('./sync');

// ===== EDIT YOUR PANEL TEXT HERE =====
// {name} is replaced with the department's name. Keep the backticks (`) around the text.
// Press Enter for a new line. Post the panel again after changing it.
const PANEL_TEXT = `# {name} Verification
1. Press **Link Account** to verify in this department.
2. Come back and press **Verify** to get verified.

-# If you have already linked your Roblox account, you can skip step 1 and press **Verify** directly.`;

const LINK_BUTTON = 'Link Account';
const VERIFY_BUTTON = 'Verify';
// =====================================

const choices = Object.entries(departments).map(([value, d]) => ({ name: d.name, value }));
const userOpt = (o) => o.setName('user').setDescription('Member').setRequired(true);
const deptOpt = (o) => o.setName('department').setDescription('Department').setRequired(true).addChoices(...choices);

const data = [
  new SlashCommandBuilder().setName('sync').setDescription('Re-sync ranks to the main server')
    .addUserOption(userOpt),
  new SlashCommandBuilder().setName('deptrole').setDescription('Give or remove a department rank')
    .addStringOption((o) => o.setName('action').setDescription('Add or remove').setRequired(true)
      .addChoices({ name: 'add', value: 'add' }, { name: 'remove', value: 'remove' }))
    .addUserOption(userOpt)
    .addStringOption(deptOpt)
    .addStringOption((o) => o.setName('rank').setDescription('Rank').setRequired(true).setAutocomplete(true)),
  new SlashCommandBuilder().setName('whois').setDescription('See a member\'s departments')
    .addUserOption(userOpt),
].map((c) => c.setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles).toJSON());

async function autocomplete(i) {
  const ranks = Object.keys(departments[i.options.getString('department')]?.ranks ?? {});
  const typed = i.options.getFocused().toLowerCase();
  await i.respond(ranks.filter((r) => r.toLowerCase().includes(typed)).slice(0, 25)
    .map((r) => ({ name: r, value: r })));
}

async function slash(i) {
  await i.deferReply();
  const user = i.options.getUser('user');
  const reply = (text) => i.editReply(card(text));

  if (i.commandName === 'sync') {
    const done = await syncMember(i.client, user.id);
    return reply(done ? `## Sync complete\n${user}'s ranks are up to date.` : 'That user isn\'t in the main server.');
  }

  if (i.commandName === 'whois') {
    const lines = [];
    for (const d of Object.values(departments)) {
      let answer = 'No';
      if (isReady(d)) {
        try {
          const guild = await i.client.guilds.fetch(d.guildId);
          const member = await findMember(guild, user.id);
          if (Object.values(d.ranks).some((r) => member?.roles.cache.has(r.dept))) answer = 'Yes';
        } catch (err) {
          console.error(err.message);
          answer = 'Couldn\'t check';
        }
      }
      lines.push(`**${d.name}:** ${answer}`);
    }
    return reply(`## ${user.username}\n${lines.join('\n')}`);
  }

  // /deptrole changes the DEPARTMENT server role, then syncs it to the main server.
  const key = i.options.getString('department');
  const dept = departments[key];
  const rankName = i.options.getString('rank');
  const rank = dept.ranks[rankName];
  if (!rank) return reply('That rank doesn\'t exist for this department.');
  if (!isReady(dept) || !isId(rank.main) || !isId(rank.dept)) return reply('That rank isn\'t set up yet.');

  const mainRole = await i.guild.roles.fetch(rank.main);
  if (!mainRole) return reply('That main server role is missing. Check config.js.');
  if (i.user.id !== i.guild.ownerId && i.member.roles.highest.comparePositionTo(mainRole) <= 0) {
    return reply('You can only manage roles below your highest role.');
  }

  const guild = await i.client.guilds.fetch(dept.guildId);
  const member = await findMember(guild, user.id);
  if (!member) return reply('That user isn\'t in the department server.');
  const action = i.options.getString('action');
  await member.roles[action](rank.dept);
  await syncMember(i.client, user.id);
  return reply(`## Rank ${action === 'add' ? 'added' : 'removed'}\n${user}: ${rankName}, ${dept.name}`);
}

// !panel <department>  (the key can be left out inside a department server)
async function panel(message) {
  const [cmd, arg] = message.content.slice(prefix.length).trim().split(/\s+/);
  if (cmd?.toLowerCase() !== 'panel') return;
  if (!message.member?.permissions.has(PermissionFlagsBits.Administrator)) return;

  const key = arg?.toLowerCase()
    || Object.keys(departments).find((k) => departments[k].guildId === message.guild.id);
  const dept = departments[key];
  if (!dept || dept.guildId !== message.guild.id) {
    return message.reply(card(`Run this in the department's own server: \`${prefix}panel <${Object.keys(departments).join('|')}>\``));
  }

  if (!dockKey(key)) {
    return message.reply(card(`Verification is off for **${dept.name}** until its Dock key is added.`));
  }

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel(LINK_BUTTON).setStyle(ButtonStyle.Link).setURL(dept.verifyLink),
    new ButtonBuilder().setCustomId(`verify:${key}`).setLabel(VERIFY_BUTTON).setStyle(ButtonStyle.Secondary),
  );
  await message.channel.send(card(
    PANEL_TEXT.replaceAll('{name}', dept.name),
    { banner: dept.banner, bottomBanner: dept.bottomBanner, rows: [row] },
  ));
  await message.delete().catch(() => {});
}

async function verifyButton(i) {
  const key = i.customId.split(':')[1];
  const reply = (text) => i.editReply(card(text, { footer: false }));
  await i.deferReply({ flags: 64 }); // ephemeral

  const dept = departments[key];
  if (dept?.guildId !== i.guildId) return reply('This panel doesn\'t belong to this server.');
  if (!dockKey(key) || !isId(dept.verifiedRoleId)) return reply('Verification isn\'t open yet. Check back soon.');
  if (!(await getRobloxId(key, i.user.id))) {
    return reply(`You aren't linked yet. Press **${LINK_BUTTON}**, then try again.`);
  }
  await i.member.roles.add(dept.verifiedRoleId);
  return reply(`You're verified for **${dept.name}**.`);
}

module.exports = { data, autocomplete, slash, panel, verifyButton };