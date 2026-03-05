const { SlashCommandBuilder } = require('discord.js');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = [
    {
        data: new SlashCommandBuilder()
            .setName('encode')
            .setDescription('Encode text to various formats')
            .addSubcommand(subcommand =>
                subcommand
                    .setName('base64')
                    .setDescription('Encode to Base64')
                    .addStringOption(option => option.setName('text').setDescription('Text to encode').setRequired(true)))
            .addSubcommand(subcommand =>
                subcommand
                    .setName('url')
                    .setDescription('Encode to URL format')
                    .addStringOption(option => option.setName('text').setDescription('Text to encode').setRequired(true))),
        async execute(interaction) {
            const subcommand = interaction.options.getSubcommand();
            const text = interaction.options.getString('text');
            let result = '';

            if (subcommand === 'base64') {
                result = Buffer.from(text).toString('base64');
            } else if (subcommand === 'url') {
                result = encodeURIComponent(text);
            }

            const { embed, files } = formatter.createEmbed(`${emojis.lock} Encoding Result`, `**Input:** \`${text}\`\n**Output:** \`${result}\``, '#E0FFFF', [], 'lock', interaction.client.user.displayAvatarURL());
            await interaction.reply({ embeds: [embed], files, flags: [64] });
        }
    },
    {
        data: new SlashCommandBuilder()
            .setName('decode')
            .setDescription('Decode text from various formats')
            .addSubcommand(subcommand =>
                subcommand
                    .setName('base64')
                    .setDescription('Decode from Base64')
                    .addStringOption(option => option.setName('text').setDescription('Text to decode').setRequired(true)))
            .addSubcommand(subcommand =>
                subcommand
                    .setName('url')
                    .setDescription('Decode from URL format')
                    .addStringOption(option => option.setName('text').setDescription('Text to decode').setRequired(true))),
        async execute(interaction) {
            const subcommand = interaction.options.getSubcommand();
            const text = interaction.options.getString('text');
            let result = '';

            try {
                if (subcommand === 'base64') {
                    result = Buffer.from(text, 'base64').toString('utf-8');
                } else if (subcommand === 'url') {
                    result = decodeURIComponent(text);
                }
                const { embed, files } = formatter.createEmbed(`${emojis.unlock} Decoding Result`, `**Input:** \`${text}\`\n**Output:** \`${result}\``, '#E0FFFF', [], 'unlock', interaction.client.user.displayAvatarURL());
                await interaction.reply({ embeds: [embed], files, flags: [64] });
            } catch (error) {
                const { embed, files } = formatter.createErrorEmbed('Invalid input for decoding.', interaction.client.user.displayAvatarURL());
                await interaction.reply({ embeds: [embed], files, flags: [64] });
            }
        }
    }
];



