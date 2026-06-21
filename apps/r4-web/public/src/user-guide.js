const GUIDE_DONE_PREFIX = "nanke:user-guide:done:";
const GUIDE_DISABLED_KEY = "nanke:user-guide:disabled";
const GUIDE_VERSION = "v1";

const PAGE_GUIDES = {
  login: {
    storageKey: `login:${GUIDE_VERSION}`,
    autoDelayMs: 1000,
    steps: [
      {
        target: '[data-guide="quick-record"]',
        title: "先把梦记下来",
        text: "刚醒来怕忘掉时，可以先从这里记录梦。碎片、地点、颜色和情绪都可以先留下。",
      },
      {
        target: '[data-guide="login-auth"]',
        title: "已有账号可以直接入梦",
        text: "如果已经有账号，用账号名和密码登录后，就会回到自己的梦境星空。",
      },
      {
        target: '[data-guide="record-modal"]',
        title: "提交时再保存到账号",
        text: "记录窗口里可以输入文字或补一笔画面。提交前再填写账号密码，梦会保存到你的账号里。",
        optional: true,
      },
      {
        target: '[data-guide="dream-input"]',
        title: "不用写得很完整",
        text: "像真实刚醒来的记录一样写就可以。系统会继续整理，再生成可以进入的梦境。",
        optional: true,
      },
    ],
  },
  dreams: {
    storageKey: `dreams:${GUIDE_VERSION}`,
    autoDelayMs: 1200,
    steps: [
      {
        target: '[data-guide="dream-home"]',
        title: "这里是你的梦境星空",
        text: "每个被记录的梦都会成为一颗星。保存后，星星会固定在你的账号里。",
      },
      {
        target: '[data-guide="record-dream"]',
        title: "按住记录梦境",
        text: "长按这里会点亮一颗新星，并打开记录窗口。梦不需要完整，先把刚醒来还记得的部分留下。",
      },
      {
        target: '[data-guide="dream-drawer"]',
        title: "梦序会收纳过去的梦",
        text: "这里可以打开你的梦境目录，切换已经生成、正在生成或曾经失败的梦。",
      },
      {
        target: '[data-guide="dream-label"]',
        title: "点亮后进入梦境",
        text: "选中一颗星后，可以从这里进入梦境，游玩、查看解析，也可以生成海报。",
      },
      {
        target: '[data-guide="record-modal"]',
        title: "写下文字，或者画出画面",
        text: "记录窗口出现后，可以用文字、绘画或语音补充梦里的内容。",
        optional: true,
      },
    ],
  },
  play: {
    storageKey: `play:${GUIDE_VERSION}`,
    autoDelayMs: 1200,
    steps: [
      {
        target: '[data-guide="play-header"]',
        title: "这里是入梦页面",
        text: "生成完成的梦会在这里进入。上方显示当前梦境标题、状态，也可以删除不想保留的梦。",
      },
      {
        target: '[data-guide="play-progress"]',
        title: "先看梦境是否生成完成",
        text: "如果梦还在排队或生成中，这里会显示进度。生成完成后，画面会自动读取并启动。",
      },
      {
        target: '[data-guide="play-canvas"]',
        title: "在画面里游玩",
        text: "梦境启动后，可以移动、跳跃和交互。手机横屏时会显示触控按钮。",
      },
      {
        target: '[data-guide="play-switcher"]',
        title: "用梦序切换其他梦",
        text: "这里可以切换同一账号下最近的梦，继续进入其他已经点亮的场景。",
      },
      {
        target: '[data-guide="play-reading"]',
        title: "向下看梦的解读",
        text: "游玩之外，页面也会保留梦境解析、意象和原始记录，让梦不只是一个关卡。",
      },
      {
        target: '[data-guide="play-negative"]',
        title: "梦的底片保留原始痕迹",
        text: "这里可以展开查看你最初写下的梦，以及系统整理后的文本。它更像一次生成前的留档。",
      },
      {
        target: '[data-guide="play-poster"]',
        title: "保存一张梦境海报",
        text: "生成海报后可以保存到手机或电脑，用来展示这次梦境的标题、画面和解读。",
      },
    ],
  },
};

let activeGuide = null;

