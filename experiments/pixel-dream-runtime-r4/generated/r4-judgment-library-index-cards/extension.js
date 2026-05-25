export const dreamCanvasExtension = {
  id: "r4-judgment-library-index-cards-extension",
  visualDrawers: {
    libraryWall: ({ ctx, rect, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#d8dde2", 1);
      const bands = 6;
      for (let i = 0; i < bands; i += 1) {
        const y = rect.y + rect.height * (i / bands);
        helpers.line(ctx, rect.x, y, rect.x + rect.width, y, "#c8ced6", 1, 0.35);
      }
      const pulse = 0.03 + 0.02 * Math.sin(time * 0.5);
      helpers.fillRect(ctx, { x: rect.x, y: rect.y + rect.height * 0.08, width: rect.width, height: rect.height * 0.82 }, "#eef1f4", pulse);
      return true;
    },
    lowShelf: ({ ctx, rect, helpers }) => {
      helpers.fillRect(ctx, rect, "#8a664d", 1);
      helpers.strokeRect(ctx, rect, "#5c4332", 2);
      const topH = rect.height * 0.14;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y, width: rect.width, height: topH }, "#9c7658", 1);
      const books = 10;
      for (let i = 0; i < books; i += 1) {
        const bx = rect.x + 8 + i * ((rect.width - 16) / books);
        const bw = (rect.width - 28) / books;
        const bh = rect.height * (0.46 + (i % 3) * 0.06);
        const by = rect.y + rect.height - bh - 10;
        const colors = ["#b47e6b", "#6d7e8c", "#8c9a73", "#d0b180"];
        helpers.fillRect(ctx, { x: bx, y: by, width: bw, height: bh }, colors[i % colors.length], 1);
        helpers.line(ctx, bx + bw * 0.55, by + 3, bx + bw * 0.55, by + bh - 3, "#f3eadf", 1, 0.4);
      }
      return true;
    },
    shelfRow: ({ ctx, rect, visual, helpers, flags, time }) => {
      helpers.fillRect(ctx, rect, "#6f7f72", 0.22);
      const press = visual.openAmount || 0;
      const active = flags.first_card_pulled ? 1 : 0;
      const wave = active ? Math.sin(time * 12) * 0.5 + 0.5 : 0;
      const count = 18;
      const gap = 4;
      const bw = (rect.width - gap * (count - 1)) / count;
      for (let i = 0; i < count; i += 1) {
        const bx = rect.x + i * (bw + gap);
        const baseInset = press * (6 + (i % 4)) * (0.72 + wave * 0.28);
        const h = rect.height * (0.72 + ((i + 1) % 3) * 0.08);
        const by = rect.y + rect.height - h;
        const colorSet = ["#8e6f5c", "#7888a1", "#a89a6f", "#6e7d6c", "#9b7f90"];
        helpers.fillRect(ctx, { x: bx + baseInset, y: by, width: bw - baseInset, height: h }, colorSet[i % colorSet.length], 1);
        helpers.line(ctx, bx + baseInset + 2, by + 4, bx + bw - 2, by + 4, "#f1e7da", 1, 0.22);
      }
      helpers.line(ctx, rect.x, rect.y + rect.height, rect.x + rect.width, rect.y + rect.height, "#4f5b50", 3, 0.7);
      return true;
    },
    indexTable: ({ ctx, rect, visual, helpers, flags, time }) => {
      helpers.fillRect(ctx, rect, "#7a5b45", 1);
      const plan = visual.openAmount || 0;
      const plankCount = 7;
      for (let i = 0; i < plankCount; i += 1) {
        const y = rect.y + 8 + i * ((rect.height - 16) / plankCount);
        const wobble = 2 * Math.sin(time * 0.4 + i);
        helpers.line(ctx, rect.x + 10, y + wobble, rect.x + rect.width - 10, y - wobble, "#5e4435", 2, 0.42);
      }
      const veinCount = 9;
      for (let i = 0; i < veinCount; i += 1) {
        const x = rect.x + rect.width * ((i + 1) / (veinCount + 1));
        const drift = flags.second_card_pulled ? Math.sin(time * 1.2 + i) * 3 : 0;
        const targetX = rect.x + 20 + (i % 3) * (rect.width * 0.28) + (Math.floor(i / 3) * 12);
        const mixX = x * (1 - plan) + targetX * plan + drift * plan;
        helpers.line(ctx, mixX, rect.y + 10, mixX + (i % 2 === 0 ? 10 : -8), rect.y + rect.height - 12, "#614635", 1, 0.52);
      }
      if (plan > 0.02) {
        const rooms = [
          { x: 0.1, y: 0.12, w: 0.24, h: 0.22 },
          { x: 0.39, y: 0.11, w: 0.22, h: 0.18 },
          { x: 0.66, y: 0.12, w: 0.2, h: 0.22 },
          { x: 0.14, y: 0.46, w: 0.2, h: 0.2 },
          { x: 0.42, y: 0.42, w: 0.18, h: 0.24 },
          { x: 0.67, y: 0.45, w: 0.17, h: 0.19 }
        ];
        for (let i = 0; i < rooms.length; i += 1) {
          const r = rooms[i];
          const rr = {
            x: rect.x + rect.width * r.x,
            y: rect.y + rect.height * r.y,
            width: rect.width * r.w,
            height: rect.height * r.h
          };
          helpers.strokeRect(ctx, rr, "#d8c7a8", 1 + plan, 1);
        }
        const hallY = rect.y + rect.height * 0.36;
        helpers.line(ctx, rect.x + rect.width * 0.08, hallY, rect.x + rect.width * 0.9, hallY, "#d8c7a8", 2, 0.65 * plan);
        helpers.line(ctx, rect.x + rect.width * 0.36, rect.y + rect.height * 0.1, rect.x + rect.width * 0.36, rect.y + rect.height * 0.8, "#d8c7a8", 2, 0.6 * plan);
        helpers.line(ctx, rect.x + rect.width * 0.63, rect.y + rect.height * 0.12, rect.x + rect.width * 0.63, rect.y + rect.height * 0.78, "#d8c7a8", 2, 0.6 * plan);
      }
      helpers.fillRect(ctx, { x: rect.x - 8, y: rect.y + rect.height - 8, width: 16, height: 8 }, "#624836", 1);
      helpers.fillRect(ctx, { x: rect.x + rect.width - 8, y: rect.y + rect.height - 8, width: 16, height: 8 }, "#624836", 1);
      return true;
    },
    cardBox: ({ ctx, rect, visual, helpers }) => {
      const open = visual.openAmount || 0;
      helpers.fillRect(ctx, rect, "#8d694d", 1);
      helpers.strokeRect(ctx, rect, "#5b4332", 2);
      const mouthH = rect.height * (0.18 + open * 0.28);
      helpers.fillRect(ctx, { x: rect.x + 8, y: rect.y + 8, width: rect.width - 16, height: mouthH }, "#2a221d", 0.9);
      helpers.line(ctx, rect.x + 10, rect.y + rect.height * 0.72, rect.x + rect.width - 10, rect.y + rect.height * 0.72, "#b78e6a", 2, 0.5);
      return true;
    },
    indexCard: ({ ctx, rect, visual, helpers, time }) => {
      helpers.fillRect(ctx, rect, "#e6ddc8", visual.alpha == null ? 1 : visual.alpha);
      helpers.strokeRect(ctx, rect, "#9f927f", 1);
      const dents = 7;
      const density = visual.density || 0;
      for (let i = 0; i < dents; i += 1) {
        const y = rect.y + 10 + i * ((rect.height - 20) / (dents - 1));
        const len = rect.width * (0.62 + ((i + 1) % 3) * 0.08);
        const x1 = rect.x + 3;
        const x2 = x1 + len;
        helpers.line(ctx, x1, y, x2, y, "#b2a691", 1, 0.4 + density * 0.3);
        helpers.line(ctx, x1, y + 1, x2, y + 1, "#f4eedf", 1, 0.18);
      }
      const glow = visual.glowAlpha || 0;
      if (glow > 0.01) {
        const pulse = glow * (0.75 + 0.25 * Math.sin(time * 5));
        helpers.strokeRect(ctx, { x: rect.x - 1, y: rect.y - 1, width: rect.width + 2, height: rect.height + 2 }, "#f2e6b8", 2 * pulse + 0.5);
      }
      return true;
    },
    cardPullTab: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      if (alpha <= 0.001) return true;
      const linkHeight = visual.linkHeight || 0;
      const stemW = rect.width * 0.2;
      const stemX = rect.x + rect.width * 0.5 - stemW * 0.5;
      const stemY = rect.y - linkHeight;
      if (linkHeight > 0.5) {
        helpers.fillRect(ctx, { x: stemX, y: stemY, width: stemW, height: linkHeight }, "#d8ccb3", alpha * 0.95);
        helpers.strokeRect(ctx, { x: stemX, y: stemY, width: stemW, height: linkHeight }, "#9f927f", 1);
      }
      helpers.fillRect(ctx, rect, "#e6ddc8", alpha);
      helpers.strokeRect(ctx, rect, "#9f927f", 1);
      const gripY = rect.y + rect.height * 0.56;
      helpers.line(ctx, rect.x + rect.width * 0.22, gripY, rect.x + rect.width * 0.78, gripY, "#b2a691", 2, alpha * 0.9);
      helpers.line(ctx, rect.x + rect.width * 0.3, gripY + 4, rect.x + rect.width * 0.7, gripY + 4, "#f4eedf", 1, alpha * 0.5);
      return true;
    },
    boxLatch: ({ ctx, rect, visual, helpers }) => {
      const alpha = visual.alpha == null ? 1 : visual.alpha;
      if (alpha <= 0.001) return true;
      const open = visual.openAmount || 0;
      const strapW = rect.width * 0.34;
      const strapX = rect.x + rect.width * 0.5 - strapW * 0.5;
      const strapTop = rect.y - rect.height * (0.2 + 0.55 * open);
      const strapH = rect.height * (0.35 + 0.55 * open);
      helpers.fillRect(ctx, { x: strapX, y: strapTop, width: strapW, height: strapH }, "#b79470", alpha);
      helpers.strokeRect(ctx, { x: strapX, y: strapTop, width: strapW, height: strapH }, "#6c533f", 1);
      helpers.fillRect(ctx, rect, "#8c6a50", alpha);
      helpers.strokeRect(ctx, rect, "#5b4332", 1);
      const ring = {
        x: rect.x + rect.width * 0.2,
        y: rect.y + rect.height * 0.18,
        width: rect.width * 0.6,
        height: rect.height * 0.4
      };
      helpers.strokeRect(ctx, ring, "#d7c39b", 2, alpha);
      return true;
    },
    boxLid: ({ ctx, rect, visual, helpers }) => {
      if ((visual.alpha || 0) <= 0.001) return true;
      helpers.fillRect(ctx, rect, "#7f5f47", visual.alpha);
      helpers.strokeRect(ctx, rect, "#5b4332", 2);
      return true;
    },
    floorSlit: ({ ctx, rect, visual, helpers, flags, time }) => {
      const a = visual.alpha || 0;
      if (a <= 0.001) return true;
      const pulse = flags.floor_searching ? 0.5 + 0.5 * Math.sin(time * 16) : 0.2;
      helpers.fillRect(ctx, rect, "#1e1713", a);
      const pages = 8;
      for (let i = 0; i < pages; i += 1) {
        const px = rect.x + 10 + i * ((rect.width - 20) / pages) + Math.sin(time * 7 + i) * 2 * pulse;
        const py = rect.y + rect.height * 0.2 + (i % 2) * 3;
        helpers.line(ctx, px, py, px + 10, py + 5, "#d8cfbe", 2, a * (0.3 + pulse * 0.4));
      }
      const glow = visual.glowAlpha || 0;
      helpers.fillRect(ctx, { x: rect.x, y: rect.y - 1, width: rect.width, height: 2 }, "#cab89a", glow * pulse);
      return true;
    },
    tableFrontShadow: ({ ctx, rect, visual, helpers }) => {
      helpers.fillRect(ctx, rect, "#231a16", visual.alpha == null ? 1 : visual.alpha * 0.6);
      return true;
    }
  },
  drawEntity(context) {
    return false;
  }
};
export default dreamCanvasExtension;
