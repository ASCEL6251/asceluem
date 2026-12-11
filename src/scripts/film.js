export function setupFilm(dialog, trigger, showDialog) {
  const intro = dialog.querySelector(".film-intro");
  const player = dialog.querySelector(".film-player");
  const video = player.querySelector("video");
  const status = player.querySelector(".film-status");
  const playButton = player.querySelector(".film-play");
  let attempt;

  function showStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  async function play(signal) {
    playButton.hidden = true;
    showStatus(
      video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA
        ? "Loading film…"
        : "",
    );
    try {
      await video.play();
      if (!signal.aborted) showStatus("");
    } catch {
      if (signal.aborted) return;
      showStatus(video.error ? "The film couldn’t load." : "");
      playButton.textContent = video.error ? "Retry film" : "Play film";
      playButton.hidden = false;
    }
  }

  trigger.addEventListener("click", async () => {
    if (dialog.open) return;
    attempt?.abort();
    attempt = new AbortController();
    const { signal } = attempt;
    dialog.dataset.phase = "intro";
    player.inert = true;
    showStatus("");
    playButton.hidden = true;
    showDialog(dialog);
    if (!video.hasAttribute("src")) video.src = "/media/film.mp4";
    else if (video.error) video.load();

    await Promise.allSettled(
      intro.getAnimations().map((animation) => animation.finished),
    );
    if (signal.aborted || !dialog.open) return;
    dialog.dataset.phase = "player";
    player.inert = false;
    void play(signal);
  });

  playButton.addEventListener("click", () => {
    if (!attempt || attempt.signal.aborted) return;
    if (video.error) video.load();
    void play(attempt.signal);
  });

  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    attempt?.abort();
    video.pause();
    player.inert = true;
    delete dialog.dataset.phase;
    trigger.focus({ preventScroll: true });
  });
}
