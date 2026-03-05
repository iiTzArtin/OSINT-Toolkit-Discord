const { SlashCommandBuilder } = require('discord.js');
const usernameService = require('../../services/usernameService');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('username')
        .setDescription('Search for a username across platforms')
        .addSubcommand(subcommand =>
            subcommand
                .setName('search')
                .setDescription('Search for username across major platforms')
                .addStringOption(option => option.setName('target').setDescription('The username to search').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('availability')
                .setDescription('Check availability on major platforms')
                .addStringOption(option => option.setName('target').setDescription('The username to check').setRequired(true))),

    async execute(interaction) {
        const target = interaction.options.getString('target');
        await interaction.deferReply({ ephemeral: true });

        try {
            const results = await usernameService.search(target);

            if (results.length === 0) {
                const { embed, files } = formatter.createErrorEmbed('No active profiles found for this username.', interaction.client.user.displayAvatarURL());
                return interaction.editReply({
                    embeds: [embed],
                    files
                });
            }

            const { embed, files } = formatter.createEmbed(
                `${emojis.username} Username Search: ${target}`,
                `Found **${results.length}** active platforms:\n\n${results.map(r => `• [${r.platform}](${r.url})`).join('\n')}`,
                '#E0FFFF',
                [],
                'username',
                interaction.client.user.displayAvatarURL()
            );

            await interaction.editReply({ embeds: [embed], files });
        } catch (error) {
            console.error('Error during username search:', error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred during the search.', interaction.client.user.displayAvatarURL());
            await interaction.editReply({
                embeds: [embed],
                files
            });
        }
    }
};


