const axios = require('axios');

const usernameService = {
    search: async (username) => {
        const platforms = [
            { name: 'GitHub', url: `https://github.com/${username}` },
            { name: 'Twitter', url: `https://twitter.com/${username}` },
            { name: 'Instagram', url: `https://www.instagram.com/${username}/` },
            { name: 'Reddit', url: `https://www.reddit.com/user/${username}` },
            { name: 'Steam', url: `https://steamcommunity.com/id/${username}` }
        ];

        const results = await Promise.all(platforms.map(async (platform) => {
            try {
                const response = await axios.get(platform.url, { timeout: 5000 });
                return { platform: platform.name, url: platform.url, exists: response.status === 200 };
            } catch (error) {
                return { platform: platform.name, url: platform.url, exists: false };
            }
        }));

        return results.filter(r => r.exists);
    }
};

module.exports = usernameService;
