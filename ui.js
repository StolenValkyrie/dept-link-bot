const {
  ContainerBuilder, TextDisplayBuilder, SeparatorBuilder, SeparatorSpacingSize,
  MediaGalleryBuilder, MediaGalleryItemBuilder, MessageFlags,
} = require('discord.js');
const { footerImage } = require('./config');

const separator = () => new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small);
const image = (url) => new MediaGalleryBuilder()
  .addItems(new MediaGalleryItemBuilder().setURL(url));

// Order: top banner, text, bottom banner, buttons, footer.
// Empty image URLs are skipped. No accent colour.
function card(text, { banner, bottomBanner, rows = [], footer = true, ephemeral = false } = {}) {
  const box = new ContainerBuilder();

  if (banner) box.addMediaGalleryComponents(image(banner)).addSeparatorComponents(separator());
  box.addTextDisplayComponents(new TextDisplayBuilder().setContent(text));
  if (bottomBanner) box.addSeparatorComponents(separator()).addMediaGalleryComponents(image(bottomBanner));
  if (rows.length) box.addSeparatorComponents(separator()).addActionRowComponents(...rows);
  if (footer && footerImage) box.addMediaGalleryComponents(image(footerImage));

  return {
    components: [box],
    flags: ephemeral ? [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral] : [MessageFlags.IsComponentsV2],
    allowedMentions: { parse: [] },
  };
}

module.exports = { card };