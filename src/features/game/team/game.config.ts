// Close the Deal — team T20's game settings, from the Practice game stickies
// and the prototype's "How to Play" card.
import { defineGameConfig } from "../core";

export default defineGameConfig({
  title: "Close the Deal",
  howToPlay: [
    "Each round is one property, from listing to closing.",
    "Tap the correct line on the statement (or press 1–4, then Enter).",
    "Right answer → deal advances (Listing → Offer → Inspection → Closing). Land a SOLD sign!",
    "Wrong answer → a crack appears on the house. Three cracks and the buyer walks.",
  ],
  rightMessages: ["Correct! Deal moves forward.", "Offer accepted!", "Clean inspection!", "On to closing!"],
  wrongMessages: ["Not quite — deal at risk!"],
  gameOverMessage: "Three cracks — the buyer walked away.",
  finishedMessage: "Deal closed! Submit your answers to see how close you are to 75.",
  lives: 3,
  points: { right: 10, comboBonus: 5 },
  difficulty: "easy",
  colors: {
    background: "#F4F6FA",
    primary: "#C9A84C",
    secondary: "#1B3A6B",
    right: "#27AE60",
    wrong: "#E94B5A",
    text: "#1B3A6B",
  },
  addedRules: [
    "After a wrong try you can try again or skip; only your first try is graded",
    "Four right answers close the deal, then a new listing starts",
    "Cracks stay with you for the whole round",
  ],
});
