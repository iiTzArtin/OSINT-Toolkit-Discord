const validator = {
    isIP: (ip) => {
        const ipRegex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
        return ipRegex.test(ip);
    },
    isDomain: (domain) => {
        const domainRegex = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/;
        return domainRegex.test(domain);
    },
    isEmail: (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },
    isHash: (hash) => {
        const md5 = /^[a-f0-9]{32}$/i;
        const sha1 = /^[a-f0-9]{40}$/i;
        const sha256 = /^[a-f0-9]{64}$/i;
        return md5.test(hash) || sha1.test(hash) || sha256.test(hash);
    }
};

module.exports = validator;
