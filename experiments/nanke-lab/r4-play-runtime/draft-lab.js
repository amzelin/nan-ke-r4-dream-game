import { CanvasBackend } from "./backends/canvas/canvas-backend.js";
import { updateInteractionHints } from "./capabilities/interaction-hints.js";
import { updateVisualReactions } from "./capabilities/visual-reactions.js";
import { createInput } from "./runtime/input.js";
import { createGameLoop } from "./runtime/loop.js";
import {
  loadPlayerSkinDefinition,
  resolvePlayerSkinId,
  resolvePlayerSkinParts,
  listPlayerSkinOptions,
  writePlayerSkinPartsToParams,
} from "./runtime/player-skin-host.js";
import { createWorld } from "./runtime/world.js";
import { validateR4Spec } from "./schema/validate-r4.js";

const canvas = document.getElementById("game");
const params = new URLSearchParams(window.location.search);
const cacheBust = params.get("t") || String(Date.now());
const generatedRoot = "../../pixel-dream-runtime-r4/generated";
const playerSkinId = resolvePlayerSkinId(params);
const playerSkinParts = resolvePlayerSkinParts(params);
const playerSkinDefinition = await loadPlayerSkinDefinition(playerSkinId, cacheBust, playerSkinParts);
const activeDraftGroups = await loadActiveDraftGroups();
const activeDrafts = activeDraftGroups.flatMap((group) => group.items);
const requestedSlug = params.get("sample") || params.get("draft") || activeDrafts[0]?.key;

try {
  if (!requestedSlug) {
    throw new Error("No generated draft selected and generated/active-drafts.json is empty.");
  }

  const record = await loadGeneratedDraft(requestedSlug);
  record.extension = await loadGeneratedExtension(requestedSlug);
  record.dreamText = await loadGeneratedDreamText(requestedSlug);
  renderDraftMeta(record, getDisplayValidation(record.spec, record.extension), playerSkinDefinition);
  startDraft(record.spec, record.extension, playerSkinDefinition);
} catch (error) {
  renderLoadError(requestedSlug || "(none)", error);
  throw error;
}

async function loadActiveDraftGroups() {
  try {
    const response = await fetch(`${generatedRoot}/active-drafts.json?t=${encodeURIComponent(cacheBust)}`, {
      cache: "no-store",
    });
    if (!response.ok) {
      return [];
    }
    const parsed = await response.json();
    if (!Array.isArray(parsed)) {
      return [];
    }
    return normalizeDraftGroups(parsed);
  } catch {
    return [];
  }
}

function normalizeDraftGroups(parsed) {
  if (parsed.some((entry) => Array.isArray(entry?.items))) {
    return parsed
      .map((group, index) => ({
        title: group.group || group.title || `Draft group ${index + 1}`,
        description: group.description || "",
        items: normalizeDraftItems(group.items || []),
      }))
      .filter((group) => group.title || group.items.length > 0);
  }

  const items = normalizeDraftItems(parsed);
  return items.length > 0
    ? [
        {
          title: "Active drafts",
          description: "Legacy flat draft list.",
          items,
        },
      ]
    : [];
}

function normalizeDraftItems(items) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .filter((draft) => isSafeSlug(draft?.key))
    .map((draft) => ({
      key: draft.key,
      label: draft.label || draft.key,
    }));
}

async function loadGeneratedDraft(slug) {
  if (!isSafeSlug(slug)) {
    throw new Error(`Invalid generated draft slug: ${slug}`);
  }

  const module = await import(`${generatedRoot}/${slug}/spec.js?t=${encodeURIComponent(cacheBust)}`);
  const spec = module.generatedR4Spec || module.default;
  if (!spec) {
    throw new Error(`generated/${slug}/spec.js does not export generatedR4Spec`);
  }

  return {
    key: slug,
    label: spec.title || slug,
    spec,
  };
}

async function loadGeneratedExtension(slug) {
  const extensionUrl = `${generatedRoot}/${slug}/extension.js?t=${encodeURIComponent(cacheBust)}`;
  const response = await fetch(extensionUrl, { cache: "no-store" });
  if (!response.ok) {
    return null;
  }
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("javascript")) {
    return null;
  }
  const module = await import(extensionUrl);
  return module.dreamCanvasExtension || module.default || null;
}

async function loadGeneratedDreamText(slug) {
  const response = await fetch(`${generatedRoot}/${slug}/dream.txt?t=${encodeURIComponent(cacheBust)}`, {
    cache: "no-store",
  });
  if (!response.ok) {
    return "";
  }
  return (await response.text()).trim();
}

