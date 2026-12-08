// Close the Deal — team T20's Practice game. Each round is one property moving
// Listing → Offer → Inspection → Closing. The answer choices are lines on a
// closing statement (or a deal file) that drift gently; tapping a line (or
// pressing its number, then Enter) picks it. Right: the deal advances and a
// SOLD sign drops on the house. Wrong: the house cracks; three cracks and the
// buyer walks (the wrapper's lives).
import Phaser from "phaser";
import { defineGame, makeEffects, sound, type AnswerResult, type GameChoice, type GameQuestion } from "../core";

const STAGES = ["Listing Agreement Signed", "Offer Accepted", "Inspection Cleared", "Closing Day"];
const WHITE = 0xffffff;
const LINE = 0xe8edf5;
const MUTED = "#5A6A85";
const SOFT_GOLD = 0xfbf6e9;
const SOFT_RIGHT = 0xe8f7ee;
const SOFT_WRONG = 0xfdecee;
const SOFT_NAVY = 0xeef3fb;

/** "Listing Broker Share (50%) — $14,400" → a statement line and its amount. */
function splitLine(label: string): { text: string; amount: string | null } {
  const m = /^(.*\S)\s+[—–-]\s+(\$[\d,]+(?:\.\d+)?)$/.exec(label.trim());
  return m ? { text: m[1], amount: m[2] } : { text: label, amount: null };
}

type Row = {
  choice: GameChoice;
  box: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Rectangle;
  baseX: number;
};

type Panel = { kind: "right" | "wrong"; questionId: string; view: Phaser.GameObjects.Container };

