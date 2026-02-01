import { Client, IntentsBitField } from 'discord.js';
import { ScoutGUI } from './ScoutGUI.js';
import { readFromFile, initializeFile, getALog, deleteFile } from './Storage.js';
import { statSync } from 'node:fs';

const client = new Client({
    intents: [
        IntentsBitField.Flags.Guilds,
        IntentsBitField.Flags.GuildMessages,
        IntentsBitField.Flags.MessageContent
    ]
});
new ScoutGUI(client);
client.once('clientReady', () => {
    console.log(`Ready to use the bot: ${client.user.tag}`);
    initializeFile();
});

client.on('messageCreate', async (message) => {
    if (message.content.startsWith("!clear")) {
        const args = message.content.split(' ');
        const amount = parseInt(args[1]);

        if (isNaN(amount)) { message.reply("Please enter a suitable amounts"); }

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
        const data = await readFromFile();
        if (!data && data.trim().length === 0) {
            interaction.reply(`The File is Empty`);
        }
        else {
            interaction.reply(`${data}`);
        }
    }
    if (interaction.commandName === 'selogs') {
        const args = interaction.commandName.split('\s');
        if (args.length > 2) {
            interaction.reply('Invalid number of arguments. Try again');
            return;
        }
        interaction.reply(`${await getALog(args[1])}`);
    }
    if (interaction.commandName === 'delogs') {
        if (deleteFile()) {
            interaction.reply(`File has been deleted`);
        }
    }
});
client.login(process.env.TOKEN);