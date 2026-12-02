// Navbar Fixed
window.onscroll = function () {
  const header = document.querySelector("header");
  const fixedNav = header.offsetTop;
  const toTop = document.querySelector("#to-top");

  if (window.pageYOffset > fixedNav) {
    header.classList.add("navbar-fixed");
    toTop.classList.remove("hidden");
    toTop.classList.add("flex");
  } else {
    header.classList.remove("navbar-fixed");
    toTop.classList.remove("flex");
    toTop.classList.add("hidden");
  }
};

// Hamburger
const hamburger = document.querySelector("#hamburger");
const navMenu = document.querySelector("#nav-menu");

hamburger.addEventListener("click", function () {
  hamburger.classList.toggle("hamburger-active");
  navMenu.classList.toggle("hidden");
  hamburger.setAttribute(
    "aria-expanded",
    hamburger.classList.contains("hamburger-active"),
  );
});

// Klik di luar hamburger
window.addEventListener("click", function (e) {
  if (!e.target.closest("#hamburger") && !e.target.closest("#nav-menu")) {
    hamburger.classList.remove("hamburger-active");
    navMenu.classList.add("hidden");
    hamburger.setAttribute("aria-expanded", "false");
  }
});

// Tutup menu setelah klik link
navMenu.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", function () {
    if (window.innerWidth < 1024) {
      hamburger.classList.remove("hamburger-active");
      navMenu.classList.add("hidden");
      hamburger.setAttribute("aria-expanded", "false");
    }
  });
});

// Darkmode toggle
const darkToggle = document.getElementById("dark-toggle");

if (darkToggle) {
  const savedTheme = localStorage.getItem("theme");
  const isDark = savedTheme === "dark";

  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.setAttribute(
    "data-theme",
    isDark ? "epul-dark" : "epul-light",
  );
  darkToggle.checked = isDark;

  darkToggle.addEventListener("change", function () {
    const isDark = this.checked;

    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "epul-dark" : "epul-light",
    );
    localStorage.setItem("theme", isDark ? "dark" : "light");
  });
}

// Typing Text
const typingText = document.getElementById("typing-text");

if (typingText) {
  const words = ["Web Developer", "Frontend Learner", "UI Enthusiast"];
  let wordIndex = 0;
  let charIndex = words[0].length;
  let deleting = true;

  const tick = function () {
    const word = words[wordIndex];

    if (deleting) {
      charIndex--;
      typingText.textContent = word.slice(0, charIndex);

      if (charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(tick, 400);
        return;
      }
      setTimeout(tick, 45);
    } else {
      charIndex++;
      typingText.textContent = words[wordIndex].slice(0, charIndex);

      if (charIndex === words[wordIndex].length) {
        deleting = true;
        setTimeout(tick, 1800);
        return;
      }
      setTimeout(tick, 90);
    }
  };

  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTimeout(tick, 1800);
  }
}

// Skill Tabs
const skillTabs = document.querySelectorAll("[data-skill-tab]");
const skillPanels = document.querySelectorAll("[data-skill-panel]");

skillTabs.forEach(function (tab) {
  tab.addEventListener("click", function () {
    const target = tab.dataset.skillTab;

    skillTabs.forEach(function (item) {
      item.classList.toggle("skill-tab-active", item === tab);
    });

    skillPanels.forEach(function (panel) {
      panel.classList.toggle("hidden", panel.dataset.skillPanel !== target);
    });
  });
});

// Active Nav Link
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

if (sections.length && navLinks.length) {
  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        navLinks.forEach(function (link) {
          const active = link.getAttribute("href") === "#" + entry.target.id;
          link.classList.toggle("text-primary", active);
          link.classList.toggle("font-semibold", active);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );

  sections.forEach(function (section) {
    navObserver.observe(section);
  });
}

// Contact Form
const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const submitBtn = document.getElementById("form-submit");
  const submitText = document.getElementById("form-submit-text");
  const spinner = document.getElementById("form-spinner");
  const alertBox = document.getElementById("form-alert");
  const alertText = document.getElementById("form-alert-text");

  const showAlert = function (type, message) {
    alertBox.classList.remove(
      "hidden",
      "alert-success",
      "alert-error",
      "alert-soft",
    );
    alertBox.classList.add("alert-soft", "alert-" + type);
    alertText.textContent = message;
  };

  const setLoading = function (loading) {
    submitBtn.disabled = loading;
    spinner.classList.toggle("hidden", !loading);
    submitText.textContent = loading ? "Mengirim..." : "Kirim Pesan";
  };

  contactForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (contactForm.action.includes("GANTI_ID_FORM_KAMU")) {
      showAlert("error", "Endpoint Formspree belum diisi. Cek bagian setup.");
      return;
    }

    setLoading(true);
    alertBox.classList.add("hidden");

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        showAlert(
          "success",
          "Pesan terkirim! Terima kasih, nanti aku balas ya.",
        );
        contactForm.reset();
      } else {
        const data = await response.json().catch(function () {
          return null;
        });
        const message =
          data && data.errors && data.errors.length
            ? data.errors
                .map(function (err) {
                  return err.message;
                })
                .join(", ")
            : "Gagal mengirim. Coba lagi beberapa saat.";
        showAlert("error", message);
      }
    } catch (error) {
      showAlert("error", "Tidak ada koneksi internet. Periksa jaringanmu.");
    } finally {
      setLoading(false);
    }
  });
}