const { SlashCommandBuilder } = require('discord.js');
const emailService = require('../../services/emailService');
const breachService = require('../../services/breachService');
const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('email')
        .setDescription('OSINT lookup for email addresses')
        .addSubcommand(subcommand =>
            subcommand
                .setName('analyze')
                .setDescription('Extract domain and check MX records')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The email to analyze')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('breach')
                .setDescription('Check breaches using XposedOrNot API (Free)')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The email to check')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getString('target');

        if (!validator.isEmail(target)) {
            const { embed, files } = formatter.createErrorEmbed('Invalid email format.', interaction.client.user.displayAvatarURL());
            return interaction.reply({
                embeds: [embed],
                files,
                flags: [64]
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            if (subcommand === 'analyze') {
                const data = await emailService.analyze(target);

                const fields = [
                    { name: 'User', value: data.username, inline: true },
                    { name: 'Domain', value: data.domain, inline: true },
                    { name: 'Valid MX', value: data.isValidDomain ? `${emojis.success} Yes` : `${emojis.error} No`, inline: true },
                    {
                        name: 'MX Servers', value: data.mxRecords.length > 0
                            ? data.mxRecords.map(m => `• ${m.exchange} (${m.priority})`).join('\n')
                            : 'None', inline: false
                    }
                ];

                const { embed, files } = formatter.createEmbed(
                    `${emojis.email} Email Analysis: ${target}`,
                    `Mail server and domain verification for ${target}`,
                    '#E0FFFF',
                    fields,
                    'email',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'breach') {
                const breaches = await breachService.checkEmail(target);

                if (breaches.error) {
                    const { embed, files } = formatter.createErrorEmbed(breaches.error, interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                if (breaches.length === 0) {
                    const { embed, files } = formatter.createSuccessEmbed('No Breaches Found', `The email **${target}** was not found in any documented breaches.`, interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                const { embed, files } = formatter.createEmbed(
                    `${emojis.unlock} Breach Check: ${target}`,
                    `Found in **${breaches.length}** breaches:\n\n${breaches.slice(0, 10).map(b => `**${b.BreachName}** (${b.BreachDate})`).join('\n')}${breaches.length > 10 ? '\n*...and more*' : ''}`,
                    '#FFB6C1', // Light Red
                    [{ name: 'Status', value: `${emojis.warning} Caution recommended.`, inline: false }],
                    'email',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
        } catch (error) {
            console.error(error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred during the lookup.', interaction.client.user.displayAvatarURL());
            await interaction.editReply({
                embeds: [embed],
                files
            });
        }

    }
};


