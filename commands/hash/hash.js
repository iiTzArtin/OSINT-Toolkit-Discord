const { SlashCommandBuilder } = require('discord.js');
const crypto = require('crypto');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hash')
        .setDescription('Hash generation and identification')
        .addSubcommand(subcommand =>
            subcommand
                .setName('generate')
                .setDescription('Generate hashes using Node crypto')
                .addStringOption(option =>
                    option.setName('text')
                        .setDescription('The text to hash')
                        .setRequired(true))
                .addStringOption(option =>
                    option.setName('algorithm')
                        .setDescription('The hash algorithm')
                        .setRequired(true)
                        .addChoices(
                            { name: 'MD5', value: 'md5' },
                            { name: 'SHA1', value: 'sha1' },
                            { name: 'SHA256', value: 'sha256' },
                            { name: 'SHA512', value: 'sha512' }
                        )))
        .addSubcommand(subcommand =>
            subcommand
                .setName('identify')
                .setDescription('Identify hash type based on format')
                .addStringOption(option =>
                    option.setName('hash')
                        .setDescription('The hash to identify')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        try {
            if (subcommand === 'generate') {
                const text = interaction.options.getString('text');
                const algo = interaction.options.getString('algorithm');

                const hash = crypto.createHash(algo).update(text).digest('hex');

                const { embed, files } = formatter.createEmbed(
                    `${emojis.hash} Hash Generation: ${algo.toUpperCase()}`,
                    `**Input:** \`${text}\`\n**Output:** \`${hash}\``,
                    '#E0FFFF',
                    [],
                    'hash',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.reply({ embeds: [embed], files, flags: [64] });
            }
            else if (subcommand === 'identify') {
                const hash = interaction.options.getString('hash').trim();
                const len = hash.length;
                let type = 'Unknown';

                if (/^[a-f0-9]+$/i.test(hash)) {
                    if (len === 32) type = 'MD5';
                    else if (len === 40) type = 'SHA1';
                    else if (len === 64) type = 'SHA256';
                    else if (len === 128) type = 'SHA512';
                }

                const { embed, files } = formatter.createEmbed(
                    `${emojis.search} Hash Identification`,
                    `**Hash:** \`${hash}\`\n**Possible Type:** \`${type}\``,
                    type === 'Unknown' ? '#FFB6C1' : '#90EE90',
                    [],
                    'search',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.reply({ embeds: [embed], files, flags: [64] });
            }
        } catch (error) {
            console.error('Error during hash command:', error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred during the hash process.', interaction.client.user.displayAvatarURL());
            await interaction.reply({
                embeds: [embed],
                files,
                flags: [64]
            });
        }
    }
};


