import { REST, Routes, SlashCommandBuilder } from 'discord.js';

const commands = [
    {
        "name": "ping",
        "description": "triggerfish"
    },
    {
        "name": "logs",
        "description": "View the logs of the events created"
    },
    {
        "name": "delogs",
        "description": "Remove everything from the file"
    },
    {
        "name": "selogs",
        "description": "Fetches a log by ID",
        "options": [
            {
                "name": "id",
                "type": 3,
                "description": "The ID of the log",
                "required": true
            }
        ]
    },
    {
        "name": "remlogs",
        "description": "Remove a specific record",
        "options": [
            {
                "name": "id",
                "type": 3,
                "description": "The index that needs to be removed",
                "required": true
            }
        ]
    },
    {
        "name": "clear",
        "description": "Clears the chat messages",
        "options": [
            {
                "name": "id",
                "type": 3,
                "description": "The amount of messages to clear",
                "required": true
            }
        ]
    },
    {
        "name": "assign_strike",
        "description": "Assign strikes to players",
        "options": [
            {
                "name": "pname",
                "type": 3,
                "description": "Player to assign a strike to",
                "required": true,
            },
            {
                "name": "reason",
                "type": 3,
                "description": "Reason for giving the player a strike",
                "required": true
            }
        ]
    },
    new SlashCommandBuilder()
    .setName('scout')
    .setDescription('Report an event and location')

    .addStringOption(option =>
        option.setName('event_name')
            .setDescription('Enter the event taking place')
            .setRequired(true)
            .setAutocomplete(true)
    )

    .addStringOption(option =>
        option.setName('location_name')
            .setDescription('Select a location')
            .setRequired(true)
            .setAutocomplete(true)
    )

    .addStringOption(option =>
        option.setName('hours')
            .setDescription('Hours left')
            .setRequired(true)
    )

    .addStringOption(option =>
        option.setName('minutes')
            .setDescription('Minutes left')
            .setRequired(true)
    )
]

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
    try {
        console.log('Registering commands');
        await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands }
        )
        console.log('Commands have been registered');
    }
    catch (error) {
        console.log(`An error has occurred: ${error}`);
    }
})();



