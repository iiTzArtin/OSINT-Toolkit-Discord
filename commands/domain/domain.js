const { SlashCommandBuilder } = require('discord.js');
const domainService = require('../../services/domainService');
const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('domain')
        .setDescription('OSINT lookup for domains')
        .addSubcommand(subcommand =>
            subcommand
                .setName('info')
                .setDescription('Get hosting IP and basic domain info')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The domain to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('dns')
                .setDescription('Return DNS records (A, MX, TXT, NS)')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The domain to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('whois')
                .setDescription('Fetch real WHOIS data')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The domain to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('subdomains')
                .setDescription('Query subdomain enumeration APIs')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The domain to lookup')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getString('target');

        if (!validator.isDomain(target)) {
            const { embed, files } = formatter.createErrorEmbed('Invalid domain format.', interaction.client.user.displayAvatarURL());
            return interaction.reply({
                embeds: [embed],
                files,
                flags: [64]
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            if (subcommand === 'info' || subcommand === 'dns') {
                const records = await domainService.getDnsRecords(target);

                let description = `DNS Records for **${target}**:\n\n`;
                if (records.A && records.A.length > 0) description += `**A Records:**\n${records.A.join('\n')}\n\n`;
                if (records.MX && records.MX.length > 0) description += `**MX Records:**\n${records.MX.map(mx => `${mx.exchange} (Priority: ${mx.priority})`).join('\n')}\n\n`;
                if (records.TXT && records.TXT.length > 0) description += `**TXT Records:**\n${records.TXT.join('\n')}\n\n`;
                if (records.NS && records.NS.length > 0) description += `**NS Records:**\n${records.NS.join('\n')}\n\n`;

                const { embed, files } = formatter.createEmbed(
                    `${emojis.domain} Domain DNS: ${target}`,
                    description,
                    '#E0FFFF',
                    [],
                    'domain',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'whois') {
                const data = await domainService.getWhois(target);

                if (!data) {
                    const { embed, files } = formatter.createErrorEmbed('Whois lookup failed.', interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                const fields = [
                    { name: 'Registrar', value: data.registrar || 'N/A', inline: true },
                    { name: 'Creation Date', value: data.creationDate || 'N/A', inline: true },
                    { name: 'Expiry Date', value: data.registrarRegistrationExpirationDate || data.expirationDate || 'N/A', inline: true },
                    { name: 'Name Servers', value: Array.isArray(data.nameServer) ? data.nameServer.join('\n') : (data.nameServer || 'N/A'), inline: false }
                ];

                const { embed, files } = formatter.createEmbed(
                    `${emojis.tag} Whois Information: ${target}`,
                    `Basic registry details for ${target}`,
                    '#E0FFFF',
                    fields,
                    'domain',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'subdomains') {
                const subdomains = await domainService.getSubdomains(target);

                if (subdomains.length === 0) {
                    const { embed, files } = formatter.createErrorEmbed('No subdomains found in public logs.', interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                const { embed, files } = formatter.createEmbed(
                    `${emojis.search} Subdomain Discovery: ${target}`,
                    `Found **${subdomains.length}** subdomains (sampled):\n\n${subdomains.map(s => `• ${s}`).join('\n')}`,
                    '#E0FFFF',
                    [],
                    'domain',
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


