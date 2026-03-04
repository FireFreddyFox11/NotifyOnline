import { Client, IntentsBitField, MessageFlags } from 'discord.js';
import { ScoutSimpleGUI } from './ScoutSimpleGUI.js';
import { readFromFile, initializeFile, getALog, deleteFile, deleteRecord } from './Storage.js';
import express from 'express';
import { Strike } from './Strike.js';
import blackZones from "./location.js";
import Events from "./event.js";
const app = express();
const port = process.env.PORT || 3000;
const pMap = new Map();

app.get('/', (req, res) => {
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
    const cScout = new ScoutSimpleGUI(interaction);
    if (interaction.isAutocomplete()) {
        const focusedPart = interaction.options.getFocused(true);
        const userInput = focusedPart.value.toLowerCase();
        if (focusedPart.name == 'location_name') {
            const filteredZones = blackZones.filter(choice => choice.name.toLowerCase().includes(userInput)).slice(0, 25);
            await interaction.respond(filteredZones);
        }
        if (focusedPart.name == 'event_name') {
            const filteredEvents = Events.filter(choice => choice.name.toLowerCase().includes(userInput)).slice(0, 25);
            await interaction.respond(filteredEvents);
        }
    }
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
            await interaction.reply(`File has been deleted`);
        }
    }
    if (interaction.commandName === 'clear') {
        const index = interaction.options.getInteger('id');
        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        await interaction.channel.bulkDelete(index, true);
    }
    if (interaction.commandName === 'assign_strike') {
        const cStrike = new Strike(interaction, pMap);
        try {
            cStrike.build();
        }
        catch (error) {
            await interaction.reply("You don't have permission to use this command");
        }
    }
    if (interaction.commandName == 'scout') {
        try {
            await cScout.build();
        }
        catch (error) {
            await interaction.reply(`Error occurred due to: ${error}`);
        }
    }
});
client.login(process.env.TOKEN);