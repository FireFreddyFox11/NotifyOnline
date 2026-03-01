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
    {
        "name": "scout",
        "description": "Report an event and location",
        "options": [
            {
                "type": 3,
                "name": "event_name",
                "description": "Enter the event taking place",
                "required": true
            },
            {
                "type": 3,
                "name": "location_name",
                "description": "Select a location",
                "required": true,
                "choices": [
                    {
                        "name": "Deadvein Gully",
                        "value": "Deadvein Gully"
                    },
                    {
                        "name": "Forsaken Woods",
                        "value": "Forsaken Woods"
                    },
                    {
                        "name": "Iron Shallows",
                        "value": "Iron Shallows"
                    }
                ]
            },
            {
                "type": 3,
                "name": "hours",
                "description": "Hours left",
                "required": true
            },
            {
                "type": 3,
                "name": "minutes",
                "description": "Minutes left",
                "required": true
            }
        ]
    },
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