export default defineGame({
  id: "close-the-deal",
  create(scene, ctx) {
    const { width: W, height: H, u } = ctx.layout;
    const color = ctx.theme.color;
    const css = ctx.theme.css;
    const font = ctx.theme.font;
    const fx = makeEffects(scene, ctx);
    const text = (x: number, y: number, s: string, size: number, fill: string, style: Phaser.Types.GameObjects.Text.TextStyle = {}) =>
      scene.add.text(x, y, s, { fontFamily: font, fontSize: `${size * u}px`, color: fill, ...style });

    const pad = 3 * u;
    const x0 = pad;
    const cw = W - 2 * pad;

    // ---- Deal stage card with the house -------------------------------------------------
    const cardY = pad;
    const cardH = Math.min(H * 0.24, 34 * u);
    scene.add.graphics().fillStyle(color.secondary, 1).fillRoundedRect(x0, cardY, cw, cardH, 2.5 * u);
    text(x0 + 4 * u, cardY + 3.5 * u, "DEAL STAGE", 2.6, css.primary, { fontStyle: "bold" }).setLetterSpacing(u * 0.3);
    const stageText = text(x0 + 4 * u, cardY + 8 * u, STAGES[0], 4.2, "#ffffff", { fontStyle: "bold", wordWrap: { width: cw * 0.6, useAdvancedWrap: true } });
    const dots = scene.add.graphics();
    const pathText = text(x0 + 4 * u, cardY + cardH - 6 * u, "Listing → Offer → Inspection → Closing", 2.5, "#C5CFE0");
    pathText.setWordWrapWidth(cw * 0.62, true);

    const hs = Math.min(cardH * 0.78, cw * 0.3);
    const houseX = x0 + cw - hs * 0.62;
    const houseBase = cardY + cardH - 3 * u;
    const house = scene.add.container(houseX, houseBase);
    const houseG = scene.add.graphics();
    const crackG = scene.add.graphics();
    house.add([houseG, crackG]);
    const sold = scene.add.container(houseX + hs * 0.42, houseBase - hs * 0.08).setVisible(false).setDepth(5);
    {
      const post = scene.add.rectangle(0, -hs * 0.1, u * 0.6, hs * 0.36, 0x7a5c2e).setOrigin(0.5, 0);
      const plate = scene.add.rectangle(0, -hs * 0.12, hs * 0.5, hs * 0.22, color.primary).setStrokeStyle(u * 0.4, color.secondary);
      const word = text(0, -hs * 0.12, "SOLD", 3, css.secondary, { fontStyle: "bold" }).setOrigin(0.5);
      sold.add([post, plate, word]);
    }

    function drawHouse(cracks: number, gone: boolean) {
      const s = hs;
      houseG.clear();
      houseG.fillStyle(gone ? 0xb0bec5 : color.primary, 1).fillTriangle(-s * 0.55, -s * 0.5, 0, -s * 0.95, s * 0.55, -s * 0.5);
      houseG.fillStyle(WHITE, 1).fillRect(-s * 0.42, -s * 0.5, s * 0.84, s * 0.5);
      houseG.lineStyle(u * 0.5, gone ? 0x8fa3c4 : color.secondary, 1).strokeRect(-s * 0.42, -s * 0.5, s * 0.84, s * 0.5);
      houseG.fillStyle(0x90caf9, 1).fillRect(-s * 0.3, -s * 0.4, s * 0.16, s * 0.14).fillRect(s * 0.14, -s * 0.4, s * 0.16, s * 0.14);
      houseG.fillStyle(0x8b5e34, 1).fillRect(-s * 0.08, -s * 0.24, s * 0.16, s * 0.24);
      crackG.clear().lineStyle(u * 0.55, color.wrong, 1);
      const zig: number[][] = [
        [0.3, -0.62, 0.22, -0.52, 0.3, -0.44, 0.2, -0.32],
        [-0.36, -0.48, -0.26, -0.36, -0.34, -0.26, -0.24, -0.12],
        [0.05, -0.85, -0.05, -0.72, 0.06, -0.62, -0.02, -0.5],
      ];
      for (let c = 0; c < Math.min(cracks, 3); c++) {
        const p = zig[c];
        crackG.beginPath().moveTo(p[0] * s, p[1] * s);
        for (let k = 2; k < p.length; k += 2) crackG.lineTo(p[k] * s, p[k + 1] * s);
        crackG.strokePath();
      }
    }

    let progress = 0; // right answers on this property: 0..4
    function drawStage() {
      stageText.setText(progress >= 4 ? "SOLD — Deal Closed!" : STAGES[progress]);
      dots.clear();
      for (let i = 0; i < 4; i++) {
        dots.fillStyle(i < Math.min(4, progress + 1) ? color.primary : 0x3e5a8a, 1).fillCircle(x0 + 5.2 * u + i * 4.4 * u, cardY + cardH - 10.5 * u, 1.3 * u);
      }
    }

    // ---- Hint line and statement card --------------------------------------------------
    const hintY = cardY + cardH + 2.6 * u;
    const hint = text(x0 + 1 * u, hintY, "", 3.2, css.primary, { fontStyle: "bold", wordWrap: { width: cw - 2 * u, useAdvancedWrap: true } });
    const stmtY = hintY + 10 * u;
    const headH = 8.5 * u;
    const stmtH = H - pad - stmtY;
    const stmt = scene.add.graphics();
    stmt.fillStyle(WHITE, 1).fillRoundedRect(x0, stmtY, cw, stmtH, 2.5 * u);
    stmt.fillStyle(color.secondary, 1).fillRoundedRect(x0, stmtY, cw, headH, { tl: 2.5 * u, tr: 2.5 * u, bl: 0, br: 0 });
    stmt.fillStyle(color.primary, 1).fillRect(x0 + 4 * u, stmtY + headH / 2 - 1.6 * u, 2.4 * u, 3.2 * u);
    const stmtTitle = text(x0 + 8.5 * u, stmtY + headH / 2, "Closing Statement", 3.6, "#ffffff", { fontStyle: "bold" }).setOrigin(0, 0.5);

    let rows: Row[] = [];
    let current: GameQuestion | null = null;
    let busy = false;
    let panel: Panel | null = null;
    let lastPick = -1;

    function styleRow(r: Row, state: "idle" | "selected" | "right" | "wrong") {
      const fill = { idle: WHITE, selected: SOFT_GOLD, right: SOFT_RIGHT, wrong: SOFT_WRONG }[state];
      const stroke = { idle: LINE, selected: color.primary, right: color.right, wrong: color.wrong }[state];
      r.bg.setFillStyle(fill, 1).setStrokeStyle(state === "idle" ? u * 0.25 : u * 0.6, stroke, 1);
    }

    function buildRows(q: GameQuestion) {
      rows.forEach((r) => r.box.destroy());
      const n = q.choices.length;
      const areaY = stmtY + headH + 1.2 * u;
      const rowH = (stmtH - headH - 2.4 * u) / n;
      const lines = q.choices.map((c) => splitLine(c.label));
      const math = lines.some((l) => l.amount) || /\$\s?\d/.test(q.prompt);
      stmtTitle.setText(math ? "Closing Statement" : "Deal File");
      hint.setText(math ? "Tap the correct line on the closing statement below." : "Tap the line in the deal file that answers the question.");
      rows = q.choices.map((choice, i) => {
        const cx = x0 + cw / 2;
        const cy = areaY + rowH * (i + 0.5);
        const w = cw - 3 * u;
        const h = rowH - 1.4 * u;
        const box = scene.add.container(cx, cy);
        const bg = scene.add.rectangle(0, 0, w, h, WHITE, 1).setStrokeStyle(u * 0.25, LINE, 1);
        const letter = text(-w / 2 + 3.2 * u, 0, choice.key, 3.4, MUTED, { fontStyle: "bold" }).setOrigin(0.5);
        const { text: label, amount } = lines[i];
        const amt = amount ? text(w / 2 - 6.5 * u, 0, amount, 3.8, css.secondary, { fontStyle: "bold" }).setOrigin(1, 0.5) : null;
        const chevron = text(w / 2 - 3 * u, 0, "›", 4.6, "#B0BEC5").setOrigin(0.5);
        const maxW = w - 9 * u - (amt ? amt.width + 3 * u : 0) - 5 * u;
        const t = text(-w / 2 + 6.8 * u, 0, label, 3.5, css.text, { wordWrap: { width: maxW, useAdvancedWrap: true } }).setOrigin(0, 0.5);
        for (let size = 3.5; t.height > h * 0.86 && size > 2.4; size -= 0.2) t.setFontSize(size * u);
        box.add([bg, letter, t, chevron, ...(amt ? [amt] : [])]);
        bg.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          if (panel?.kind === "wrong") closePanel();
          if (!panel) void pick(i);
        });
        const r: Row = { choice, box, bg, baseX: cx };
        return r;
      });
    }

    // ---- Feedback panel (right / wrong) ------------------------------------------------
    function button(view: Phaser.GameObjects.Container, x: number, y: number, w: number, h: number, label: string, kind: "navy" | "gold" | "outline", onClick: () => void) {
      const fill = kind === "navy" ? color.secondary : kind === "gold" ? color.primary : WHITE;
      const bg = scene.add.rectangle(x, y, w, h, fill, 1).setStrokeStyle(u * 0.5, kind === "outline" ? color.secondary : fill, 1);
      const t = text(x, y, label, 3.6, kind === "outline" ? css.secondary : "#ffffff", { fontStyle: "bold" }).setOrigin(0.5);
      bg.setInteractive({ useHandCursor: true }).on("pointerdown", onClick);
      view.add([bg, t]);
    }

    function showPanel(kind: "right" | "wrong", q: GameQuestion, picked: GameChoice, r: AnswerResult) {
      panel?.view.destroy();
      const top = hintY - 1 * u;
      const ph = H - pad - top;
      const view = scene.add.container(0, 0).setDepth(20);
      const g = scene.add.graphics();
      g.fillStyle(WHITE, 1).fillRoundedRect(x0, top, cw, ph, 2.5 * u);
      g.lineStyle(u * 0.25, LINE, 1).strokeRoundedRect(x0, top, cw, ph, 2.5 * u);
      g.fillStyle(kind === "right" ? color.right : color.wrong, 1).fillRoundedRect(x0, top, cw, 1.2 * u, { tl: 2.5 * u, tr: 2.5 * u, bl: 0, br: 0 });
      view.add(g);

      const cx = x0 + cw / 2;
      let y = top + 4 * u;
      const icon = scene.add.graphics();
      const ir = 5.5 * u;
      icon.fillStyle(kind === "right" ? color.right : SOFT_WRONG, 1).fillCircle(cx, y + ir, ir);
      icon.lineStyle(u * 1.1, kind === "right" ? WHITE : color.wrong, 1);
      if (kind === "right") icon.beginPath().moveTo(cx - 2.4 * u, y + ir).lineTo(cx - 0.6 * u, y + ir + 2 * u).lineTo(cx + 2.8 * u, y + ir - 2 * u).strokePath();
      else icon.lineBetween(cx - 2 * u, y + ir - 2 * u, cx + 2 * u, y + ir + 2 * u).lineBetween(cx + 2 * u, y + ir - 2 * u, cx - 2 * u, y + ir + 2 * u);
      view.add(icon);
      y += ir * 2 + 2.5 * u;

      const right = q.choices.find((c) => c.key === r.rightChoice);
      const headline = kind === "right" ? "Correct! Deal moves forward." : ctx.lives <= 0 ? "The buyer walked away." : "Not quite — deal at risk!";
      const head = text(cx, y, headline, 4.6, css.text, { fontStyle: "bold", align: "center", wordWrap: { width: cw - 8 * u, useAdvancedWrap: true } }).setOrigin(0.5, 0);
      view.add(head);
      y += head.height + 1.6 * u;

      const stage = progress >= 4 ? "SOLD — deal closed!" : `${STAGES[progress]} · step ${progress + 1} of 4`;
      const subLine =
        kind === "right"
          ? `You picked Row ${picked.key}. ${stage}`
          : `You tapped Row ${picked.key}. Correct answer: Row ${right?.key ?? r.rightChoice}${right ? ` — ${splitLine(right.label).text}` : ""}.`;
      const sub = text(cx, y, subLine, 3.2, MUTED, { align: "center", wordWrap: { width: cw - 8 * u, useAdvancedWrap: true } }).setOrigin(0.5, 0);
      view.add(sub);
      y += sub.height + 1.4 * u;

      if (kind === "wrong" && ctx.lives > 0) {
        const left = text(cx, y, `${ctx.lives} chance${ctx.lives === 1 ? "" : "s"} left`, 3, css.wrong, { fontStyle: "bold" }).setOrigin(0.5, 0);
        view.add(left);
        y += left.height + 1.4 * u;
      }

      const btnH = 9 * u;
      const buttons = kind === "right" ? 1 : ctx.lives > 0 ? 2 : 0;
      const bottom = H - pad - 3 * u - buttons * (btnH + 2 * u);
      const boxX = x0 + 3 * u;
      const boxW = cw - 6 * u;
      const ruleTitle = text(boxX + 3 * u, y + 2.4 * u, `Rule behind this · Question ${q.number}`, 3.3, css.text, { fontStyle: "bold" });
      const rule = text(boxX + 3 * u, y + 2.4 * u + ruleTitle.height + 1 * u, r.explanation ?? "Check the rule in your chapter notes.", 3.1, MUTED, {
        wordWrap: { width: boxW - 6 * u, useAdvancedWrap: true },
      });
      const room = bottom - (rule.y + 2.4 * u);
      for (let size = 3.1; rule.height > room && size > 2.2; size -= 0.15) rule.setFontSize(size * u);
      const boxH = Math.min(bottom - y, rule.y + rule.height + 2.4 * u - y);
      const box = scene.add.graphics();
      box.fillStyle(kind === "right" ? SOFT_NAVY : WHITE, 1).fillRoundedRect(boxX, y, boxW, boxH, 2 * u);
      box.lineStyle(u * 0.25, 0xd3dae6, 1).strokeRoundedRect(boxX, y, boxW, boxH, 2 * u);
      if (kind === "wrong") box.fillStyle(color.secondary, 1).fillRect(boxX, y, u * 0.9, boxH);
      view.add([box, ruleTitle, rule]);

      let by = H - pad - 3 * u - btnH / 2;
      if (kind === "right") {
        button(view, cx, by, cw - 6 * u, btnH, "Next Question →", "navy", () => closePanel());
      } else if (ctx.lives > 0) {
        button(view, cx, by, cw - 6 * u, btnH, "Skip to Next →", "outline", () => skip());
        by -= btnH + 2 * u;
        button(view, cx, by, cw - 6 * u, btnH, "Try Again →", "gold", () => closePanel());
      }

      view.setAlpha(0);
      scene.tweens.add({ targets: view, alpha: 1, duration: ctx.reducedMotion ? 0 : 220 });
      panel = { kind, questionId: q.id, view };
    }

    /** Close the panel. After a right answer that also moves to the next question. */
    function closePanel() {
      if (!panel) return;
      const was = panel;
      panel = null;
      was.view.destroy();
      if (was.kind === "right") {
        if (ctx.question()?.id === was.questionId) ctx.next();
        if (progress >= 4) {
          progress = 0;
          fx.popup(houseX, cardY + cardH / 2, "New listing!", css.primary);
        }
        sold.setVisible(false);
        drawStage();
      } else {
        rows.forEach((r) => styleRow(r, "idle"));
      }
    }

    function skip() {
      const was = panel;
      panel = null;
      was?.view.destroy();
      ctx.next();
    }

    function dropSold() {
      sold.setVisible(true).setAlpha(1);
      const endY = houseBase - hs * 0.08;
      sold.y = cardY - hs * 0.4;
      scene.tweens.add({ targets: sold, y: endY, duration: ctx.reducedMotion ? 0 : 650, ease: "Bounce.easeOut" });
    }

    async function pick(i: number) {
      const q = current;
      const row = rows[i];
      if (!q || !row || busy || panel) return;
      busy = true;
      lastPick = i;
      rows.forEach((r, j) => styleRow(r, j === i ? "selected" : "idle"));
      sound.action();
      scene.tweens.add({ targets: row.box, scaleX: 0.97, scaleY: 0.97, yoyo: true, duration: ctx.reducedMotion ? 0 : 90 });
      const r = await ctx.answer(q.id, row.choice.key);
      busy = false;
      if (!r.rightChoice || current?.id !== q.id) return; // the round ended
      if (r.correct) {
        styleRow(row, "right");
        fx.burst(row.box.x, row.box.y, color.right);
        fx.popup(row.box.x, row.box.y, r.firstTry ? `+${ctx.config.points.right}` : "Closed!");
        progress = Math.min(4, progress + 1);
        drawStage();
        dropSold();
        if (progress >= 4) fx.confetti();
        showPanel("right", q, row.choice, r);
        // Let the wrapper move on to the next question while the rule stays readable.
        scene.time.delayedCall(1000, () => {
          if (ctx.question()?.id === q.id) ctx.next();
        });
      } else {
        styleRow(row, "wrong");
        const rightRow = rows.find((x) => x.choice.key === r.rightChoice);
        if (rightRow) styleRow(rightRow, "right");
        fx.shake();
        const cracks = ctx.config.lives - ctx.lives;
        drawHouse(cracks, ctx.lives <= 0);
        fx.burst(houseX, houseBase - hs * 0.5, color.wrong, 14);
        scene.tweens.add({ targets: house, angle: { from: -3, to: 0 }, duration: ctx.reducedMotion ? 0 : 300, ease: "Back.easeOut" });
        if (ctx.lives <= 0) stageText.setText("Buyer walked away");
        showPanel("wrong", q, row.choice, r);
      }
    }

    drawHouse(0, false);
    drawStage();

    return {
      showQuestion(q) {
        current = q;
        busy = false;
        lastPick = -1;
        buildRows(q);
      },
      select(i) {
        if (panel) closePanel();
        rows.forEach((r, j) => styleRow(r, j === i ? "selected" : "idle"));
      },
      act() {
        if (panel) return closePanel();
        const i = ctx.selected >= 0 ? ctx.selected : lastPick;
        if (i >= 0) void pick(i);
      },
      update(time) {
        if (busy || ctx.reducedMotion) return;
        const drift = 1.1 * u;
        rows.forEach((r, i) => {
          r.box.x = r.baseX + Math.sin(time * 0.0016 * ctx.speed + i * 1.7) * drift;
        });
      },
    };
  },
});
