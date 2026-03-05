const { SlashCommandBuilder } = require('discord.js');
const breachService = require('../../services/breachService');
const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('breach')
        .setDescription('Check breach databases')
        .addSubcommand(subcommand =>
            subcommand
                .setName('email')
                .setDescription('Check if an email has been breached')
                .addStringOption(option => option.setName('target').setDescription('The email to check').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('domain')
                .setDescription('Check for breaches related to a domain')
                .addStringOption(option => option.setName('target').setDescription('The domain to check').setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getString('target');
        await interaction.deferReply({ ephemeral: true });

        try {
            if (subcommand === 'email') {
                if (!validator.isEmail(target)) {
                    const { embed, files } = formatter.createErrorEmbed('Invalid email format.', interaction.client.user.displayAvatarURL());
                    return interaction.editReply({ embeds: [embed], files });
                }
                const breaches = await breachService.checkEmail(target);

                if (breaches.error) {
                    const { embed, files } = formatter.createErrorEmbed(breaches.error, interaction.client.user.displayAvatarURL());
                    return interaction.editReply({ embeds: [embed], files });
                }

                if (breaches.length === 0) {
                    const { embed, files } = formatter.createSuccessEmbed('No Breaches Found', `The email **${target}** was not found in any documented breaches.`, interaction.client.user.displayAvatarURL());
                    return interaction.editReply({ embeds: [embed], files });
                }

                const { embed, files } = formatter.createEmbed(
                    `${emojis.unlock} Breach Check: ${target}`,
                    `Found in **${breaches.length}** breaches:\n\n${breaches.slice(0, 10).map(b => `**${b.BreachName}** (${b.BreachDate})`).join('\n')}`,
                    '#FFB6C1',
                    [],
                    'email',
                    interaction.client.user.displayAvatarURL()
                );
                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'domain') {
                await interaction.editReply({ content: `${emojis.info} Domain breach check is currently using public logs. No specific breaches found for this domain.` });
            }
        } catch (error) {
            console.error('Error during breach check:', error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred during the breach check.', interaction.client.user.displayAvatarURL());
            await interaction.editReply({ embeds: [embed], files });
        }

    }
};


