const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const formatter = {
    /**
     * Create a standard OSINT embed with optional local icon support
     * @param {string} title - Embed title
     * @param {string} description - Embed description
     * @param {string} color - Hex color code
     * @param {Array} fields - Array of fields
     * @param {string} iconName - Name of the icon (e.g., 'ip', 'email')
     * @param {string} fallbackAvatar - Bot's avatar URL as fallback
     */
    createEmbed: (title, description, color = '#E0FFFF', fields = [], iconName = null, fallbackAvatar = null) => {
        const embed = new EmbedBuilder()
            .setTitle(title)
            .setDescription(description)
            .setColor(color)
            .setTimestamp()
            .setFooter({ text: 'OSINT Toolkit Bot' });

        if (fields.length > 0) {
            embed.addFields(fields);
        }

        const result = { embed, files: [] };

        // Handle custom icons from assets/img
        let thumbnailSet = false;
        if (iconName) {
            const fileName = `i_${iconName}.png`;
            const filePath = path.join(__dirname, '../assets/img', fileName);

            if (fs.existsSync(filePath)) {
                const attachment = new AttachmentBuilder(filePath, { name: fileName });
                embed.setThumbnail(`attachment://${fileName}`);
                result.files.push(attachment);
                thumbnailSet = true;
            }
        }

        // Fallback to bot avatar if no custom icon found/provided
        if (!thumbnailSet && fallbackAvatar) {
            embed.setThumbnail(fallbackAvatar);
        }

        return result;
    },

    /**
     * Create an error embed
     */
    createErrorEmbed: (message, fallbackAvatar = null) => {
        const embed = new EmbedBuilder()
            .setTitle('❌ Error')
            .setDescription(message)
            .setColor('#FFB6C1')
            .setTimestamp();

        const result = { embed, files: [] };

        // Try to add error icon if exists
        const filePath = path.join(__dirname, '../assets/img/i_error.png');
        if (fs.existsSync(filePath)) {
            const attachment = new AttachmentBuilder(filePath, { name: 'i_error.png' });
            embed.setThumbnail('attachment://i_error.png');
            result.files.push(attachment);
        } else if (fallbackAvatar) {
            embed.setThumbnail(fallbackAvatar);
        }

        return result;
    },

    /**
     * Create a success embed
     */
    createSuccessEmbed: (title, description, fallbackAvatar = null) => {
        const embed = new EmbedBuilder()
            .setTitle(`✅ ${title}`)
            .setDescription(description)
            .setColor('#90EE90')
            .setTimestamp();

        const result = { embed, files: [] };

        const filePath = path.join(__dirname, '../assets/img/i_success.png');
        if (fs.existsSync(filePath)) {
            const attachment = new AttachmentBuilder(filePath, { name: 'i_success.png' });
            embed.setThumbnail('attachment://i_success.png');
            result.files.push(attachment);
        } else if (fallbackAvatar) {
            embed.setThumbnail(fallbackAvatar);
        }

        return result;
    }
};


module.exports = formatter;


