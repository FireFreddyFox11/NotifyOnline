const {Client, IntentsBitField} = require('discord.js');
require('dotenv').config();

const client = new Client({intents : [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent
]});

client.once('clientReady', () => {
    console.log(`Ready to use the bot: ${client.user.tag}`)
});


client.on('messageCreate', async (message) => {
    if (message.content === "!ping") {
        message.reply("!pong");
    }
    if (message.content.startsWith("!clear")) {
        const args = message.content.split(' ');
        const amount = parseInt(args[1]);

        if (isNaN(amount)) {message.reply("Please enter a suitable amounts");}

        await message.channel.bulkDelete(amount, true)
        .then(messages => console.log(`${messages.size} messages have deleted all the messages`))
        .catch(err => console.log(`${err} has been caught`, err));
    }
    if (message.content === "!exit") {
        process.exit();
    }
});

client.login(process.env.TOKEN);