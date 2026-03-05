const { SlashCommandBuilder } = require('discord.js');
const ipService = require('../../services/ipService');
const validator = require('../../utils/validator');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ip')
        .setDescription('OSINT lookup for IP addresses')
        .addSubcommand(subcommand =>
            subcommand
                .setName('info')
                .setDescription('Fetch real IP information using geolocation API')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The IP address to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('reverse')
                .setDescription('Perform reverse DNS lookup')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The IP address to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('dns')
                .setDescription('Get DNS records for an IP')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The IP address to lookup')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('asn')
                .setDescription('Get ASN information for an IP')
                .addStringOption(option =>
                    option.setName('target')
                        .setDescription('The IP address to lookup')
                        .setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getString('target');

        if (!validator.isIP(target)) {
            const { embed, files } = formatter.createErrorEmbed('Invalid IP address format.', interaction.client.user.displayAvatarURL());
            return interaction.reply({
                embeds: [embed],
                files,
                flags: [64]
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            if (subcommand === 'info' || subcommand === 'asn') {
                const data = await ipService.getIpInfo(target);

                if (data.status === 'fail') {
                    const { embed, files } = formatter.createErrorEmbed(`Lookup failed: ${data.message}`, interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                const fields = [
                    { name: `${emojis.location} Country`, value: data.country || 'N/A', inline: true },
                    { name: `${emojis.city} City`, value: data.city || 'N/A', inline: true },
                    { name: `${emojis.map} Region`, value: data.regionName || 'N/A', inline: true },
                    { name: `${emojis.building} ISP`, value: data.isp || 'N/A', inline: true },
                    { name: `${emojis.tag} ASN`, value: data.as || 'N/A', inline: true },
                    { name: `${emojis.clock} Timezone`, value: data.timezone || 'N/A', inline: true }
                ];

                const { embed, files } = formatter.createEmbed(
                    `${emojis.search} IP Investigation: ${target}`,
                    `Geolocation and network details for ${target}`,
                    '#E0FFFF',
                    fields,
                    'ip',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'reverse' || subcommand === 'dns') {
                const hostnames = await ipService.reverseDns(target);

                if (!hostnames || hostnames.length === 0) {
                    const { embed, files } = formatter.createErrorEmbed('No reverse DNS records found.', interaction.client.user.displayAvatarURL());
                    return interaction.editReply({
                        embeds: [embed],
                        files
                    });
                }

                const { embed, files } = formatter.createEmbed(
                    `${emojis.refresh} Reverse DNS: ${target}`,
                    `Hostnames associated with ${target}:\n\n${hostnames.map(h => `• ${h}`).join('\n')}`,
                    '#E0FFFF',
                    [],
                    'ip',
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


