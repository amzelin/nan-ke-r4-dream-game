const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition || null;

export function initializeVoiceInput({ root = document } = {}) {
  const buttons = [...root.querySelectorAll("[data-voice-target]")];
  let activeSession = null;

  for (const button of buttons) {
    const target = document.getElementById(button.dataset.voiceTarget || "");
    const status = button.closest("[data-voice-control]")?.querySelector("[data-voice-status]") || null;
    if (!target || !(target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement)) {
      button.disabled = true;
      setVoiceStatus(status, "语音输入暂时不可用。");
      continue;
    }

    if (!SpeechRecognitionCtor) {
      button.disabled = true;
      button.textContent = "语音不可用";
      setVoiceStatus(status, "当前浏览器不支持语音输入，可继续手动输入。");
      continue;
    }

    button.addEventListener("click", () => {
      if (activeSession?.button === button) {
        stopActiveSession();
        return;
      }
      stopActiveSession();
      activeSession = startVoiceSession({ button, status, target });
    });
  }

  function stopActiveSession() {
    if (!activeSession) {
      return;
    }
    activeSession.manualStop = true;
    activeSession.recognition.stop();
  }

  return {
    stop: stopActiveSession,
  };

  function startVoiceSession({ button, status, target }) {
    const recognition = new SpeechRecognitionCtor();
    const session = {
      button,
      manualStop: false,
      recognition,
      status,
      target,
    };
    const baseText = target.value;
    const prefix = baseText.trim() ? "\n" : "";
    let finalTranscript = "";

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = button.dataset.voiceLang || "zh-CN";

    recognition.onstart = () => {
      button.classList.add("is-listening");
      button.setAttribute("aria-pressed", "true");
      button.textContent = "停止语音";
      setVoiceStatus(status, "正在听。说出梦里的场景、人物和变化。");
    };

    recognition.onresult = (event) => {
      let interimTranscript = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        const transcript = result[0]?.transcript || "";
        if (result.isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      target.value = clampInputValue(target, `${baseText}${prefix}${finalTranscript}${interimTranscript}`);
      target.dispatchEvent(new Event("input", { bubbles: true }));
      setVoiceStatus(status, interimTranscript ? "正在记录临时文字。" : "已写入一段语音文字。");
    };

    recognition.onerror = (event) => {
      const messages = {
        "audio-capture": "没有检测到可用麦克风。",
        "network": "语音识别网络暂时不可用。",
        "no-speech": "没有听到清晰语音，可以再试一次。",
        "not-allowed": "麦克风权限未开启。",
        "service-not-allowed": "浏览器阻止了语音识别服务。",
      };
      setVoiceStatus(status, messages[event.error] || "语音输入中断，请再试一次。");
    };

    recognition.onend = () => {
      button.classList.remove("is-listening");
      button.setAttribute("aria-pressed", "false");
      button.textContent = "语音输入";
      if (activeSession === session) {
        activeSession = null;
      }
      if (session.manualStop) {
        setVoiceStatus(status, "语音输入已停止。");
      } else if (finalTranscript.trim()) {
        setVoiceStatus(status, "语音输入已写入文本框。");
      }
    };

    try {
      recognition.start();
    } catch {
      setVoiceStatus(status, "语音输入没有启动成功，请再试一次。");
      activeSession = null;
      return null;
    }

    return session;
  }
}

function setVoiceStatus(status, message) {
  if (status) {
    status.textContent = message;
  }
}

function clampInputValue(target, value) {
  const maxLength = Number(target.getAttribute("maxlength") || 0);
  if (maxLength > 0 && value.length > maxLength) {
    return value.slice(0, maxLength);
  }
  return value;
}
