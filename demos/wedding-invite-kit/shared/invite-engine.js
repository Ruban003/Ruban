/**
 * Shared Wedding Invite Engine (v1.0)
 * Powers countdown, config hydration, envelope reveal, music toggle, and WhatsApp RSVP.
 * Uses textContent everywhere to avoid XSS from user-edited config strings.
 */
(function () {
  "use strict";

  function getByPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : "";
    }, obj);
  }

  function hydrateFields(config) {
    var nodes = document.querySelectorAll("[data-field]");
    nodes.forEach(function (el) {
      var val = getByPath(config, el.getAttribute("data-field"));
      if (val !== undefined && val !== null) {
        el.textContent = String(val);
      }
    });

    var mapLink = document.getElementById("venue-map-link");
    if (mapLink && config.event && config.event.mapUrl) {
      mapLink.href = config.event.mapUrl;
    }

    if (config.couple && config.couple.partner1 && config.couple.partner2) {
      document.title = config.couple.partner1 + " & " + config.couple.partner2 + " — Wedding Invitation";
    }
  }

  function renderSchedule(config) {
    var container = document.getElementById("schedule-list");
    if (!container || !Array.isArray(config.schedule)) return;
    container.innerHTML = "";

    config.schedule.forEach(function (item, idx) {
      var card = document.createElement("article");
      card.className = "schedule-card";
      card.style.setProperty("--stagger", String(idx));

      var timeEl = document.createElement("p");
      timeEl.className = "schedule-time";
      timeEl.textContent = item.dateTime || "";

      var titleEl = document.createElement("h3");
      titleEl.className = "schedule-title";
      titleEl.textContent = item.title || "";

      var venueEl = document.createElement("p");
      venueEl.className = "schedule-venue";
      venueEl.textContent = item.venue || "";

      var descEl = document.createElement("p");
      descEl.className = "schedule-desc";
      descEl.textContent = item.description || "";

      card.appendChild(timeEl);
      card.appendChild(titleEl);
      card.appendChild(venueEl);
      card.appendChild(descEl);

      if (item.dressCode) {
        var dressEl = document.createElement("span");
        dressEl.className = "dress-pill";
        dressEl.textContent = "Dress Code: " + item.dressCode;
        card.appendChild(dressEl);
      }

      container.appendChild(card);
    });
  }

  function renderGallery(config) {
    var container = document.getElementById("gallery-grid");
    if (!container || !Array.isArray(config.gallery)) return;
    container.innerHTML = "";

    config.gallery.forEach(function (item, idx) {
      var figure = document.createElement("figure");
      figure.className = "gallery-card";

      if (item.imageUrl) {
        var img = document.createElement("img");
        img.src = item.imageUrl;
        img.alt = item.caption || "Wedding moment " + (idx + 1);
        img.loading = "lazy";
        figure.appendChild(img);
      } else {
        var placeholder = document.createElement("div");
        placeholder.className = "gallery-ornament";
        var num = document.createElement("span");
        num.className = "gallery-index";
        num.textContent = "0" + (idx + 1);
        var label = document.createElement("span");
        label.className = "gallery-placeholder-note";
        label.textContent = "Replace with your photo in config.js";
        placeholder.appendChild(num);
        placeholder.appendChild(label);
        figure.appendChild(placeholder);
      }

      var caption = document.createElement("figcaption");
      caption.textContent = item.caption || "";
      figure.appendChild(caption);

      container.appendChild(figure);
    });
  }

  function startCountdown(config) {
    var daysEl = document.getElementById("cd-days");
    var hoursEl = document.getElementById("cd-hours");
    var minsEl = document.getElementById("cd-mins");
    var secsEl = document.getElementById("cd-secs");
    var statusEl = document.getElementById("cd-status");
    if (!daysEl || !hoursEl || !minsEl || !secsEl || !config.event || !config.event.dateISO) return;

    var target = new Date(config.event.dateISO).getTime();
    if (isNaN(target)) return;

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function tick() {
      var now = Date.now();
      var diff = target - now;

      if (diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minsEl.textContent = "00";
        secsEl.textContent = "00";
        if (statusEl) {
          statusEl.textContent = "The celebration has arrived!";
        }
        return;
      }

      var totalSeconds = Math.floor(diff / 1000);
      var days = Math.floor(totalSeconds / 86400);
      var hours = Math.floor((totalSeconds % 86400) / 3600);
      var mins = Math.floor((totalSeconds % 3600) / 60);
      var secs = totalSeconds % 60;

      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(mins);
      secsEl.textContent = pad(secs);
    }

    tick();
    window.setInterval(tick, 1000);
  }

  function setupEnvelopeAndAudio(config) {
    var gate = document.getElementById("invite-gate");
    var openBtn = document.getElementById("open-invite-btn");
    var musicBtn = document.getElementById("music-toggle-btn");
    var audioEl = null;
    var isPlaying = false;

    if (config.music && config.music.enabled && config.music.audioUrl) {
      audioEl = new Audio(config.music.audioUrl);
      audioEl.loop = true;
      if (musicBtn) {
        musicBtn.hidden = false;
      }
    } else if (musicBtn) {
      musicBtn.hidden = true;
    }

    function updateMusicLabel() {
      if (!musicBtn) return;
      musicBtn.textContent = isPlaying ? "Pause Music" : "Play Music";
      musicBtn.setAttribute("aria-pressed", String(isPlaying));
    }

    if (musicBtn && audioEl) {
      musicBtn.addEventListener("click", function () {
        if (isPlaying) {
          audioEl.pause();
          isPlaying = false;
          updateMusicLabel();
        } else {
          audioEl.play().then(function () {
            isPlaying = true;
            updateMusicLabel();
          }).catch(function () {
            isPlaying = false;
            updateMusicLabel();
          });
        }
      });
    }

    if (gate && openBtn) {
      openBtn.addEventListener("click", function () {
        gate.classList.add("is-opened");
        document.body.classList.remove("gate-locked");
        if (audioEl && !isPlaying) {
          audioEl.play().then(function () {
            isPlaying = true;
            updateMusicLabel();
          }).catch(function () {});
        }
        window.setTimeout(function () {
          gate.setAttribute("aria-hidden", "true");
        }, 700);
      });
    }
  }

  function setupRsvpForm(config) {
    var form = document.getElementById("rsvp-form");
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nameInput = document.getElementById("rsvp-name");
      var statusInput = document.getElementById("rsvp-status");
      var guestsInput = document.getElementById("rsvp-guests");
      var noteInput = document.getElementById("rsvp-message");
      var feedbackEl = document.getElementById("rsvp-feedback");

      var guestName = nameInput ? nameInput.value.trim() : "";
      var attendance = statusInput ? statusInput.value : "Joyfully Attending";
      var guestsCount = guestsInput ? guestsInput.value : "1";
      var customNote = noteInput ? noteInput.value.trim() : "";

      if (!guestName) {
        if (feedbackEl) feedbackEl.textContent = "Please enter your name before sending RSVP.";
        return;
      }

      var coupleTitle = (config.couple && config.couple.monogram) ? config.couple.monogram : "the couple";
      var lines = [
        "Wedding RSVP for " + coupleTitle,
        "Name: " + guestName,
        "Response: " + attendance,
        "Guests: " + guestsCount
      ];
      if (customNote) {
        lines.push("Message: " + customNote);
      }

      var digits = (config.rsvp && config.rsvp.whatsappNumber)
        ? String(config.rsvp.whatsappNumber).replace(/\D/g, "")
        : "";

      if (!digits || /^910+$/.test(digits)) {
        if (feedbackEl) {
          feedbackEl.textContent = "RSVP preview ready! (Set your real WhatsApp number in config.js to send directly.)";
        }
        return;
      }

      var url = "https://wa.me/" + digits + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener,noreferrer");
      if (feedbackEl) {
        feedbackEl.textContent = "Opening WhatsApp with your pre-filled RSVP...";
      }
    });
  }

  function applyUrlOverrides(config) {
    if (!window.URLSearchParams) return config;
    var params = new URLSearchParams(window.location.search);
    var p1 = (params.get("p1") || "").trim();
    var p2 = (params.get("p2") || "").trim();
    var dateText = (params.get("date") || "").trim();
    var venue = (params.get("venue") || "").trim();
    if (!p1 && !p2 && !dateText && !venue) return config;

    var clone = JSON.parse(JSON.stringify(config));
    if (p1) clone.couple.partner1 = p1;
    if (p2) clone.couple.partner2 = p2;
    if (p1 || p2) {
      var a = clone.couple.partner1 || "A";
      var b = clone.couple.partner2 || "B";
      clone.couple.monogram = a.charAt(0).toUpperCase() + " & " + b.charAt(0).toUpperCase();
      clone.couple.hashtag = "#" + a.replace(/\s+/g, "") + "Weds" + b.replace(/\s+/g, "");
    }
    if (dateText) clone.event.displayDate = dateText;
    if (venue) clone.event.venueName = venue;
    return clone;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var config = window.WEDDING_CONFIG;
    if (!config) return;
    config = applyUrlOverrides(config);
    hydrateFields(config);
    renderSchedule(config);
    renderGallery(config);
    startCountdown(config);
    setupEnvelopeAndAudio(config);
    setupRsvpForm(config);
  });
})();
