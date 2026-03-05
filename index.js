const { Client, GatewayIntentBits, Partials, Collection } = require("discord.js");
const fs = require("fs");
const path = require("path");
const config = require("./config.json");
const logger = require("./utils/logger");
const database = require("./database/database");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [
    Partials.User,
    Partials.Channel,
    Partials.GuildMember,
    Partials.Message,
  ],
});

client.commands = new Collection();

// Command handler
const loadCommands = (dir = "./commands") => {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      loadCommands(filePath);
    } else if (file.endsWith(".js")) {
      try {
        const command = require(`./${filePath.replace(/\\/g, '/')}`);

        if (Array.isArray(command)) {
          command.forEach(cmd => {
            if ('data' in cmd && 'execute' in cmd) {
              client.commands.set(cmd.data.name, cmd);
              logger.success(`Loaded command: ${cmd.data.name}`);
            }
          });
        } else if ('data' in command && 'execute' in command) {
          client.commands.set(command.data.name, command);
          logger.success(`Loaded command: ${command.data.name}`);
        }
      } catch (error) {
        logger.error(`Error loading command ${filePath}:`, error);
      }
    }
  }
};

// Event handler
const loadEvents = () => {
  const eventFiles = fs.readdirSync("./events").filter(file => file.endsWith(".js"));
  for (const file of eventFiles) {
    try {
      const event = require(`./events/${file}`);
      if (event.name) {
        if (event.once) {
          client.once(event.name, (...args) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args) => event.execute(...args, client));
        }
        logger.info(`Loaded event: ${event.name}`);
      }
    } catch (error) {
      logger.error(`Error loading event ${file}:`, error);
    }
  }
};

// Global Error Handlers
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // Optional: process.exit(1) if you want it to restart on all errors
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) {
    logger.warn(`Unknown command interaction: ${interaction.commandName}`);
    return;
  }

  // Database logging
  try {
    const firstOption = interaction.options.data[0];
    const targetValue = firstOption ? (firstOption.value || firstOption.options?.[0]?.value || 'N/A') : 'N/A';
    database.logSearch(interaction.user.id, interaction.guildId, interaction.commandName, targetValue);
  } catch (dbError) {
    logger.error('Database logging error:', dbError);
  }

  try {
    await command.execute(interaction, client, config);
  } catch (error) {
    logger.error(`Execution error for command "${interaction.commandName}":`, error);

    // Attempt to notify user of the error
    try {
      const errorMessage = "⚠️ An unexpected error occurred while processing your request.";

      if (interaction.replied || interaction.deferred) {
        await interaction.editReply({ content: errorMessage, embeds: [], files: [], components: [] }).catch(() => { });
      } else {
        await interaction.reply({ content: errorMessage, flags: [64] }).catch(() => { });
      }
    } catch (replyError) {
      // Silent catch for secondary reply errors (e.g. timeout)
    }
  }
});


logger.info("Initializing bot components...");
loadCommands();
loadEvents();

client.login(config.token).catch(error => {
  logger.error('Failed to log in:', error);
  process.exit(1);
});


