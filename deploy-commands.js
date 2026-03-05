const { REST } = require('@discordjs/rest');
const { Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');
const config = require('./config.json');
const chalk = require("chalk");

const commands = [];
const commandsPath = path.join(__dirname, 'commands');

const getCommands = (dir) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getCommands(filePath);
    } else if (file.endsWith('.js')) {
      const command = require(filePath);
      if (Array.isArray(command)) {
        command.forEach(cmd => {
          if ('data' in cmd && 'execute' in cmd) {
            commands.push(cmd.data.toJSON());
            console.log(chalk.green(`[Command Loaded] - ${cmd.data.name}`));
          }
        });
      } else if ('data' in command && 'execute' in command) {
        commands.push(command.data.toJSON());
        console.log(chalk.green(`[Command Loaded] - ${command.data.name}`));
      }
    }
  }
};

getCommands(commandsPath);

const rest = new REST({ version: '10' }).setToken(config.token);

(async () => {
  try {
    console.log('⌛ Refreshing application (/) commands...');

    await rest.put(
      Routes.applicationCommands(config.clientId),
      { body: commands }
    );

    console.log('✅ Successfully reloaded global application (/) commands.');
  } catch (error) {
    console.error('❌ Error deploying commands:', error);
  }
})();