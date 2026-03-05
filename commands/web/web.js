const { SlashCommandBuilder } = require('discord.js');
const axios = require('axios');
const cheerio = require('cheerio');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('web')
        .setDescription('Website analysis tools')
        .addSubcommand(subcommand =>
            subcommand
                .setName('headers')
                .setDescription('Fetch HTTP headers')
                .addStringOption(option => option.setName('url').setDescription('The URL to fetch').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('metadata')
                .setDescription('Extract meta tags')
                .addStringOption(option => option.setName('url').setDescription('The URL to fetch').setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('tech')
                .setDescription('Detect technologies from headers and HTML')
                .addStringOption(option => option.setName('url').setDescription('The URL to fetch').setRequired(true))),

    async execute(interaction) {
        let url = interaction.options.getString('url');
        if (!url.startsWith('http')) url = 'https://' + url;

        const subcommand = interaction.options.getSubcommand();
        await interaction.deferReply({ ephemeral: true });

        try {
            const response = await axios.get(url, { timeout: 10000, headers: { 'User-Agent': 'OSINT-Toolkit-Bot' } });
            const headers = response.headers;
            const html = response.data;
            const $ = cheerio.load(html);

            if (subcommand === 'headers') {
                const headerText = Object.entries(headers).map(([k, v]) => `**${k}:** ${v}`).join('\n');
                const { embed, files } = formatter.createEmbed(
                    `${emojis.web} HTTP Headers: ${url}`,
                    headerText.length > 2000 ? headerText.substring(0, 1997) + '...' : headerText,
                    '#E0FFFF',
                    [],
                    'web'
                );
                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'metadata') {
                const title = $('title').text() || 'N/A';
                const description = $('meta[name="description"]').attr('content') || 'N/A';
                const keywords = $('meta[name="keywords"]').attr('content') || 'N/A';

                const fields = [
                    { name: 'Title', value: title, inline: false },
                    { name: 'Description', value: description, inline: false },
                    { name: 'Keywords', value: keywords, inline: false }
                ];

                const { embed, files } = formatter.createEmbed(`${emojis.tag} Metadata: ${url}`, `Extracted meta tags for ${url}`, '#E0FFFF', fields, 'tag');
                await interaction.editReply({ embeds: [embed], files });
            }
            else if (subcommand === 'tech') {
                const techs = [];
                const server = headers['server'];
                if (server) techs.push(`Server: ${server}`);

                const poweredBy = headers['x-powered-by'];
                if (poweredBy) techs.push(`Powered By: ${poweredBy}`);

                if (html.includes('wp-content')) techs.push('Framework: WordPress');
                if (html.includes('react')) techs.push('Library: React');
                if (html.includes('google-analytics')) techs.push('Analytics: Google Analytics');

                const { embed, files } = formatter.createEmbed(
                    `${emojis.building} Technology Stack: ${url}`,
                    techs.length > 0 ? techs.map(t => `• ${t}`).join('\n') : 'No common technologies detected.',
                    '#E0FFFF',
                    [],
                    'web'
                );
                await interaction.editReply({ embeds: [embed], files });
            }
        } catch (error) {
            console.error('Error during web analysis:', error);
            const { embed, files } = formatter.createErrorEmbed(`Failed to fetch URL: ${error.message}`);
            await interaction.editReply({ embeds: [embed], files });
        }
    }
};


