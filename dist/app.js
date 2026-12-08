(function(){
  "use strict";
  var store = {
    get: function(k, d){ try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch(e){ return d; } },
    set: function(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  };

  /* ---------- 재생 ---------- */
  var audio = new Audio();
  audio.preload = "none";
  var rate = store.get("th-rate", 1);
  var current = null, queue = [], queueBtn = null;

  function setRate(r){
    rate = r; store.set("th-rate", r);
    document.querySelectorAll(".speed button").forEach(function(b){
      b.classList.toggle("on", parseFloat(b.dataset.rate) === r);
      b.setAttribute("aria-pressed", parseFloat(b.dataset.rate) === r ? "true" : "false");
    });
  }
  function clearPlaying(){
    if (current){ current.classList.remove("playing"); if (current.parentNode) current.parentNode.classList.remove("speaking"); }
    current = null;
  }
  /* 기기 태국어 음성(Web Speech API): 성조가 정확한 OS 음성(iOS Kanya 등) */
  var synth = window.speechSynthesis || null, thVoice = null;
  var voiceMode = store.get("th-voice", "device");
  function pickVoice(){
    if (!synth) return;
    var vs = synth.getVoices().filter(function(v){ return /^th([-_]|$)/i.test(v.lang); });
    vs.sort(function(a,b){ return (b.localService?1:0)-(a.localService?1:0); });
    thVoice = vs[0] || null;
    syncVoiceButtons();
  }
  function useDevice(){ return voiceMode === "device" && thVoice; }
  function syncVoiceButtons(){
    var dev = document.querySelector('.voice button[data-voice="device"]');
    if (dev){ dev.disabled = !thVoice; dev.title = thVoice ? ("기기 음성: " + thVoice.name) : "이 기기에는 태국어 음성이 없습니다"; }
    var eff = useDevice() ? "device" : "file";
    document.querySelectorAll(".voice button").forEach(function(b){
      b.classList.toggle("on", b.dataset.voice === eff);
      b.setAttribute("aria-pressed", b.dataset.voice === eff ? "true" : "false");
    });
  }
  if (synth){ pickVoice(); if ("onvoiceschanged" in synth) synth.onvoiceschanged = pickVoice; setTimeout(pickVoice, 800); }
  function textOf(btn){ var l = btn.getAttribute("aria-label") || ""; return l.replace(/^발음 듣기:\s*/, ""); }
  function stopAll(){ audio.pause(); if (synth) synth.cancel(); }
  function play(btn, onEnd){
    clearPlaying();
    current = btn;
    btn.classList.add("playing");
    btn.parentNode.classList.add("speaking");
    if (useDevice()){
      synth.cancel();
      var u = new SpeechSynthesisUtterance(textOf(btn));
      u.voice = thVoice; u.lang = thVoice.lang; u.rate = rate;
      u.onend = function(){ if (current === btn) clearPlaying(); if (onEnd) setTimeout(onEnd, 450); };
      u.onerror = function(){ if (current === btn) clearPlaying(); };
      synth.speak(u);
      return;
    }
    audio.src = "audio/" + btn.dataset.a + ".mp3";
    audio.playbackRate = rate;
    if ("preservesPitch" in audio) audio.preservesPitch = true;
    audio.onended = function(){ clearPlaying(); if (onEnd) setTimeout(onEnd, 450); };
    audio.onerror = function(){ btn.classList.add("err"); clearPlaying(); if (onEnd) onEnd(); };
    var p = audio.play();
    if (p && p.catch) p.catch(function(){});
  }
  function stopQueue(){
    queue = [];
    if (queueBtn){ queueBtn.classList.remove("on"); queueBtn.textContent = "▶ 표 전체 연속 듣기"; queueBtn = null; }
  }
  function next(){
    if (!queue.length){ stopQueue(); return; }
    var b = queue.shift();
    b.scrollIntoView({block:"nearest", behavior:"smooth"});
    play(b, next);
  }

  document.addEventListener("click", function(e){
    var b = e.target.closest(".play");
    if (b){
      e.preventDefault();
      if (current === b && (!audio.paused || (synth && synth.speaking))){ stopAll(); clearPlaying(); stopQueue(); return; }
      stopQueue(); play(b); return;
    }
    var all = e.target.closest(".play-all");
    if (all){
      if (queueBtn === all){ stopAll(); clearPlaying(); stopQueue(); return; }
      stopQueue();
      var wrap = all.nextElementSibling;
      // 각 행의 첫 번째 태국어(대개 '태국어' 열)만 차례로 재생
      var rows = wrap.querySelectorAll("tbody tr");
      rows.forEach(function(tr){
        var first = tr.querySelector(".play");
        if (first) queue.push(first);
      });
      queueBtn = all; all.classList.add("on"); all.textContent = "■ 연속 듣기 멈추기";
      next(); return;
    }
    var vb = e.target.closest(".voice button");
    if (vb){ if (vb.disabled) return; stopAll(); clearPlaying(); stopQueue(); voiceMode = vb.dataset.voice; store.set("th-voice", voiceMode); syncVoiceButtons(); return; }
    var sp = e.target.closest(".speed button");
    if (sp){ setRate(parseFloat(sp.dataset.rate)); audio.playbackRate = rate; return; }
    var ans = e.target.closest(".answer");
    if (ans && !ans.classList.contains("shown")){ ans.classList.add("shown"); return; }
  });
  document.addEventListener("keydown", function(e){
    var ans = e.target.closest && e.target.closest(".answer");
    if (ans && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); ans.classList.add("shown"); }
  });
  setRate(rate);

  /* ---------- 모바일 목차 ---------- */
  var menuBtn = document.getElementById("menuBtn");
  if (menuBtn) menuBtn.addEventListener("click", function(){
    var open = document.body.classList.toggle("nav-open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  document.getElementById("main").addEventListener("click", function(){ document.body.classList.remove("nav-open"); });
  var on = document.querySelector(".side-link.on");
  if (on && on.scrollIntoView) on.scrollIntoView({block:"center"});

  /* ---------- 진도 ---------- */
  var done = store.get("th-done", {});
  function paintDone(){
    document.querySelectorAll("[data-s]").forEach(function(a){ a.classList.toggle("done", !!done[a.dataset.s]); });
    document.querySelectorAll(".done-btn").forEach(function(b){
      var d = !!done[b.dataset.done];
      b.classList.toggle("on", d);
      b.textContent = d ? "✓ 완료한 회차 (다시 누르면 취소)" : "이 회차 완료로 표시";
    });
    document.querySelectorAll(".pc-bar").forEach(function(bar){
      var f = +bar.dataset.from, t = +bar.dataset.to, n = 0;
      for (var i = f; i <= t; i++) if (done[i]) n++;
      bar.firstElementChild.style.width = (n / (t - f + 1) * 100) + "%";
    });
    var cnt = Object.keys(done).filter(function(k){ return done[k]; }).length;
    var line = document.getElementById("progressLine");
    if (line) line.textContent = cnt ? ("완료한 회차: 78회 중 " + cnt + "회") : "";
    var resume = document.getElementById("resumeBtn");
    if (resume){
      var last = store.get("th-last", 0);
      if (last){ resume.href = "s" + String(last).padStart(2, "0") + ".html"; resume.textContent = "제" + last + "회 이어서 공부하기"; }
    }
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest(".done-btn");
    if (!b) return;
    var k = b.dataset.done;
    if (done[k]) delete done[k]; else done[k] = true;
    store.set("th-done", done); paintDone();
  });
  var sess = document.querySelector("[data-session]");
  if (sess) store.set("th-last", +sess.dataset.session);
  paintDone();
})();
