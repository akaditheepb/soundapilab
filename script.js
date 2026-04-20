const audio = document.getElementById("audio");
const audioFile = document.getElementById("audioFile");
const fileName = document.getElementById("fileName");
const playbackState = document.getElementById("playbackState");
const timeDisplay = document.getElementById("timeDisplay");
const speedDisplay = document.getElementById("speedDisplay");
const progressBar = document.getElementById("progressBar");
const seekValue = document.getElementById("seekValue");
const volumeValue = document.getElementById("volumeValue");

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const backBtn = document.getElementById("backBtn");
const forwardBtn = document.getElementById("forwardBtn");
const muteBtn = document.getElementById("muteBtn");
const loopBtn = document.getElementById("loopBtn");
const seekSlider = document.getElementById("seekSlider");
const volumeSlider = document.getElementById("volumeSlider");
const speedSelect = document.getElementById("speedSelect");

const controlList = [playBtn, pauseBtn, backBtn, forwardBtn, muteBtn, loopBtn, seekSlider];

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function setControlsEnabled(enabled) {
  controlList.forEach((control) => {
    control.disabled = !enabled;
  });
}

function updateTimeUI() {
  const current = audio.currentTime || 0;
  const duration = audio.duration || 0;
  const percent = duration ? (current / duration) * 100 : 0;

  timeDisplay.textContent = `${formatTime(current)} / ${formatTime(duration)}`;
  seekSlider.value = percent;
  seekValue.textContent = `${Math.round(percent)}%`;
  progressBar.style.setProperty("--progress", `${percent}%`);
}

function updatePlaybackState() {
  playbackState.textContent = audio.paused ? "Paused" : "Playing";
}

function updateMuteState() {
  muteBtn.textContent = audio.muted ? "Unmute" : "Mute";
  muteBtn.classList.toggle("active", audio.muted);
}

function updateLoopState() {
  loopBtn.textContent = audio.loop ? "Loop On" : "Loop Off";
  loopBtn.classList.toggle("active", audio.loop);
}

audioFile.addEventListener("change", () => {
  const file = audioFile.files[0];
  if (!file) {
    return;
  }

  audio.src = URL.createObjectURL(file);
  audio.load();
  fileName.textContent = `Loaded: ${file.name}`;
  setControlsEnabled(true);
  playbackState.textContent = "Ready";
  updateTimeUI();
});

playBtn.addEventListener("click", async () => {
  try {
    await audio.play();
  } catch (error) {
    playbackState.textContent = "Playback blocked";
  }
});

pauseBtn.addEventListener("click", () => {
  audio.pause();
});

backBtn.addEventListener("click", () => {
  audio.currentTime = Math.max(0, audio.currentTime - 10);
});

forwardBtn.addEventListener("click", () => {
  audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
});

muteBtn.addEventListener("click", () => {
  audio.muted = !audio.muted;
  updateMuteState();
});

loopBtn.addEventListener("click", () => {
  audio.loop = !audio.loop;
  updateLoopState();
});

volumeSlider.addEventListener("input", () => {
  const volume = Number(volumeSlider.value) / 100;
  audio.volume = volume;
  if (volume > 0 && audio.muted) {
    audio.muted = false;
    updateMuteState();
  }
  volumeValue.textContent = `${volumeSlider.value}%`;
});

seekSlider.addEventListener("input", () => {
  const duration = audio.duration || 0;
  audio.currentTime = (Number(seekSlider.value) / 100) * duration;
  updateTimeUI();
});

speedSelect.addEventListener("change", () => {
  audio.playbackRate = Number(speedSelect.value);
  speedDisplay.textContent = `${Number(speedSelect.value).toFixed(2).replace(/\.00$/, ".0")}x`;
});

audio.addEventListener("loadedmetadata", updateTimeUI);
audio.addEventListener("timeupdate", updateTimeUI);
audio.addEventListener("play", updatePlaybackState);
audio.addEventListener("pause", updatePlaybackState);
audio.addEventListener("ended", updatePlaybackState);

document.addEventListener("keydown", (event) => {
  const tag = document.activeElement.tagName;
  if (tag === "INPUT" || tag === "SELECT") {
    return;
  }
  if (!audio.src) {
    return;
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (audio.paused) {
      audio.play();
    } else {
      audio.pause();
    }
  }

  if (event.code === "ArrowLeft") {
    event.preventDefault();
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  }

  if (event.code === "ArrowRight") {
    event.preventDefault();
    audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10);
  }

  if (event.key.toLowerCase() === "m") {
    audio.muted = !audio.muted;
    updateMuteState();
  }

  if (event.key.toLowerCase() === "l") {
    audio.loop = !audio.loop;
    updateLoopState();
  }
});

audio.volume = 0.8;
audio.playbackRate = 1;
updateTimeUI();
updatePlaybackState();
updateMuteState();
updateLoopState();
