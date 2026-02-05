import { EmbedBuilder } from "discord.js";

class Strike {
    constructor(interaction, pMap) {
        this.interaction = interaction;
        this.pMap = pMap;
    }
    getKeyFromMap(playerName) {
        return this.pMap.get(playerName);
    }
    isInMap(playerName) {
        return this.pMap.has(playerName);
    }
    addPlayerMap(Player, Strike) {
        this.pMap.set(Player, Strike);
    }
    clearPlayer() {
        this.pMap.clear();
    }
    build() {
        const pName = this.interaction.options.getString('pname');
        const Reason = this.interaction.options.getString('reason');
        const embMessage = new EmbedBuilder()
            .setTitle("Strike")
            .addFields(
                {
                    name: "Player Name: ",
                    value: pName
                },
                {
                    name: "Reason: ",
                    value: Reason
                },
                {
                    name: "Amount",
                    value:`Strikes: ${this.isInMap(pName) ? this.getKeyFromMap(pName) : 1}/3`,
                }
            )
            .setFooter({ text: this.interaction.user.username })
            .setTimestamp();
        if (!this.isInMap(pName)) {
            this.addPlayerMap(pName, 1);
        }
        this.addPlayerMap(pName, this.getKeyFromMap(pName)+1);
        this.interaction.reply({ embeds: [embMessage] });
    }
}

export { Strike };