function bootUserGuide() {
  const pageKey = detectGuidePage();
  const config = PAGE_GUIDES[pageKey];
  if (!config || isGuideDisabled()) return;

  const launcher = createLauncher(pageKey);
  document.body.append(launcher);

  const params = new URLSearchParams(window.location.search);
  const shouldForce = params.get("guide") === "1" || params.get("guide") === pageKey;
  const hasSeen = window.localStorage.getItem(`${GUIDE_DONE_PREFIX}${config.storageKey}`) === "1";

  if (shouldForce || !hasSeen) {
    window.setTimeout(() => startGuide(pageKey, { markDoneOnClose: true }), config.autoDelayMs);
  }

  window.NankeUserGuide = {
    start: () => startGuide(pageKey, { markDoneOnClose: false }),
    reset: () => {
      window.localStorage.removeItem(`${GUIDE_DONE_PREFIX}${config.storageKey}`);
    },
    disable: () => {
      window.localStorage.setItem(GUIDE_DISABLED_KEY, "1");
      activeGuide?.close(false);
      launcher.remove();
    },
    enable: () => {
      window.localStorage.removeItem(GUIDE_DISABLED_KEY);
    },
  };
}

function detectGuidePage() {
  if (document.body.classList.contains("play-page")) return "play";
  if (document.body.classList.contains("lightfield-page")) return "dreams";
  if (document.body.classList.contains("login-page")) return "login";
  return "";
}

function isGuideDisabled() {
  const params = new URLSearchParams(window.location.search);
  return (
    document.documentElement.dataset.userGuide === "off" ||
    document.body.dataset.userGuide === "off" ||
    params.get("guide") === "0" ||
    params.get("guide") === "off" ||
    window.localStorage.getItem(GUIDE_DISABLED_KEY) === "1"
  );
}

function createLauncher(pageKey) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "nanke-guide-launcher";
  button.textContent = "指引";
  button.setAttribute("aria-label", "查看流程指引");
  button.addEventListener("click", () => startGuide(pageKey, { markDoneOnClose: false }));
  return button;
}

function startGuide(pageKey, { markDoneOnClose = false } = {}) {
  const config = PAGE_GUIDES[pageKey];
  if (!config) return;

  activeGuide?.close(false);

  const guide = createGuideInstance(config, { markDoneOnClose });
  activeGuide = guide;
  guide.start();
}

