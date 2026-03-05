const dns = require('dns').promises;
const whois = require('whois-json');
const axios = require('axios');

const domainService = {
    getDnsRecords: async (domain) => {
        const types = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'];
        const results = {};

        for (const type of types) {
            try {
                results[type] = await dns.resolve(domain, type);
            } catch (error) {
                results[type] = [];
            }
        }
        return results;
    },

    getWhois: async (domain) => {
        try {
            const data = await whois(domain);
            return data;
        } catch (error) {
            return null;
        }
    },

    getSubdomains: async (domain) => {
        // Real subdomain enumeration typically requires a specialized API or brute force.
        // We'll use a public API like crt.sh for a professional approach.
        try {
            const response = await axios.get(`https://crt.sh/?q=%.${domain}&output=json`);
            const subdomains = [...new Set(response.data.map(item => item.name_value))];
            return subdomains.slice(0, 20); // Limit to top 20 for Discord display
        } catch (error) {
            return [];
        }
    }
};

module.exports = domainService;
