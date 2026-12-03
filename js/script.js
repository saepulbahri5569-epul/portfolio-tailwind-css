// Navbar Scroll
const navbarPill = document.getElementById("navbar-pill");
const toTop = document.querySelector("#to-top");

window.onscroll = function () {
  const scrolled = window.pageYOffset > 20;

  navbarPill.classList.toggle("navbar-scrolled", scrolled);
  toTop.classList.toggle("hidden", !scrolled);
  toTop.classList.toggle("flex", scrolled);
};

// Hamburger
const hamburger = document.querySelector("#hamburger");
const navMenu = document.querySelector("#nav-menu");

// Buka / tutup menu + ubah garis jadi silang
function setMenu(open) {
  navMenu.classList.toggle("hidden", !open);
  hamburger.classList.toggle("hamburger-active", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
}

function closeMenu() {
  setMenu(false);
}

hamburger.addEventListener("click", function () {
  const isClosed = navMenu.classList.contains("hidden");
  setMenu(isClosed);
});

// Tutup menu kalau layar dilebarkan ke ukuran desktop
window
  .matchMedia("(min-width: 1024px)")
  .addEventListener("change", function (e) {
    if (e.matches) closeMenu();
  });

// Klik di luar
window.addEventListener("click", function (e) {
  if (!e.target.closest("#hamburger") && !e.target.closest("#nav-menu")) {
    closeMenu();
  }
});

// Tutup setelah klik link
navMenu.querySelectorAll('a[href^="#"]').forEach(function (link) {
  link.addEventListener("click", closeMenu);
});

// Escape
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") closeMenu();
});

// Darkmode toggle
const darkToggle = document.getElementById("dark-toggle");

function applyTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.setAttribute(
    "data-theme",
    isDark ? "epul-dark" : "epul-light",
  );
  localStorage.setItem("theme", isDark ? "dark" : "light");
}

if (darkToggle) {
  darkToggle.checked = document.documentElement.classList.contains("dark");

  darkToggle.addEventListener("change", function () {
    applyTheme(this.checked);
  });
}

// Active Nav Link
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-link");

