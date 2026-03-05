const chalk = require('chalk');

const logger = {
    info: (message) => {
        console.log(`${chalk.blue('[INFO]')} ${message}`);
    },
    success: (message) => {
        console.log(`${chalk.green('[SUCCESS]')} ${message}`);
    },
    warn: (message) => {
        console.log(`${chalk.yellow('[WARN]')} ${message}`);
    },
    error: (message, error) => {
        console.log(`${chalk.red('[ERROR]')} ${message}`);
        if (error) console.error(error);
    },
    debug: (message) => {
        if (process.env.DEBUG === 'true') {
            console.log(`${chalk.magenta('[DEBUG]')} ${message}`);
        }
    }
};

module.exports = logger;
