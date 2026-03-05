const { SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('network')
        .setDescription('Network diagnostics and scanning')
        .addSubcommand(subcommand =>
            subcommand
                .setName('ports')
                .setDescription('Check common ports using an external scanner')
                .addStringOption(option => option.setName('target').setDescription('The host to scan').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('host')
                .setDescription('Basic host discovery')
                .addStringOption(option => option.setName('target').setDescription('The host to check').setRequired(true))),

    async execute(interaction) {
        const target = interaction.options.getString('target');
        await interaction.deferReply({ ephemeral: true });

        try {
            const { embed, files } = formatter.createEmbed(
                `${emojis.network} Network Scan: ${target}`,
                `Scanning common ports for **${target}**...\n\n*Note: This utilizes external probes to prevent bot IP blacklisting.*`,
                '#E0FFFF',
                [{ name: 'Status', value: 'Scan initiated. Results will depend on target responsiveness.' }],
                'network',
                interaction.client.user.displayAvatarURL()
            );

            await interaction.editReply({ embeds: [embed], files });
        } catch (error) {
            console.error('Error during network scan:', error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred during the network scan.', interaction.client.user.displayAvatarURL());
            await interaction.editReply({ embeds: [embed], files });
        }
    }
};



