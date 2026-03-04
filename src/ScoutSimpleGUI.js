import { writeToFile } from "./Storage.js";

class ScoutSimpleGUI {
    constructor(interaction, jsonFile) {
        this.interaction = interaction;
        this.jsonFile = jsonFile;
    }
    async build() {
        if (!this.interaction.deferred && !this.interaction.replied) {
            await this.interaction.deferReply();
        }
        const eName = this.interaction.options.getString('event_name');
        const lName = this.interaction.options.getString('location_name');
        const hours = Number(this.interaction.options.getString('hours'));
        const minutes = Number(this.interaction.options.getString('minutes'));
        const userName = this.interaction.user.username;

        const sContent = `**${eName}-${lName}-${this.getTime()}UTC-${this.getUnixTime((hours * 3600) + (minutes * 60))}-Timed by: ${userName}**`;
        writeToFile(sContent);

        await this.interaction.editReply({ content: sContent });
    }

    getUnixTime(value) {
        if (value === null || value === undefined) {
            return `<t:${Math.floor(Date.now() / 1000)}:R>`;
        }
        return `<t:${Math.floor(Date.now() / 1000) + value}:R>`;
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

export { ScoutSimpleGUI }