/* PlayMove Therapy for Children — site behaviour */
(function () {
  "use strict";

  var DATA = window.PLAYMOVE_DATA || { founder: null, team: [] };

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2)
      .map(function (w) { return w[0].toUpperCase(); }).join("");
  }

  var AVATAR_CLASSES = ["a-yellow", "a-coral", "a-pink", "a-teal"];

  function photoOrAvatar(photo, name, altText, avatarClass) {
    if (photo) {
      var img = '<img class="' + (avatarClass ? "team-photo" : "founder-photo") + '" src="' +
        escapeHtml(photo) + '" alt="' + escapeHtml(altText) + '" loading="lazy">';
      return '<div class="' + (avatarClass ? "team-photo-frame" : "founder-frame") + '">' + img + "</div>";
    }
    var cls = avatarClass ? "team-avatar " + avatarClass : "founder-avatar";
    return '<div class="' + cls + '" role="img" aria-label="' + escapeHtml(altText) + '">' +
      escapeHtml(initials(name)) + "</div>";
  }

  /* ---- Founder card ---- */
  var founderCard = document.getElementById("founder-card");
  if (founderCard && DATA.founder) {
    var f = DATA.founder;
    var quals = (f.qualifications || []).map(function (q) {
      return "<li>" + escapeHtml(q) + "</li>";
    }).join("");
    founderCard.innerHTML =
      photoOrAvatar(f.photo, f.name, "Portrait of " + f.name) +
      "<h3 class='founder-name' id='founder-name'>" + escapeHtml(f.name) + "</h3>" +
      "<p class='founder-title'>" + escapeHtml(f.title) + "</p>" +
      "<ul class='founder-quals'>" + quals + "</ul>" +
      "<p class='founder-bio'>" + escapeHtml(f.bio) + "</p>";
  }

  /* ---- Team grid ---- */
  var teamGrid = document.getElementById("team-grid");
  if (teamGrid && DATA.team && DATA.team.length) {
    var videoCard =
      '<div class="team-card video-card reveal">' +
      '<div class="video-wrap">' +
      '<video autoplay muted loop playsinline preload="metadata" aria-label="Video: therapy in action at PlayMove">' +
      '<source src="therapist-video.mp4" type="video/mp4"></video>' +
      '<a class="video-ig" href="https://www.instagram.com/p/DYM3B0xAVYV/" target="_blank" rel="noopener" aria-label="Watch this video on Instagram">🎥 Watch on Instagram</a>' +
      "</div>" +
      "<h4 class='team-name'>Therapy in action</h4>" +
      "<p class='team-title-role'>A glimpse of a PlayMove session</p>" +
      "<span class='team-spec'>Follow @playm_ove for more</span>" +
      "</div>";
    teamGrid.innerHTML = videoCard + DATA.team.map(function (m, i) {
      var avatarClass = AVATAR_CLASSES[i % AVATAR_CLASSES.length];
      return (
        '<article class="team-card reveal" tabindex="0" role="button" aria-expanded="false">' +
        photoOrAvatar(m.photo, m.name, "Portrait of " + m.name, avatarClass) +
        "<h4 class='team-name'>" + escapeHtml(m.name) + "</h4>" +
        "<p class='team-title-role'>" + escapeHtml(m.title) + "</p>" +
        "<span class='team-spec'>" + escapeHtml(m.specialisation) + "</span>" +
        "<p class='team-bio'>" + escapeHtml(m.bio) + "</p>" +
        "<p class='team-hint'>Tap to read bio ↓</p>" +
        "</article>"
      );
    }).join("");

    teamGrid.addEventListener("click", function (e) {
      var card = e.target.closest(".team-card");
      if (!card) return;
      var open = card.classList.toggle("open");
      card.setAttribute("aria-expanded", open ? "true" : "false");
    });
    teamGrid.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " ") return;
      var card = e.target.closest(".team-card");
      if (!card) return;
      e.preventDefault();
      var open = card.classList.toggle("open");
      card.setAttribute("aria-expanded", open ? "true" : "false");
    });
  } else if (document.getElementById("team-block")) {
    document.getElementById("team-block").style.display = "none";
  }

  /* ---- Mobile nav ---- */
  var toggle = document.getElementById("nav-toggle");
  var links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---- Nav shadow + scroll-spy ---- */
  var nav = document.querySelector(".nav");
  var sections = [].slice.call(document.querySelectorAll("main section[id]"));
  var navAnchors = [].slice.call(links ? links.querySelectorAll("a:not(.btn)") : []);

  function onScroll() {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 8);
    var current = "";
    var pos = window.scrollY + 120;
    sections.forEach(function (s) {
      if (s.offsetTop <= pos) current = s.id;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- Reveal on scroll ---- */
  var reveals = [].slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- Contact form (local validation; connect to your endpoint) ---- */
  var form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = document.getElementById("form-status");
      var valid = true;
      ["f-name", "f-email", "f-topic", "f-msg"].forEach(function (id) {
        var el = document.getElementById(id);
        var bad = !el.value || (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value));
        el.classList.toggle("invalid", bad);
        if (bad) valid = false;
      });
      if (!valid) {
        status.textContent = "Please fill in the highlighted fields.";
        status.classList.add("error");
        return;
      }
      status.classList.remove("error");
      status.textContent = "Thank you! Your enquiry has been noted. (Demo mode — connect this form to your email endpoint before launch.)";
      form.reset();
    });
  }

  /* ---- Footer year ---- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
