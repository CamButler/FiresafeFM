(function () {
  "use strict";

  /* ---- Mobile nav toggle ---- */
  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.querySelector(".main-nav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---- Mega-menu tap-toggle on mobile ---- */
  document.querySelectorAll(".has-dropdown > a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (window.matchMedia("(max-width:960px)").matches) {
        e.preventDefault();
        var li = a.parentElement;
        var wasOpen = li.classList.contains("open");
        document.querySelectorAll(".has-dropdown.open").forEach(function (el) { el.classList.remove("open"); });
        if (!wasOpen) li.classList.add("open");
      }
    });
  });

  /* ---- Dimmed backdrop behind an open mega-menu (desktop hover + mobile
     tap), so the dropdown reads as a deliberate overlay rather than a
     layout glitch. ---- */
  var dropdownItems = document.querySelectorAll(".has-dropdown");
  var navBackdrop = document.querySelector(".nav-backdrop");
  if (dropdownItems.length && navBackdrop) {
    dropdownItems.forEach(function (li) {
      li.addEventListener("mouseenter", function () {
        if (!window.matchMedia("(max-width:960px)").matches) document.body.classList.add("dropdown-open");
      });
      li.addEventListener("mouseleave", function () {
        if (!window.matchMedia("(max-width:960px)").matches) document.body.classList.remove("dropdown-open");
      });
    });
    var mo = new MutationObserver(function () {
      var anyOpen = document.querySelector(".has-dropdown.open");
      document.body.classList.toggle("dropdown-open", !!anyOpen);
    });
    dropdownItems.forEach(function (li) { mo.observe(li, { attributes: true, attributeFilter: ["class"] }); });
    navBackdrop.addEventListener("click", function () {
      document.querySelectorAll(".has-dropdown.open").forEach(function (el) { el.classList.remove("open"); });
      document.body.classList.remove("dropdown-open");
    });
  }

  /* ---- FAQ accordion ---- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    if (!q) return;
    q.addEventListener("click", function () {
      var wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item.open").forEach(function (el) {
        el.classList.remove("open");
        el.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---- Site inspection request: 4-step enquiry ---- */
  var form = document.getElementById("inspection-form");
  if (form) {
    var panels = [].slice.call(form.querySelectorAll(".wiz-panel"));
    var stepLis = [].slice.call(document.querySelectorAll(".wiz-steps li"));
    var stepNames = ["Services", "Your site", "Timing & access", "Contact details"];
    var btnBack = document.getElementById("wiz-back"), btnNext = document.getElementById("wiz-next"), btnSend = document.getElementById("wiz-send");
    var statusEl = document.getElementById("form-status");
    var sideNext = document.getElementById("side-next"), sideSum = document.getElementById("side-summary");
    var cur = 1;

    function $(id) { return document.getElementById(id); }
    function val(id) { var el = $(id); return el ? el.value.trim() : ""; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function selectedServices() {
      return [].slice.call(form.querySelectorAll('input[name="services"]:checked')).map(function (c) { return c.value; });
    }
    function extractionSelected() {
      return !!form.querySelector('input[name="services"][data-ext="1"]:checked');
    }

    function setError(key, msg) {
      var e = $("err-" + key);
      if (e) e.textContent = msg || "";
      var f = $(key);
      if (f) { if (msg) f.setAttribute("aria-invalid", "true"); else f.removeAttribute("aria-invalid"); }
    }
    function clearErrors() {
      [].slice.call(form.querySelectorAll(".field-err")).forEach(function (e) { e.textContent = ""; });
      [].slice.call(form.querySelectorAll("[aria-invalid]")).forEach(function (e) { e.removeAttribute("aria-invalid"); });
    }

    function summaryHtml() {
      var s = selectedServices();
      var lines = [];
      if (s.length) lines.push(s.join(", "));
      var site = [val("premises"), val("postcode").toUpperCase(), val("sites")].filter(Boolean).join(" • ");
      if (site) lines.push(site);
      var t = [val("when"), val("access")].filter(Boolean).join(" • ");
      if (t) lines.push(t);
      if (!lines.length) return "<p>No answers yet.</p>";
      return lines.map(function (l) { return "<p>" + esc(l) + "</p>"; }).join("");
    }
    function refreshSummary() {
      $("summary-body").innerHTML = summaryHtml();
      $("summary-inline").innerHTML = "<h3>Your enquiry</h3>" + summaryHtml();
    }

    function show(n, focus) {
      cur = n;
      panels.forEach(function (p) { p.hidden = Number(p.getAttribute("data-panel")) !== n; });
      stepLis.forEach(function (li) {
        var k = Number(li.getAttribute("data-step"));
        li.classList.toggle("current", k === n);
        li.classList.toggle("done", k < n);
        if (k === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      $("wiz-mobile-step").innerHTML = "<b>Step " + n + " of 4</b> / " + esc(stepNames[n - 1]) +
        '<span class="bars">' + [1, 2, 3, 4].map(function (k) { return '<i class="' + (k <= n ? "on" : "") + '"></i>'; }).join("") + "</span>";
      btnBack.hidden = n === 1;
      var nl = btnNext.firstChild; if (nl && nl.nodeType === 3) nl.nodeValue = (n === 3 ? "Continue to contact details " : "Continue ");
      btnNext.hidden = n === 4;
      btnSend.hidden = n !== 4;
      btnNext.firstChild.nodeValue = n === 3 ? "Continue to contact details " : "Continue ";
      // Conditional questions
      $("lastclean-wrap").hidden = !extractionSelected();
      var multi = val("sites") && val("sites") !== "1 site";
      $("other-postcodes-wrap").hidden = !multi;
      sideNext.hidden = n === 4;
      sideSum.hidden = n !== 4;
      if (n === 4) refreshSummary();
      statusEl.textContent = ""; statusEl.className = "form-status";
      if (focus !== false) {
        var h = panels[n - 1].querySelector("h2");
        if (h) { h.focus({ preventScroll: true }); }
        var card = $("wizard");
        if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function validate(n) {
      clearErrors();
      var errs = []; // [fieldKey, message]
      if (n === 1 && !selectedServices().length) errs.push(["services", "Select at least one service, or choose “Other / I’m not sure”."]);
      if (n === 2) {
        if (!val("premises")) errs.push(["premises", "Select your premises type."]);
        var pc = val("postcode");
        if (!pc) errs.push(["postcode", "Enter the main site postcode."]);
        else if (!/^[A-Za-z]{1,2}[0-9][A-Za-z0-9]?\s*[0-9][A-Za-z]{2}$/.test(pc)) errs.push(["postcode", "Enter a valid UK postcode, for example WD24 5HR."]);
        if (!val("sites")) errs.push(["sites", "Select how many sites."]);
      }
      if (n === 3) {
        if (!val("when")) errs.push(["when", "Select when the work is needed."]);
        if (!val("access")) errs.push(["access", "Select a preferred access time."]);
      }
      if (n === 4) {
        var em = val("email"), ph = val("telephone");
        if (!val("name")) errs.push(["name", "Enter your full name."]);
        if (!em && !ph) errs.push(["contact", "Enter an email address or a phone number."]);
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) errs.push(["email", "Enter a valid email address."]);
        if (ph && !/^[0-9()+\s-]{7,20}$/.test(ph)) errs.push(["telephone", "Enter a valid phone number."]);
      }
      errs.forEach(function (e) { setError(e[0], e[1]); });
      if (errs.length) {
        var first = errs[0][0];
        var target = $(first) || (first === "services" ? form.querySelector('input[name="services"]') : null) ||
          (first === "contact" ? $("email") : null);
        if (target) target.focus();
        return false;
      }
      return true;
    }

    form.addEventListener("input", function (e) {
      var t = e.target, id = t.id || "";
      if (t.name === "services") setError("services", "");
      if (id) setError(id, "");
      if (id === "email" || id === "telephone") setError("contact", "");
    });
    btnNext.addEventListener("click", function () { if (validate(cur)) show(cur + 1); });
    btnBack.addEventListener("click", function () { clearErrors(); show(cur - 1); });
    $("edit-req").addEventListener("click", function (e) { e.preventDefault(); clearErrors(); show(1); });
    form.addEventListener("change", function () {
      if (cur === 1) { /* conditional question follows the choices */ }
      if (cur === 2) $("other-postcodes-wrap").hidden = !(val("sites") && val("sites") !== "1 site");
      [].slice.call(form.querySelectorAll(".field-err")).forEach(function (e) { if (e.textContent && cur !== 4) e.textContent = ""; });
    });
    // "Other / not sure" can be used alone; no other rules needed. Enter key moves on rather than submitting early.
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && cur !== 4) { e.preventDefault(); btnNext.click(); }
    });

    function composeDescription() {
      var parts = [];
      parts.push("Services: " + selectedServices().join("; "));
      parts.push("Premises: " + val("premises") + " | Sites: " + val("sites") + (val("size") ? " | Size: " + val("size") : ""));
      if (val("otherPostcodes")) parts.push("Other site postcodes: " + val("otherPostcodes"));
      parts.push("Needed: " + val("when") + " | Access: " + val("access"));
      if (!$("lastclean-wrap").hidden && val("lastclean")) parts.push("Last cleaned: " + val("lastclean"));
      if (val("areas")) parts.push("Areas/equipment: " + val("areas"));
      if (val("notes")) parts.push("Notes: " + val("notes"));
      return parts.join("\n");
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(4)) return;
      if (form.company_website && form.company_website.value) { finish(); return; } // honeypot
      var fd = new FormData();
      fd.set("name", val("name"));
      fd.set("company", val("company"));
      if (val("email")) fd.set("email", val("email"));
      if (val("telephone")) fd.set("telephone", val("telephone"));
      fd.set("postcode", val("postcode").toUpperCase());
      fd.set("service", selectedServices().join("; "));
      fd.set("premises", val("premises")); fd.set("sites", val("sites")); fd.set("size", val("size"));
      fd.set("whenNeeded", val("when")); fd.set("access", val("access"));
      if (!$("lastclean-wrap").hidden) fd.set("lastClean", val("lastclean"));
      fd.set("areas", val("areas")); fd.set("notes", val("notes")); fd.set("otherPostcodes", val("otherPostcodes"));
      fd.set("description", composeDescription());
      var endpoint = form.getAttribute("data-endpoint") || "/api/inspection-request";
      var orig = btnSend.innerHTML;
      btnSend.disabled = true; btnSend.textContent = "Sending…";
      statusEl.textContent = ""; statusEl.className = "form-status";
      fetch(endpoint, { method: "POST", body: fd })
        .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
        .then(function (r) {
          if (r.ok) { finish(); }
          else { fail((r.data && r.data.error) || "Something went wrong."); }
        })
        .catch(function () { fail("We couldn’t send your enquiry."); })
        .finally(function () { btnSend.disabled = false; btnSend.innerHTML = orig; });
    });

    function fail(msg) {
      // Keep every answer; offer a retry (the Send button) and the direct contact details.
      statusEl.className = "form-status err";
      statusEl.innerHTML = esc(msg) + " Your answers are kept – press <b>Send enquiry</b> to try again, or call <a href=\"tel:07427606008\">07427 606 008</a>.";
    }
    function finish() {
      form.hidden = true;
      document.querySelector(".wiz-steps").hidden = true;
      $("wiz-mobile-step").hidden = true;
      $("wiz-done").hidden = false;
      sideNext.hidden = false; sideSum.hidden = true;
      var d = document.querySelector(".done-box"); if (d) d.focus();
      $("wizard").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    show(1, false);
  }

  /* ---- Our Work filter chips ---- */
  var chips = document.querySelectorAll(".chip[data-filter]");
  if (chips.length) {
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var f = chip.getAttribute("data-filter");
        chips.forEach(function (c) { c.classList.toggle("active", c === chip); });
        document.querySelectorAll(".work-card").forEach(function (card) {
          card.hidden = !(f === "all" || card.getAttribute("data-cat") === f);
        });
      });
    });
  }

  /* ---- Scroll reveal ---- */
  var revealEls = document.querySelectorAll(".reveal, .reveal-stagger");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }
})();
