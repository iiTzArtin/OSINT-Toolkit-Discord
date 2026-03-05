const axios = require('axios');

const breachService = {
    checkEmail: async (email) => {
        try {
            // XposedOrNot is a free alternative to HIBP
            const response = await axios.get(`https://api.xposedornot.com/v1/check-email/${encodeURIComponent(email)}`, {
                headers: {
                    'user-agent': 'OSINT-Toolkit-Bot'
                }
            });

            // XposedOrNot returns 200 with data if found, or 404 if not found
            // The data structure for breaches is in 'BreachesSummary'
            return response.data.BreachesSummary || [];
        } catch (error) {
            if (error.response && error.response.status === 404) return [];
            throw error;
        }
    },

    checkDomain: async (domain) => {
        // Domain breach check for XposedOrNot requires an API key.
        // For free users, we can point to their public search.
        return [];
    }
};

module.exports = breachService;