function createGuideInstance(config, { markDoneOnClose }) {
  const overlay = document.createElement("div");
  overlay.className = "nanke-guide-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "用户流程指引");

  const highlight = document.createElement("div");
  highlight.className = "nanke-guide-highlight";

  const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  arrow.classList.add("nanke-guide-arrow");
  arrow.setAttribute("aria-hidden", "true");
  arrow.innerHTML = `
    <defs>
      <marker id="nanke-guide-arrow-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(221, 242, 255, 0.94)"></path>
      </marker>
    </defs>
    <path class="nanke-guide-arrow-line" marker-end="url(#nanke-guide-arrow-head)"></path>
  `;
  const arrowPath = arrow.querySelector(".nanke-guide-arrow-line");

  const card = document.createElement("section");
  card.className = "nanke-guide-card";
  card.innerHTML = `
    <p class="nanke-guide-kicker">流程指引</p>
    <h2 class="nanke-guide-title"></h2>
    <p class="nanke-guide-text"></p>
    <div class="nanke-guide-actions">
      <span class="nanke-guide-progress"></span>
      <div class="nanke-guide-buttons">
        <button class="nanke-guide-button" type="button" data-guide-action="skip">跳过</button>
        <button class="nanke-guide-button is-primary" type="button" data-guide-action="next">下一步</button>
      </div>
    </div>
  `;

  overlay.append(highlight, arrow, card);

  const titleEl = card.querySelector(".nanke-guide-title");
  const textEl = card.querySelector(".nanke-guide-text");
  const progressEl = card.querySelector(".nanke-guide-progress");
  const nextButton = card.querySelector('[data-guide-action="next"]');
  const skipButton = card.querySelector('[data-guide-action="skip"]');

  let currentIndex = -1;
  let isClosed = false;
  let renderVersion = 0;

  const onReposition = () => {
    if (!isClosed) renderCurrentStep();
  };

  const onKeyDown = (event) => {
    if (event.key === "Escape") close(false);
    if (event.key === "ArrowRight" || event.key === "Enter") showNextStep();
  };

  nextButton.addEventListener("click", showNextStep);
  skipButton.addEventListener("click", () => close(true));

  function start() {
    document.body.append(overlay);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    showNextStep();
  }

  function showNextStep() {
    const nextIndex = findAvailableStepIndex(config.steps, currentIndex + 1);
    if (nextIndex < 0) {
      close(true);
      return;
    }

    currentIndex = nextIndex;
    renderCurrentStep();
    nextButton.focus({ preventScroll: true });
  }

  function renderCurrentStep() {
    const step = config.steps[currentIndex];
    const target = step ? document.querySelector(step.target) : null;
    if (!target || !isElementAvailable(target)) {
      showNextStep();
      return;
    }

    const currentRender = ++renderVersion;
    ensureTargetInView(target);

    titleEl.textContent = step.title;
    textEl.textContent = step.text;
    const availableIndexes = getAvailableStepIndexes(config.steps);
    const visiblePosition = Math.max(1, availableIndexes.indexOf(currentIndex) + 1);
    progressEl.textContent = `${visiblePosition} / ${availableIndexes.length}`;
    nextButton.textContent = findAvailableStepIndex(config.steps, currentIndex + 1) < 0 ? "完成" : "下一步";

    schedulePosition(target, currentRender);
  }

  function schedulePosition(target, currentRender) {
    const updatePosition = () => {
      if (isClosed || currentRender !== renderVersion) return;
      positionGuide(target, card, highlight, arrowPath);
    };

    window.requestAnimationFrame(updatePosition);
    window.setTimeout(updatePosition, 120);
  }

  function close(markDone) {
    if (isClosed) return;
    isClosed = true;
    overlay.remove();
    document.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("resize", onReposition);
    window.removeEventListener("scroll", onReposition, true);
    if (markDone || markDoneOnClose) {
      window.localStorage.setItem(`${GUIDE_DONE_PREFIX}${config.storageKey}`, "1");
    }
    if (activeGuide?.close === close) activeGuide = null;
  }

  return { start, close };
}

function findAvailableStepIndex(steps, startIndex) {
  for (let index = startIndex; index < steps.length; index += 1) {
    const target = document.querySelector(steps[index].target);
    if (target && isElementAvailable(target)) return index;
  }
  return -1;
}

function getAvailableStepIndexes(steps) {
  const indexes = [];
  for (let index = 0; index < steps.length; index += 1) {
    const target = document.querySelector(steps[index].target);
    if (target && isElementAvailable(target)) indexes.push(index);
  }
  return indexes;
}

function isElementAvailable(element) {
  if (element.closest(".hidden")) return false;
  const style = window.getComputedStyle(element);
  if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
  const rect = element.getBoundingClientRect();
  return rect.width > 2 && rect.height > 2;
}

function ensureTargetInView(target) {
  const rect = target.getBoundingClientRect();
  const margin = window.innerWidth <= 680 ? 96 : 88;
  const availableHeight = Math.max(240, window.innerHeight - margin * 2);
  const isInView = rect.top >= margin && rect.bottom <= window.innerHeight - margin;
  if (isInView) return;

  const currentScroll = window.scrollY || document.documentElement.scrollTop || 0;
  const targetTop = rect.top + currentScroll;
  const targetHeight = Math.max(rect.height, 1);
  const preferredTop =
    targetHeight > availableHeight
      ? targetTop - margin
      : targetTop - (window.innerHeight - targetHeight) / 2;

  window.scrollTo({
    top: Math.max(0, preferredTop),
    left: 0,
    behavior: "auto",
  });
}

function positionGuide(target, card, highlight, arrowPath) {
  const targetRect = target.getBoundingClientRect();
  const highlightPadding = getHighlightPadding(targetRect);
  const highlightRect = expandRect(targetRect, highlightPadding);

  highlight.style.left = `${highlightRect.left}px`;
  highlight.style.top = `${highlightRect.top}px`;
  highlight.style.width = `${highlightRect.width}px`;
  highlight.style.height = `${highlightRect.height}px`;
  highlight.style.borderRadius = `${getHighlightRadius(target)}px`;

  const cardRect = placeCard(card, targetRect);
  drawArrow(arrowPath, cardRect, highlightRect);
}

