import { Client, IntentsBitField, MessageFlags } from 'discord.js';
import { ScoutGUI } from './ScoutGUI.js';
import { readFromFile, initializeFile, getALog, deleteFile, deleteRecord } from './Storage.js';

import express from 'express';
const app = express();
const port = process.env.PORT || 3000;

app.get('/',(req, res) => {
  res.send('Bot is running');
});

app.listen(port, () => {
  console.log(`Keeping bot alive on port: ${port}`)
});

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
    if (interaction.commandName === 'remlogs') {
        const index = interaction.options.getString('rId');

        if (!index) {
            return interaction.reply('Index not found');
        }

        if (parseInt(index) <= 0) {
            return interaction.reply('Invalid index provided');
        }
        try {
            const data = deleteRecord(index);
            await interaction.reply('Data has been deleted');
        }
        catch (err) {
            console.error(err);
            await interaction.reply('Error deleting that log.');
        }
    }

    if (interaction.commandName === 'selogs') {
        const logId = interaction.options.getString('id');

        if (!logId) {
            return interaction.reply('Please provide a log ID.');
        }
        if (parseInt(logId) <= 0) {
            return interaction.reply('Invalid index provided');
        }

        try {
            const logData = await getALog(parseInt(logId));
            await interaction.reply(`${logData}`);
        } catch (err) {
            console.error(err);
            await interaction.reply('Error fetching that log.');
        }
    }
    if (interaction.commandName === 'delogs') {
        if (deleteFile()) {
            interaction.reply(`File has been deleted`);
        }
    }
    if (interaction.commandName === 'clear') {
        const index = interaction.options.getString('id');
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        try {
            await interaction.channel.bulkDelete(parseInt(index), true);
            await interaction.reply(`${index} message(s) deleted`);
        }   
        catch (err) {
            await interaction.editReply(`An error has occurred: ${err}`);
        }
    }
});
client.login(process.env.TOKEN);