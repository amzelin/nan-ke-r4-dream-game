const KEY_MAP = {
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
  ArrowUp: "jump",
  w: "jump",
  W: "jump",
  " ": "jump",
  Spacebar: "jump",
  ArrowDown: "down",
  s: "down",
  S: "down",
  e: "interact",
  E: "interact",
  c: "debug",
  C: "debug",
  g: "debug",
  G: "debug",
};

export function createInput(target = window) {
  const state = {
    left: false,
    right: false,
    jump: false,
    down: false,
    interact: false,
    debug: false,
    justInteract: false,
    justDebug: false,
    justDown: false,
  };

  const onKeyDown = (event) => {
    const action = KEY_MAP[event.key];
    if (!action) {
      return;
    }
    event.preventDefault();
    if (!state[action]) {
      if (action === "interact") {
        state.justInteract = true;
      }
      if (action === "debug") {
        state.justDebug = true;
      }
      if (action === "down") {
        state.justDown = true;
      }
    }
    state[action] = true;
  };

  const onKeyUp = (event) => {
    const action = KEY_MAP[event.key];
    if (!action) {
      return;
    }
    event.preventDefault();
    state[action] = false;
  };

  target.addEventListener("keydown", onKeyDown);
  target.addEventListener("keyup", onKeyUp);

  return {
    snapshot() {
      return { ...state };
    },
    endFrame() {
      state.justInteract = false;
      state.justDebug = false;
      state.justDown = false;
    },
    destroy() {
      target.removeEventListener("keydown", onKeyDown);
      target.removeEventListener("keyup", onKeyUp);
    },
  };
}

