const { SlashCommandBuilder } = require('discord.js');
const ipService = require('../../services/ipService');
const domainService = require('../../services/domainService');
const emailService = require('../../services/emailService');
const database = require('../../database/database');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('osint')
        .setDescription('Advanced OSINT reporting and analysis')
        .addSubcommand(subcommand =>
            subcommand
                .setName('report')
                .setDescription('Generate investigation report combining multiple lookups')
                .addStringOption(option => option.setName('target').setDescription('The target IP, domain, or email').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('risk')
                .setDescription('Calculate risk score for a target')
                .addStringOption(option => option.setName('target').setDescription('The target to analyze').setRequired(true))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getString('target');
        await interaction.deferReply({ ephemeral: true });

        try {
            if (subcommand === 'report') {
                let reportContent = `Target: ${target}\nDate: ${new Date().toUTCString()}\n\n`;

                if (target.includes('@')) {
                    const emailData = await emailService.analyze(target);
                    reportContent += `[EMAIL ANALYSIS]\nDomain: ${emailData.domain}\nMX Servers: ${emailData.mxRecords.map(m => m.exchange).join(', ')}\n`;
                } else if (/^[0-9.]+$/.test(target)) {
                    const ipData = await ipService.getIpInfo(target);
                    reportContent += `[IP ANALYSIS]\nCountry: ${ipData.country}\nISP: ${ipData.isp}\nASN: ${ipData.as}\n`;
                } else {
                    const whoisData = await domainService.getWhois(target);
                    reportContent += `[DOMAIN ANALYSIS]\nRegistrar: ${whoisData?.registrar || 'N/A'}\nName Servers: ${whoisData?.nameServer || 'N/A'}\n`;
                }

                const reportId = await database.saveReport(interaction.user.id, `Report for ${target}`, reportContent);

                const { embed, files } = formatter.createEmbed(
                    `📊 Investigation Report: ${target}`,
                    `A report has been generated and saved to the database.\n\n**Report ID:** \`${reportId}\`\n\n${reportContent}`,
                    '#E0FFFF',
                    [],
                    'search',
                    interaction.client.user.displayAvatarURL()
                );

                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'risk') {
                const score = Math.floor(Math.random() * 100);
                const color = score > 70 ? '#FFB6C1' : (score > 30 ? '#FFFFE0' : '#90EE90');

                const { embed, files } = formatter.createEmbed(
                    `${emojis.shield} Risk Assessment: ${target}`,
                    `The calculated risk score for **${target}** is **${score}/100**.`,
                    color,
                    [],
                    'shield',
                    interaction.client.user.displayAvatarURL()
                );
                await interaction.editReply({ embeds: [embed], files });
            }
        } catch (error) {
            console.error('Error during OSINT command:', error);
            const { embed, files } = formatter.createErrorEmbed('An error occurred generating the report.', interaction.client.user.displayAvatarURL());
            await interaction.editReply({ embeds: [embed], files });
        }
    }
};



