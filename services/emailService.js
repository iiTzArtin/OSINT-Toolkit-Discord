const dns = require('dns').promises;

const emailService = {
    analyze: async (email) => {
        const [username, domain] = email.split('@');
        let mxRecords = [];
        try {
            mxRecords = await dns.resolveMx(domain);
        } catch (error) {
            mxRecords = [];
        }

        return {
            username,
            domain,
            mxRecords: mxRecords.sort((a, b) => a.priority - b.priority),
            isValidDomain: mxRecords.length > 0
        };
    }
};

module.exports = emailService;
