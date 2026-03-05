const axios = require('axios');
const dns = require('dns').promises;
const config = require('../config.json');

const ipService = {
    getIpInfo: async (ip) => {
        const apiKey = config.apiKeys.ipinfo;
        const url = apiKey && apiKey !== 'YOUR_IPINFO_API_KEY'
            ? `https://ipinfo.io/${ip}?token=${apiKey}`
            : `http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp,org,as,query`;

        const response = await axios.get(url);
        return response.data;
    },

    reverseDns: async (ip) => {
        try {
            const hostnames = await dns.reverse(ip);
            return hostnames;
        } catch (error) {
            return null;
        }
    },

    getDnsRecords: async (ip) => {
        // Typically DNS records are for domains, but we can do some reverse lookups or specific checks if needed.
        // For now, let's keep it simple.
        return await dns.reverse(ip);
    }
};

module.exports = ipService;
