(() => {
  "use strict";
  const get = (id) => document.getElementById("sot-" + id);
  const setup = get("setup"), play = get("play"), end = get("end");
  const action = get("action"), hint = get("hint"), count = get("players");
  const targetDisplay = get("target"), winner = get("winner"), results = get("results");
  const targets = [6, 4, 7, 5, 8];
  let round = 0, target = targets[0], players = 3, phase = "setup", start = 0, lastStop = -Infinity, times = [], scores = [];
  const seconds = (cs) => (cs / 100).toFixed(2);
  function screen(active) {
    for (const el of [setup, play, end]) el.hidden = el !== active;
  }
  function ready(message) {
    phase = "ready";
    get("turn").textContent = "ผู้เล่น " + (times.length + 1) + " / " + players;
    hint.textContent = message;
    action.textContent = "กดเริ่มจับเวลา";
    action.focus();
  }
  function newRound() {
    times = [];
    target = targets[round % targets.length];
    targetDisplay.textContent = target;
    screen(play);
    ready("ส่งเครื่องให้ผู้เล่นคนแรก แล้วกดเมื่อพร้อม");
  }
  function showResults() {
    phase = "results";
    const errors = times.map((time) => Math.abs(target * 100 - time));
    const closest = Math.min(...errors);
    const winners = errors.flatMap((error, i) => error === closest ? [i + 1] : []);
    winner.textContent = winners.length === 1
      ? "ผู้เล่น " + winners[0] + " ชนะ!"
      : "เสมอกัน: ผู้เล่น " + winners.join(", ");
    for (const player of winners) scores[player - 1] += 1;
    results.replaceChildren(...times.map((time, i) => {
      const row = document.createElement("li");
      if (errors[i] === closest) row.className = "sot-best";
      row.textContent = "ผู้เล่น " + (i + 1) + ": " + seconds(time) +
        " วิ (ห่าง " + seconds(errors[i]) + " วิ)" + (errors[i] === closest ? " ★" : "") + " · สะสม " + scores[i] + " แต้ม";
      return row;
    }));
    screen(end);
    winner.focus();
  }
  get("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (phase !== "setup") return;
    const n = Number(count.value);
    if (!Number.isInteger(n) || n < 2 || n > 8) return;
    players = n;
    scores = Array(n).fill(0);
    newRound();
  });
  action.addEventListener("click", () => {
    if (phase === "ready") {
      // กันการแตะซ้ำตอนส่งเครื่องให้คนถัดไป
      if (performance.now() - lastStop < 300) return;
      phase = "running";
      start = performance.now();
      hint.textContent = "กำลังจับเวลา นับในใจแล้วกดหยุด";
      action.textContent = "หยุด!";
    } else if (phase === "running") {
      const elapsed = performance.now() - start;
      if (elapsed < 280) return;
      lastStop = performance.now();
      times.push(Math.round(elapsed / 10));
      if (times.length === players) showResults();
      else ready("บันทึกแล้ว ยังไม่เฉลย ส่งเครื่องให้คนถัดไป");
    }
  });
  action.addEventListener("keydown", (event) => {
    if (event.repeat && (event.key === " " || event.key === "Enter")) event.preventDefault();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && phase === "running") {
      ready("ออกจากหน้านี้ระหว่างจับเวลา ตานี้กดเริ่มใหม่ได้เลย");
    }
  });
  get("replay").addEventListener("click", () => {
    if (phase !== "results") return;
    round += 1;
    newRound();
  });
  get("reset").addEventListener("click", () => {
    if (phase !== "results") return;
    phase = "setup";
    round = 0;
    targetDisplay.textContent = targets[0];
    screen(setup);
    count.focus();
  });
})();