function startDraft(spec, extension, playerSkinDefinition) {
  const validation = validateR4Spec(spec);
  if (validation.errors.length > 0) {
    renderValidationFailure(validation);
    throw new Error(validation.errors.join("\n"));
  }

  const world = createWorld(spec);
  world.interactionHints = resolveInteractionHintOptions(params);
  const input = createInput(window);
  const backend = new CanvasBackend(canvas, { extension, playerSkinId: playerSkinDefinition.id, playerSkinDefinition });
  const loop = createGameLoop({ world, input, backend, systems: [updateVisualReactions, updateInteractionHints] });
  loop.start();
}

function resolveInteractionHintOptions(params) {
  const hints = params.get("hints");
  if (hints === "off") {
    return { enabled: false };
  }
  const rawDelay = params.get("hintDelay");
  const delaySeconds = rawDelay === null || rawDelay === "" ? undefined : Number(rawDelay);
  return {
    ...(Number.isFinite(delaySeconds) ? { delaySeconds } : {}),
    debug: params.get("debugHints") === "1",
  };
}

function getDisplayValidation(spec, extension) {
  const validation = validateR4Spec(spec);
  if (!extension) {
    return validation;
  }

  return {
    errors: validation.errors,
    warnings: validation.warnings.filter((warning) => !isUnsupportedVisualHandledByExtension(warning, extension)),
  };
}

function isUnsupportedVisualHandledByExtension(warning, extension) {
  const match = warning.match(/^(.+?) uses unsupported visual type ([^;]+);/);
  if (!match) {
    return false;
  }
  const entityId = match[1];
  const visualType = match[2];
  return Boolean(extension.entityDrawers?.[entityId] || extension.visualDrawers?.[visualType]);
}

function renderDraftMeta(record, validation, playerSkinDefinition) {
  const title = document.getElementById("draft-title");
  const meta = document.getElementById("draft-meta");
  const links = document.getElementById("draft-links");
  const skinLinks = document.getElementById("skin-links");
  const validationEl = document.getElementById("draft-validation");
  const dreamSource = document.getElementById("dream-source");
  const dreamSourceText = document.getElementById("dream-source-text");

  title.textContent = record.label;
  meta.textContent = `generated draft / ${record.key} / extension ${record.extension ? "loaded" : "none"} / skin ${playerSkinDefinition.id} / ${playerSkinDefinition.name} / parts ${describeSkinParts(playerSkinDefinition.parts)}`;
  renderSkinLinks(skinLinks, record.key, playerSkinDefinition.id, playerSkinDefinition.parts, cacheBust);
  renderDraftDirectory(links, activeDraftGroups, record.key, playerSkinDefinition.id, playerSkinDefinition.parts);

  if (record.dreamText) {
    dreamSource.hidden = false;
    dreamSourceText.textContent = record.dreamText;
  } else {
    dreamSource.hidden = true;
    dreamSourceText.textContent = "";
  }

  validationEl.replaceChildren();
  const status = document.createElement("span");
  status.className = validation.errors.length > 0 ? "bad" : validation.warnings.length > 0 ? "warn" : "ok";
  status.textContent =
    validation.errors.length > 0
      ? `${validation.errors.length} validation errors`
      : validation.warnings.length > 0
        ? `${validation.warnings.length} validation warnings`
        : "validation clean";
  validationEl.append(status);

  for (const warning of validation.warnings.slice(0, 4)) {
    const item = document.createElement("span");
    item.className = "warning-item";
    item.textContent = warning;
    validationEl.append(item);
  }
}

function renderValidationFailure(validation) {
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 generated draft validation failed", 24, 40);
  validation.errors.slice(0, 8).forEach((error, index) => ctx.fillText(error.slice(0, 100), 24, 76 + index * 22));
}

function renderLoadError(slug, error) {
  const title = document.getElementById("draft-title");
  const meta = document.getElementById("draft-meta");
  const links = document.getElementById("draft-links");
  const skinLinks = document.getElementById("skin-links");
  const validationEl = document.getElementById("draft-validation");
  const dreamSource = document.getElementById("dream-source");
  const dreamSourceText = document.getElementById("dream-source-text");
  const ctx = canvas.getContext("2d");

  title.textContent = "R4 generated draft load failed";
  meta.textContent = `${slug} / skin ${playerSkinId}`;
  renderSkinLinks(skinLinks, slug, playerSkinId, playerSkinParts, cacheBust);
  dreamSource.hidden = true;
  dreamSourceText.textContent = "";
  links.replaceChildren(
    createDraftDirectory(activeDraftGroups, slug, playerSkinId, playerSkinParts),
  );
  validationEl.textContent = error?.message || String(error);
  validationEl.className = "validation bad";
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fecaca";
  ctx.font = "16px monospace";
  ctx.fillText("R4 generated draft load failed", 24, 40);
  ctx.fillText(slug, 24, 70);
  ctx.fillText(String(error?.message || error).slice(0, 100), 24, 100);
}

