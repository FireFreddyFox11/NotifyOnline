import { Client, IntentsBitField } from 'discord.js';
import { ScoutGUI } from './ScoutGUI.js';
import { readFromFile, initializeFile } from './Storage.js';

const client = new Client({intents : [
    IntentsBitField.Flags.Guilds,
    IntentsBitField.Flags.GuildMessages,
    IntentsBitField.Flags.MessageContent
]});
new ScoutGUI(client);
client.once('clientReady', () => {
    console.log(`Ready to use the bot: ${client.user.tag}`);
    initializeFile();
});

client.on('messageCreate', async (message) => {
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

client.on('interactionCreate', async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    if (interaction.commandName === 'ping') {
        interaction.reply('pong');
    }
    if (interaction.commandName === 'logs') {
        interaction.reply(`${await readFromFile()}`);
    }
});

client.login("MTQ2Mjc1MjU4MDk0OTI1MDA1MA.GsbAYH.7FcfVm-Jy17Ink7PrJ6raiKxfirk01Bh6LCO-Y");