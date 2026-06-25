const skinSelect = document.querySelector("#skinSelect");
const frame = document.querySelector("#toolFrame");
const viewerPath = document.querySelector("#viewerPath");

const params = new URLSearchParams(window.location.search);
if (params.get("playerSkinId")) {
  skinSelect.value = params.get("playerSkinId");
}

function updateSkin() {
  const skin = skinSelect.value.trim();
  const src = skin
    ? `../pixel-dream-runtime-r4/player-skin-lab.html?playerSkinId=${encodeURIComponent(skin)}`
    : "../pixel-dream-runtime-r4/player-skin-lab.html";
  frame.src = src;
  viewerPath.textContent = src;

  const nextParams = new URLSearchParams(window.location.search);
  if (skin) {
    nextParams.set("playerSkinId", skin);
  } else {
    nextParams.delete("playerSkinId");
  }
  const query = nextParams.toString();
  window.history.replaceState(null, "", query ? `${window.location.pathname}?${query}` : window.location.pathname);
}

skinSelect.addEventListener("change", updateSkin);
updateSkin();
