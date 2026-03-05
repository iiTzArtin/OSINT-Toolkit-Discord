# 🛡️ OSINT Toolkit Discord Bot

A powerful, professional-grade Discord bot designed for cybersecurity enthusiasts, OSINT researchers, and digital investigators. This toolkit provides a suite of investigative commands with a premium, ephemeral-first user experience.

## ✨ Features

- **🌐 Network OSINT**: Comprehensive IP geolocation, ISP data, and reverse DNS lookups.
- **🔍 Domain Intelligence**: DNS records, WHOIS data, and subdomain discovery.
- **📧 Email & Breach Analysis**: Domain mail server verification and data breach checks (via XposedOrNot).
- **🔑 Security Utilities**: Password strength analysis, secure generation, and hash identification/generation.
- **🔗 Encoding Tools**: Base64 and URL encoding/decoding.
- **📜 Investigation Reports**: Generate and save consolidated research reports to a local database.
- **💎 Premium UI**: Beautiful light-themed embeds with custom icons and ephemeral responses for privacy.

---

## 🚀 Installation

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16.11.0 or higher)
- [Discord Developer Portal](https://discord.com/developers/applications) account

### 2. Setup
Clone the repository and install dependencies:
```bash
git clone https://github.com/yourusername/osint-bot.git
cd osint-bot
npm install
```

### 3. Configuration
Create a `config.json` in the root directory:
```json
{
  "token": "YOUR_BOT_TOKEN",
  "clientId": "YOUR_CLIENT_ID",
  "guildId": "YOUR_GUILD_ID"
}
```

### 4. Deploy Commands
Register the slash commands with Discord:
```bash
node deploy-commands.js
```

### 5. Start the Bot
```bash
node index.js
```

---

## 🎨 Customizing the Bot Icon & UI

You can personalize the bot's visual identity through the Discord Developer Portal and local assets.

### Setting the Main Bot Avatar
1. Go to the [Discord Developer Portal](https://discord.com/developers/applications).
2. Select your application.
3. Under **General Information**, click the **App Icon** to upload your bot's main profile picture.
4. This avatar will be used as a **fallback thumbnail** for all command responses if no specific icon is found.

### Adding Custom Command Icons
The bot uses a dynamic icon system located in `assets/img/`. You can override the default thumbnails by adding your own images:

1. Locate the `assets/img/` folder.
2. Add your custom `.png` files using the naming convention `i_[command_name].png`.
   - Example: For the IP command, name your file `i_ip.png`.
   - Example: For the Email command, name your file `i_email.png`.
3. The bot will automatically detect these files and use them as thumbnails in its embeds!

---

## 🛠️ Commands List

| Command | Description |
| :--- | :--- |
| `/ip info` | Detailed geolocation and ISP lookup |
| `/domain whois` | Fetch registry details for a domain |
| `/email breach` | Check if an email is in a known data breach |
| `/osint report` | Generate a combined investigation report |
| `/password generate` | Create an entropy-secure password |
| `/tutorial`| Comprehensive guide to all bot features |

---

## 📝 License
This project is licensed under the MIT License.

---
**Developer:** [@artinlp](https://github.com/artinlp)
