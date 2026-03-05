const { ActivityType, PresenceUpdateStatus } = require("discord.js");
const chalk = require("chalk");

module.exports = {
  name: "ready", // Using 'ready' but the bot will be fine in v14; keeping it 'ready' for compatibility but could use 'clientReady' if v15
  once: true,
  async execute(client) {
    console.log(chalk.red("=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+="));
    console.log(chalk.green("Developer:") + chalk.cyan(" @artinlp"));
    console.log(chalk.green("Name:") + chalk.cyan(` ${client.user.tag}`));
    console.log(chalk.green("Bot Status:") + chalk.cyan(" Online & Protecting"));
    console.log(chalk.red("=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+=+="));

    // Set a beautiful presence
    client.user.setPresence({
      activities: [{
        name: 'the Digital Shadows',
        type: ActivityType.Watching
      }],
      status: PresenceUpdateStatus.DoNotDisturb,
    });
  },
};