if (sections.length && navLinks.length) {
  const navObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        navLinks.forEach(function (link) {
          link.classList.toggle(
            "nav-link-active",
            link.getAttribute("href") === "#" + entry.target.id,
          );
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );

  sections.forEach(function (section) {
    navObserver.observe(section);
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

// Contact Form
// ------------------------------------------------------------
// PENGATURAN
// FORMSPREE_ID: kode di belakang /f/ pada endpoint Formspree.
//   Endpoint: https://formspree.io/f/xrpqnnyg  ->  FORMSPREE_ID = "xrpqnnyg"
// Kalau FORMSPREE_ID dikosongkan, form akan membuka WhatsApp
// dengan pesan yang sudah terisi otomatis.
const FORMSPREE_ID = "xrpqnnyg";
const WHATSAPP_NUMBER = "6287705034282"; // 0877... ditulis jadi 62877...
// ------------------------------------------------------------

const contactForm = document.getElementById("contact-form");

if (contactForm) {
  const submitBtn = document.getElementById("form-submit");
  const submitText = document.getElementById("form-submit-text");
  const spinner = document.getElementById("form-spinner");
  const alertBox = document.getElementById("form-alert");
  const alertText = document.getElementById("form-alert-text");
  const formNote = document.getElementById("form-note");

  const useFormspree = FORMSPREE_ID.trim() !== "";
  const buttonLabel = useFormspree ? "Kirim Pesan" : "Kirim lewat WhatsApp";

  submitText.textContent = buttonLabel;
  if (formNote) {
    formNote.textContent = useFormspree
      ? "Pesanmu akan langsung masuk ke email saya."
      : "WhatsApp akan terbuka dengan pesanmu, tinggal tekan kirim.";
  }

  const showAlert = function (type, message) {
    alertBox.classList.remove("hidden", "alert-success", "alert-error");
    alertBox.classList.add("alert-soft", "alert-" + type);
    alertText.textContent = message;
    alertBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const hideAlert = function () {
    alertBox.classList.add("hidden");
  };

  const setLoading = function (loading) {
    submitBtn.disabled = loading;
    spinner.classList.toggle("hidden", !loading);
    submitText.textContent = loading ? "Mengirim..." : buttonLabel;
  };

  // Tandai kolom yang ditolak Formspree (garis merah daisyUI)
  const FIELD_LABELS = { name: "Nama", email: "Email", message: "Pesan" };

  const markInvalid = function (fieldName) {
    const field = contactForm.elements[fieldName];
    if (!field || !field.classList) return null;
    field.setAttribute("aria-invalid", "true");
    field.classList.add(
      field.tagName === "TEXTAREA" ? "textarea-error" : "input-error",
    );
    return field;
  };

  const clearInvalid = function (field) {
    field.removeAttribute("aria-invalid");
    field.classList.remove("input-error", "textarea-error");
  };

  // Hapus tanda merah begitu kolomnya diperbaiki
  contactForm.addEventListener("input", function (e) {
    if (e.target.hasAttribute("aria-invalid")) clearInvalid(e.target);
  });

  // Ubah pesan error Formspree (bahasa Inggris) ke bahasa Indonesia
  const translateError = function (err) {
    if (err.code === "TYPE_EMAIL") return "format email tidak valid";
    if (err.code === "REQUIRED_FIELD_EMPTY") return "wajib diisi";
    if (err.code === "REQUIRED_FIELD_MISSING") return "wajib diisi";
    return err.message;
  };

  const showFormspreeErrors = function (errors) {
    let firstInvalid = null;

    const messages = errors.map(function (err) {
      if (!err.field) return translateError(err);
      const field = markInvalid(err.field);
      if (field && !firstInvalid) firstInvalid = field;
      return (
        (FIELD_LABELS[err.field] || err.field) + ": " + translateError(err)
      );
    });

    showAlert("error", messages.join(". "));
    if (firstInvalid) firstInvalid.focus();
  };

  const sendToWhatsApp = function (name, email, message) {
    const text = "Halo Epul, saya " + name + " (" + email + ").\n\n" + message;
    const url =
      "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);

    const waWindow = window.open(url, "_blank");
    if (waWindow) {
      waWindow.opener = null;
    } else {
      // Kalau tab baru diblokir browser, buka di tab yang sama
      window.location.href = url;
    }

    showAlert(
      "success",
      "WhatsApp sudah dibuka. Tekan kirim di sana supaya pesannya sampai ya.",
    );
  };

  const sendToFormspree = async function () {
    setLoading(true);

    try {
      const response = await fetch("https://formspree.io/f/" + FORMSPREE_ID, {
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
        if (data && data.errors && data.errors.length) {
          showFormspreeErrors(data.errors);
        } else {
          showAlert("error", "Gagal mengirim. Coba lagi beberapa saat.");
        }
      }
    } catch (error) {
      showAlert(
        "error",
        "Gagal terhubung. Periksa koneksi internetmu lalu coba lagi.",
      );
    } finally {
      setLoading(false);
    }
  };

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    hideAlert();
    contactForm.querySelectorAll("[aria-invalid]").forEach(clearInvalid);

    const data = new FormData(contactForm);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const message = String(data.get("message") || "").trim();

    // Kolom jebakan terisi berarti yang mengirim adalah bot
    if (data.get("_gotcha")) return;

    // Browser sudah mengecek kolom kosong & format email,
    // ini untuk isian yang cuma berisi spasi
    if (!name || !message) {
      showAlert("error", "Nama dan pesan tidak boleh kosong.");
      return;
    }

    if (useFormspree) {
      sendToFormspree();
    } else {
      sendToWhatsApp(name, email, message);
    }
  });
}
