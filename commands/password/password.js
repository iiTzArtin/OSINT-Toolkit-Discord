const { SlashCommandBuilder } = require('discord.js');
const zxcvbn = require('zxcvbn');
const crypto = require('crypto');
const formatter = require('../../utils/formatter');
const emojis = require('../../utils/emojis');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('password')
        .setDescription('Password security tools')
        .addSubcommand(subcommand =>
            subcommand
                .setName('check')
                .setDescription('Check password strength using zxcvbn')
                .addStringOption(option =>
                    option.setName('password')
                        .setDescription('The password to check')
                        .setRequired(true)))
        .addSubcommand(subcommand =>
            subcommand
                .setName('generate')
                .setDescription('Generate a strong random password')
                .addIntegerOption(option =>
                    option.setName('length')
                        .setDescription('Length of the password (8-32)')
                        .setMinValue(8)
                        .setMaxValue(32))),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'check') {
            const password = interaction.options.getString('password');
            const result = zxcvbn(password);

            const scoreEmoji = ['🔴 Very Weak', '🟠 Weak', '🟡 Fair', '🟢 Good', '🔵 Strong'];

            const fields = [
                { name: 'Score', value: scoreEmoji[result.score], inline: true },
                { name: 'Crack Time (Offline)', value: result.crack_times_display.offline_fast_hashing_1e10_per_second, inline: true },
                { name: 'Suggestions', value: result.feedback.suggestions.length > 0 ? result.feedback.suggestions.join('\n') : 'None', inline: false }
            ];

            const { embed, files } = formatter.createEmbed(
                `${emojis.password} Password Strength Analysis`,
                `Analysis results for provided password.`,
                result.score < 2 ? '#FFB6C1' : (result.score < 4 ? '#FFFFE0' : '#90EE90'),
                fields,
                'password',
                interaction.client.user.displayAvatarURL()
            );

            await interaction.reply({ embeds: [embed], files, flags: [64] });
        }
        else if (subcommand === 'generate') {
            const length = interaction.options.getInteger('length') || 16;
            const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+~`|}{[]:;?><,./-=';
            let password = '';

            const bytes = crypto.randomBytes(length);
            for (let i = 0; i < length; i++) {
                password += charset[bytes[i] % charset.length];
            }

            const { embed, files } = formatter.createSuccessEmbed(
                'Password Generated',
                `Your secure password: \`${password}\``,
                interaction.client.user.displayAvatarURL()
            );

            await interaction.reply({ embeds: [embed], files, flags: [64] });
        }
    }
};




