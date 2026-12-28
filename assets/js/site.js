(function () {
  var header = document.querySelector("[data-header]");
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Menu";
    document.body.classList.remove("nav-open");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
      document.body.classList.toggle("nav-open", open);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  var consoleRoot = document.querySelector("[data-console]");
  if (consoleRoot) {
    var tabs = Array.prototype.slice.call(consoleRoot.querySelectorAll("[data-view]"));
    var views = Array.prototype.slice.call(consoleRoot.querySelectorAll(".view"));

    function activate(id) {
      var found = false;
      tabs.forEach(function (tab) {
        var on = tab.getAttribute("data-view") === id;
        if (on) found = true;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });
      if (!found) return false;
      views.forEach(function (view) {
        var on = view.id === "view-" + id;
        view.classList.toggle("is-active", on);
        if (on) view.removeAttribute("hidden");
        else view.setAttribute("hidden", "");
      });
      return true;
    }

    consoleRoot.classList.add("is-enhanced");
    var initial = "monitor";
    if (location.hash.indexOf("#view-") === 0) {
      initial = location.hash.slice(6);
    }
    if (!activate(initial)) activate("monitor");

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activate(tab.getAttribute("data-view"));
      });
      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (!next) return;
        event.preventDefault();
        activate(next.getAttribute("data-view"));
        next.focus();
      });
    });

    document.querySelectorAll('a[href^="#view-"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var id = link.getAttribute("href").slice(6);
        if (!activate(id)) return;
        event.preventDefault();
        var glimpse = document.getElementById("glimpse");
        if (glimpse) glimpse.scrollIntoView({ behavior: "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", "#view-" + id);
      });
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var value = button.getAttribute("data-copy");
      var previous = button.textContent;
      function done() {
        button.textContent = "Copied";
        window.setTimeout(function () {
          button.textContent = previous;
        }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(function () {
          window.location.href = "mailto:" + value;
        });
      } else {
        window.location.href = "mailto:" + value;
      }
    });
  });

  var form = document.querySelector("[data-contact-form]");
  if (form) {
    var interestInputs = form.querySelectorAll('input[name="interest"]');
    var note = document.querySelector("[data-intent-note]");
    var params = new URLSearchParams(window.location.search);
    var wanted = params.get("interest");
    var labels = {
      agents: "Doctor Agents",
      platform: "Platform",
      services: "Consulting",
      general: "Not sure yet"
    };
    if (wanted && labels[wanted]) {
      interestInputs.forEach(function (input) {
        input.checked = input.value === labels[wanted];
      });
      if (note) {
        note.hidden = false;
        note.textContent = "This note will be marked as " + labels[wanted] + ".";
      }
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var error = form.querySelector("[data-form-error]");
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var company = form.company.value.trim();
      var cloud = form.cloud.value;
      var message = form.message.value.trim();
      var interest = "Not sure yet";
      interestInputs.forEach(function (input) {
        if (input.checked) interest = input.value;
      });

      var problems = [];
      if (!name) problems.push("Add your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push("That email does not look complete.");
      if (!message) problems.push("Add a short note so we know what you need.");

      if (problems.length) {
        error.classList.add("is-on");
        error.textContent = problems.join(" ");
        var firstInvalid = !name ? form.name : (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? form.email : form.message);
        firstInvalid.focus();
        return;
      }

      error.classList.remove("is-on");
      var status = form.querySelector("[data-form-status]");
      if (status) status.hidden = false;
      var subject = "Doctor DevOps — " + interest + (company ? " — " + company : " — " + name);
      var body = [
        "Name: " + name,
        "Email: " + email,
        "Company: " + (company || "—"),
        "Cloud: " + (cloud || "—"),
        "Interest: " + interest,
        "",
        message
      ].join("\n");

      window.location.href = "mailto:contact@drdevops.net?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });
  }
})();
