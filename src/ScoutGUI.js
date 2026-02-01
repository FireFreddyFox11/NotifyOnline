import { writeToFile } from './Storage.js';
import {
    ModalBuilder,
    TextInputBuilder,
    ActionRowBuilder,
    TextInputStyle, // We only need TextInputStyle now
    Events,
    MessageFlags
} from 'discord.js';


class ScoutGUI {
    constructor(client) {
        this.client = client;
        this.registerInteractionHandlers();
    }

    buildModal() {
        const eventInput = new TextInputBuilder()
            .setCustomId('event_input')
            .setLabel('Enter the event taking place')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(100);

        const locationInput = new TextInputBuilder()
            .setCustomId('location_input')
            .setLabel('Enter the location')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(100);

        const hourInput = new TextInputBuilder()
            .setCustomId('hour_input')
            .setLabel('Hours left')
            .setStyle(TextInputStyle.Short)
            .setRequired(false)
            .setMaxLength(10);

        const minuteInput = new TextInputBuilder()
            .setCustomId('minute_input')
            .setLabel('Minutes left')
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(10);

        const eventRow = new ActionRowBuilder().setComponents(eventInput);
        const locationRow = new ActionRowBuilder().setComponents(locationInput);

        const hourRow = new ActionRowBuilder().setComponents(hourInput);
        const minuteRow = new ActionRowBuilder().setComponents(minuteInput);

        // Assemble the Modal
        const modal = new ModalBuilder()
            .setCustomId('scout')
            .setTitle('Scout Handler')
            .setComponents(eventRow, locationRow, hourRow, minuteRow);

        return modal;
    }

    registerInteractionHandlers() {
        this.client.on(Events.InteractionCreate, async interaction => {
            if (interaction.replied || interaction.deferred) return;
            if (interaction.isChatInputCommand() && interaction.commandName === 'scout') {
                try {
                    const modal = this.buildModal();
                    await interaction.showModal(modal);
                } catch (error) {
                    console.error("Error showing modal:", error);
                }
                return;
            }

            if (interaction.isModalSubmit() && interaction.customId === 'scout') {
                try {
                    await interaction.deferReply({ flags: [MessageFlags.Ephemeral] });

                    const event = interaction.fields.getTextInputValue('event_input');
                    const location = interaction.fields.getTextInputValue('location_input');
                    const hour = interaction.fields.getTextInputValue('hour_input');
                    const minute = interaction.fields.getTextInputValue('minute_input');
                    const userName = interaction.user.username;
                    if (hour === 0) {
                        hour = 0;
                    }
                    if (minute === 0) {
                        minute = 0;
                    }
                    const sContent = `**${event}-${location}-${this.getTime()}UTC-Pops at: ${this.getUnixTime((hour * 3600) + (minute * 60))}-Timed by: ${userName}**`;
                    await writeToFile(sContent);

                    await interaction.editReply({ content: sContent });

                } catch (error) {
                    console.error("Failed to process modal:", error);
                    if (interaction.deferred) {
                        await interaction.editReply({ content: "There was an error saving your data." });
                    }
                }
            }
        });
    }

    determineCorrect(timeValue) {
        let pat = /^[0-9]{0,6}$/;
        return pat.test(timeValue);
    }

    getUnixTime(value) {
    if (value === null || value === undefined) {
        return `<t:${Math.floor(Date.now() / 1000)}:R>`;
    }
    return `<t:${Math.floor(Date.now() / 1000) + value}:R>`;
}

    getAmountTimeLeft(tValue) {
        if (!this.determineCorrect(tValue)) {
            console.log('Regex does not match');
            return;
        };
        let cValue = parseInt(tValue, 10);
        const now = new Date();
        const currentTotalMinutes = (now.getHours() * 60) + now.getMinutes();

        let sum = cValue + currentTotalMinutes;
        const hoursLeft = Math.floor(sum / 60) % 24;
        const minsLeft = sum % 60;

        const fHours = hoursLeft.toString().padStart(2, '0');
        const fMins = minsLeft.toString().padStart(2, '0');

        return `${fHours}:${fMins}`;
    }

    getAmountTimeLeftUTC(hours, minutes) {
        if (!this.determineCorrect(hours) || !this.determineCorrect(minutes)) {
            console.log('Regex does not match');
            return;
        }
        const now = new Date();

        now.setUTCHours(now.getUTCHours() + parseInt(hours, 10));
        now.setUTCMinutes(now.getUTCMinutes() + parseInt(minutes, 10))

        const fHours = now.getUTCHours().toString().padStart(2, '0');
        const fMins = now.getUTCMinutes().toString().padStart(2, '0');

        return `${fHours}:${fMins}`;
    }

    getTime() {
        const currentTime = new Date();
        const hoursUTC = currentTime.getUTCHours();
        const minutesUTC = currentTime.getUTCMinutes();

        const formattedHours = hoursUTC.toString().padStart(2, '0');
        const formattedMinutes = minutesUTC.toString().padStart(2, '0');

        return `${formattedHours}:${formattedMinutes}`;
    }


}


export { ScoutGUI };