function renderDraftDirectory(container, groups, activeKey, playerSkinId, playerSkinParts) {
  container.replaceChildren(createDraftDirectory(withDirectDraftGroup(groups, activeKey), activeKey, playerSkinId, playerSkinParts));
}

function withDirectDraftGroup(groups, activeKey) {
  if (!activeKey || groups.some((group) => group.items.some((draft) => draft.key === activeKey))) {
    return groups;
  }
  return [
    {
      title: "Direct link",
      description: "Loaded from the URL, not listed in active-drafts.json.",
      items: [{ key: activeKey, label: activeKey }],
    },
    ...groups,
  ];
}

function createDraftDirectory(groups, activeKey, playerSkinId, playerSkinParts) {
  const details = document.createElement("details");
  details.className = "draft-menu";

  const summary = document.createElement("summary");
  summary.className = "draft-menu-summary";
  const activeDraft = groups.flatMap((group) => group.items).find((draft) => draft.key === activeKey);
  summary.textContent = activeDraft ? `Draft directory: ${activeDraft.label}` : "Draft directory";
  details.append(summary);

  const list = document.createElement("div");
  list.className = "draft-menu-list";

  for (const group of groups) {
    const section = document.createElement("section");
    section.className = "draft-group";

    const title = document.createElement("div");
    title.className = "draft-group-title";
    title.textContent = `${group.title} (${group.items.length})`;
    section.append(title);

    if (group.description) {
      const description = document.createElement("div");
      description.className = "draft-group-description";
      description.textContent = group.description;
      section.append(description);
    }

    if (group.items.length === 0) {
      const empty = document.createElement("div");
      empty.className = "draft-group-empty";
      empty.textContent = "No drafts in this group yet.";
      section.append(empty);
    } else {
      const itemList = document.createElement("div");
      itemList.className = "draft-group-items";
      for (const draft of group.items) {
        itemList.append(createDraftLink(draft, activeKey, playerSkinId, playerSkinParts));
      }
      section.append(itemList);
    }

    list.append(section);
  }

  details.append(list);
  return details;
}

function createDraftLink(draft, activeKey, playerSkinId, playerSkinParts) {
  const link = document.createElement("a");
  const url = new URL(window.location.href);
  url.searchParams.set("sample", draft.key);
  url.searchParams.set("playerSkinId", playerSkinId);
  url.searchParams.set("t", cacheBust);
  writePlayerSkinPartsToParams(url.searchParams, playerSkinParts);
  link.href = url.pathname + "?" + url.searchParams.toString();
  link.textContent = draft.label || draft.key;
  link.title = draft.key;
  link.className = draft.key === activeKey ? "draft-link active" : "draft-link";
  return link;
}

function isSafeSlug(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9-_]*$/u.test(value);
}

function renderSkinLinks(container, activeSampleKey, activeSkinId, activeSkinParts, cacheBustValue) {
  const skinOptions = listPlayerSkinOptions();
  const links = skinOptions.map((skin) => {
    const link = document.createElement("a");
    const url = new URL(window.location.href);
    url.searchParams.set("sample", activeSampleKey);
    url.searchParams.set("playerSkinId", skin.id);
    writePlayerSkinPartsToParams(url.searchParams, activeSkinParts);
    if (cacheBustValue) {
      url.searchParams.set("t", cacheBustValue);
    }
    link.href = url.pathname + "?" + url.searchParams.toString();
    link.textContent = skin.label;
    link.className = skin.id === activeSkinId ? "skin-link active" : "skin-link";
    return link;
  });
  links.push(createSkinLabLink(activeSkinId, activeSkinParts, cacheBustValue));
  container.replaceChildren(...links);
}

function createSkinLabLink(activeSkinId, activeSkinParts, cacheBustValue) {
  const link = document.createElement("a");
  const url = new URL("./player-skin-lab.html", window.location.href);
  url.searchParams.set("playerSkinId", activeSkinId);
  writePlayerSkinPartsToParams(url.searchParams, activeSkinParts);
  if (cacheBustValue) {
    url.searchParams.set("t", cacheBustValue);
  }
  link.href = url.pathname + "?" + url.searchParams.toString();
  link.textContent = "Skin Lab";
  link.className = "skin-link";
  return link;
}

function describeSkinParts(parts) {
  if (!parts || typeof parts !== "object") {
    return "preset";
  }
  return Object.values(parts).join("+");
}
