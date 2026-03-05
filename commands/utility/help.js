const { SlashCommandBuilder } = require('discord.js');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tutorial')
        .setDescription('Comprehensive guide to all OSINT bot commands'),

    async execute(interaction, client) {
        const cmdList = [
            {
                name: `${emojis.ip} IP Investigation`,
                value: '`/ip info` - Geolocation & ISP details\n`/ip reverse` - Reverse DNS lookup\n`/ip dns` - DNS record lookup\n`/ip asn` - Autonomous System Info',
                inline: false
            },
            {
                name: `${emojis.domain} Domain Analysis`,
                value: '`/domain info` - IP & basic details\n`/domain dns` - Full DNS records\n`/domain whois` - Registry registration data\n`/domain subdomains` - Enumeration',
                inline: false
            },
            {
                name: `${emojis.email} Email Intelligence`,
                value: '`/email analyze` - Domain & MX verification\n`/email breach` - Check for data leaks',
                inline: false
            },
            {
                name: `${emojis.username} Social Search`,
                value: '`/username search` - Find profiles across platforms\n`/username availability` - Check handle status',
                inline: false
            },
            {
                name: `${emojis.password} Security Tools`,
                value: '`/password check` - Strength analysis\n`/password generate` - Secure random strings',
                inline: false
            },
            {
                name: `${emojis.hash} Cryptography`,
                value: '`/hash generate` - Create cryptographic hashes\n`/hash identify` - Detect hash types',
                inline: false
            },
            {
                name: `${emojis.lock} Encoding / Decoding`,
                value: '`/encode url/base64` - Convert text to formats\n`/decode url/base64` - Revert encoded text',
                inline: false
            },
            {
                name: `${emojis.web} Web Analysis`,
                value: '`/web headers` - View HTTP response headers\n`/web metadata` - Extract SEO & meta tags\n`/web tech` - Detect technology stack',
                inline: false
            },
            {
                name: `${emojis.network} Network Utility`,
                value: '`/network ports` - Common port exploration\n`/network host` - Basic host discovery\n`/utility ping` - Check bot heartbeat',
                inline: false
            },
            {
                name: `${emojis.shield} Advanced OSINT`,
                value: '`/osint report` - Comprehensive investigative report\n`/osint risk` - Assessment & scoring',
                inline: false
            }
        ];

        const { embed, files } = formatter.createEmbed(
            `${emojis.search} OSINT Toolkit - Help Menu`,
            'Select a command to begin your digital investigation. All responses are private (ephemeral).',
            '#E0FFFF',
            cmdList,
            'search',
            client.user.displayAvatarURL()
        );

        await interaction.reply({ embeds: [embed], files, flags: [64] });

    }
};


