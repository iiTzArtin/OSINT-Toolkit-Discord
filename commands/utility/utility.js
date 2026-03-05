const { SlashCommandBuilder } = require('discord.js');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('utility')
        .setDescription('General bot utilities')
        .addSubcommand(subcommand =>
            subcommand
                .setName('ping')
                .setDescription('Check the bot latency')),

    async execute(interaction, client) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'ping') {
            await interaction.reply({
                content: `🏓 Pong! Latency is ${Date.now() - interaction.createdTimestamp}ms. API Latency is ${Math.round(client.ws.ping)}ms.`,
                flags: [64]
            });
        }
    }
};