function getHighlightPadding(rect) {
  if (rect.width > window.innerWidth * 0.72 || rect.height > window.innerHeight * 0.42) return 8;
  return window.innerWidth <= 680 ? 8 : 12;
}

function expandRect(rect, padding) {
  const left = clamp(rect.left - padding, 8, window.innerWidth - 16);
  const top = clamp(rect.top - padding, 8, window.innerHeight - 16);
  const right = clamp(rect.right + padding, 16, window.innerWidth - 8);
  const bottom = clamp(rect.bottom + padding, 16, window.innerHeight - 8);
  return {
    left,
    top,
    width: Math.max(1, right - left),
    height: Math.max(1, bottom - top),
    right,
    bottom,
  };
}

function getHighlightRadius(target) {
  const style = window.getComputedStyle(target);
  const radius = Number.parseFloat(style.borderRadius || "0");
  return Number.isFinite(radius) && radius > 0 ? Math.min(radius + 10, 999) : 24;
}

function placeCard(card, targetRect) {
  const gap = 24;
  const margin = 16;
  const mobile = window.innerWidth <= 680;

  card.style.left = "0px";
  card.style.top = "0px";
  card.style.right = "auto";
  card.style.bottom = "auto";

  const cardWidth = Math.min(340, window.innerWidth - margin * 2);
  card.style.width = `${cardWidth}px`;

  const measured = card.getBoundingClientRect();
  let left;
  let top;

  if (mobile) {
    left = margin;
    top = window.innerHeight - measured.height - Math.max(18, margin);
    if (targetRect.bottom > top - gap) {
      top = margin;
    }
  } else {
    const preferRight = targetRect.left + targetRect.width / 2 < window.innerWidth * 0.56;
    left = preferRight ? targetRect.right + gap : targetRect.left - measured.width - gap;
    if (left < margin || left + measured.width > window.innerWidth - margin) {
      left = clamp(targetRect.left + targetRect.width / 2 - measured.width / 2, margin, window.innerWidth - measured.width - margin);
      top = targetRect.bottom + gap;
    } else {
      top = targetRect.top + targetRect.height / 2 - measured.height / 2;
    }
  }

  top = clamp(top, margin, window.innerHeight - measured.height - margin);
  left = clamp(left, margin, window.innerWidth - measured.width - margin);

  card.style.left = `${left}px`;
  card.style.top = `${top}px`;

  return card.getBoundingClientRect();
}

function drawArrow(path, cardRect, targetRect) {
  const cardCenter = getCenter(cardRect);
  const targetCenter = getCenter(targetRect);
  const start = getBorderPoint(cardRect, targetCenter);
  const end = targetCenter;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 8) {
    path.setAttribute("d", "");
    return;
  }

  const curve = Math.min(90, distance * 0.34);
  const normal = normalize({ x: -dy, y: dx });
  const c1 = {
    x: start.x + dx * 0.34 + normal.x * curve * 0.22,
    y: start.y + dy * 0.12 + normal.y * curve * 0.22,
  };
  const c2 = {
    x: start.x + dx * 0.72 - normal.x * curve * 0.18,
    y: start.y + dy * 0.88 - normal.y * curve * 0.18,
  };

  path.setAttribute("d", `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`);
}

function getCenter(rect) {
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

function getBorderPoint(rect, toward) {
  const center = getCenter(rect);
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  const halfWidth = rect.width / 2;
  const halfHeight = rect.height / 2;

  if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) return center;

  const scale = Math.min(
    halfWidth / Math.max(0.001, Math.abs(dx)),
    halfHeight / Math.max(0.001, Math.abs(dy)),
  );

  return {
    x: center.x + dx * scale,
    y: center.y + dy * scale,
  };
}

function normalize(vector) {
  const length = Math.hypot(vector.x, vector.y) || 1;
  return {
    x: vector.x / length,
    y: vector.y / length,
  };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootUserGuide, { once: true });
} else {
  bootUserGuide();
}
