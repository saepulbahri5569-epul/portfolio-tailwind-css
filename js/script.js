(function () {
  "use strict";

  // Utilitas
  const $ = (selector, scope) => (scope || document).querySelector(selector);
  const $$ = (selector, scope) =>
    Array.from((scope || document).querySelectorAll(selector));

  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const desktopQuery = window.matchMedia("(min-width: 1024px)");
  const canAnimate = () => !reduceMotion.matches;

  const storage = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch (e) {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (e) {}
    },
  };

  // Toast
  const toast = $("#toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add("hidden"), 2400);
  }

  // Scroll Reveal
  const revealItems = $$("[data-reveal]");

  if ("IntersectionObserver" in window && canAnimate()) {
    root.classList.add("reveal-ready");

    const revealObserver = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.style.setProperty("--rd", order * 90 + "ms");
          entry.target.classList.add("is-revealed");
          revealObserver.unobserve(entry.target);
          order++;
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Navbar Scroll, progress, kembali ke atas
  const header = $("#site-header");
  const navbarPill = $("#navbar-pill");
  const toTop = $("#to-top");
  const toTopProgress = $("#to-top-progress");
  const progressBar = $("#scroll-progress");
  const parallaxPhotos = $$("[data-depth-scroll]");

  let lastY = window.scrollY;
  let headerLockUntil = 0;
  let scrollTicking = false;

  function isMenuOpen() {
    return navMenu && !navMenu.classList.contains("hidden");
  }

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? Math.min(y / max, 1) : 0;
    const scrolled = y > 20;

    navbarPill.classList.toggle("navbar-scrolled", scrolled);
    toTop.classList.toggle("is-visible", y > 400);
    if (toTopProgress)
      toTopProgress.style.strokeDashoffset = 100 - progress * 100;
    if (progressBar) progressBar.style.transform = "scaleX(" + progress + ")";

    // Sembunyikan header saat menggulir ke bawah, tampilkan saat ke atas
    const goingDown = y > lastY;
    const locked = Date.now() < headerLockUntil;
    if (!isMenuOpen() && !locked && Math.abs(y - lastY) > 4) {
      header.classList.toggle("is-hidden", goingDown && y > 480);
    }
    if (y < 80) header.classList.remove("is-hidden");
    lastY = y;

    // Paralaks foto Tentang
    if (canAnimate()) {
      const vh = window.innerHeight;
      parallaxPhotos.forEach((photo) => {
        const rect = photo.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) return;
        const factor = parseFloat(photo.dataset.depthScroll) || 0;
        const offset = (rect.top + rect.height / 2 - vh / 2) * factor;
        photo.style.setProperty("--shift", offset.toFixed(1) + "px");
      });
    }

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(onScroll);
    },
    { passive: true },
  );

  // Header tetap terlihat sesaat setelah klik link internal
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[href^="#"]')) headerLockUntil = Date.now() + 1200;
  });

  // Hamburger
  const hamburger = $("#hamburger");
  const navMenu = $("#nav-menu");

  // Buka / tutup menu + ubah garis jadi silang
  function setMenu(open) {
    navMenu.classList.toggle("hidden", !open);
    hamburger.classList.toggle("hamburger-active", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    if (open) header.classList.remove("is-hidden");
  }

  function closeMenu() {
    if (isMenuOpen()) setMenu(false);
  }

  hamburger.addEventListener("click", () => setMenu(!isMenuOpen()));

  // Tutup menu kalau layar dilebarkan ke ukuran desktop
  desktopQuery.addEventListener("change", (e) => {
    if (e.matches) closeMenu();
    moveNavIndicator();
  });

  // Klik di luar
  window.addEventListener("click", (e) => {
    if (!e.target.closest("#hamburger") && !e.target.closest("#nav-menu")) {
      closeMenu();
    }
  });

  // Tutup setelah klik link
  $$('a[href^="#"]', navMenu).forEach((link) =>
    link.addEventListener("click", closeMenu),
  );

  // Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !isMenuOpen()) return;
    closeMenu();
    hamburger.focus();
  });

  // Darkmode toggle
  const darkToggle = $("#dark-toggle");
  const themeColor = $('meta[name="theme-color"]');
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  function applyTheme(isDark, save) {
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", isDark ? "epul-dark" : "epul-light");
    if (themeColor)
      themeColor.setAttribute("content", isDark ? "#05060d" : "#ebebe5");
    if (darkToggle) darkToggle.checked = isDark;
    if (save) storage.set("theme", isDark ? "dark" : "light");
  }

  // Transisi melingkar dari posisi tombol (jika browser mendukung)
  function switchTheme(isDark) {
    if (!document.startViewTransition || !canAnimate()) {
      applyTheme(isDark, true);
      return;
    }

    const rect = darkToggle.parentElement.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(() =>
      applyTheme(isDark, true),
    );
    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              "circle(0px at " + x + "px " + y + "px)",
              "circle(" + radius + "px at " + x + "px " + y + "px)",
            ],
          },
          {
            duration: 650,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            pseudoElement: "::view-transition-new(root)",
          },
        );
      })
      .catch(() => {});
  }

  if (darkToggle) {
    applyTheme(root.classList.contains("dark"), false);

    darkToggle.addEventListener("change", function () {
      switchTheme(this.checked);
    });

    // Ikuti tema sistem selama pengguna belum memilih sendiri
    systemDark.addEventListener("change", (e) => {
      if (!storage.get("theme")) applyTheme(e.matches, false);
    });
  }

  // Active Nav Link + indikator geser
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-link");
  const navPill = $("#nav-pill");
  const navIndicator = navPill ? $(".nav-indicator", navPill) : null;

  function placeIndicator(indicator, target) {
    indicator.style.setProperty("--x", target.offsetLeft + "px");
    indicator.style.setProperty("--w", target.offsetWidth + "px");
  }

  function moveNavIndicator(target) {
    if (!navIndicator || !desktopQuery.matches) return;
    const active = target || $(".nav-link-active", navPill);
    navPill.classList.toggle("is-empty", !active);
    if (active) placeIndicator(navIndicator, active);
    requestAnimationFrame(() => navPill.classList.add("is-ready"));
  }

  if (sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          navLinks.forEach((link) => {
            link.classList.toggle(
              "nav-link-active",
              link.getAttribute("href") === "#" + entry.target.id,
            );
          });
          moveNavIndicator();
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  if (navPill) {
    $$(".nav-link", navPill).forEach((link) => {
      link.addEventListener("mouseenter", () => moveNavIndicator(link));
      link.addEventListener("focus", () => moveNavIndicator(link));
    });
    navPill.addEventListener("mouseleave", () => moveNavIndicator());
    moveNavIndicator();
  }

  // Typing Text
  const typingText = $("#typing-text");

  if (typingText) {
    const words = [
      "Web Developer",
      "Ketua OSIS",
      "Frontend Learner",
      "UI Enthusiast",
    ];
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

    if (canAnimate()) setTimeout(tick, 2600);
  }

  // Skill Tabs (pola tablist WAI-ARIA)
  const skillTabs = $$("[data-skill-tab]");
  const skillPanels = $$("[data-skill-panel]");
  const segmented = $(".segmented");
  const segmentedIndicator = segmented
    ? $(".segmented-indicator", segmented)
    : null;

  function moveSegmented() {
    const active = $(".skill-tab-active", segmented);
    if (!segmentedIndicator || !active) return;
    placeIndicator(segmentedIndicator, active);
    requestAnimationFrame(() => segmented.classList.add("is-ready"));
  }

  function selectTab(tab, focus) {
    const target = tab.dataset.skillTab;

    skillTabs.forEach((item) => {
      const selected = item === tab;
      item.classList.toggle("skill-tab-active", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
    });

    skillPanels.forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.skillPanel !== target);
    });

    if (focus) tab.focus();
    moveSegmented();
  }

  skillTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab, false));
    tab.addEventListener("keydown", (e) => {
      const keys = {
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: skillTabs.length - 1,
      };
      if (!(e.key in keys)) return;
      e.preventDefault();
      const next = (keys[e.key] + skillTabs.length) % skillTabs.length;
      selectTab(skillTabs[next], true);
    });
  });

  if (segmented) {
    moveSegmented();
    window.addEventListener("resize", () => {
      moveSegmented();
      moveNavIndicator();
    });
    // Posisi ulang setelah font selesai dimuat (lebar teks berubah)
    if (document.fonts) {
      document.fonts.ready.then(() => {
        moveSegmented();
        moveNavIndicator();
      });
    }
  }

  // Efek pointer (hanya mouse/trackpad, tidak saat reduced motion)
  if (finePointer.matches && canAnimate()) {
    const hero = $("#home");
    const heroBg = $(".hero-bg");

    // Sorotan + paralaks hero
    $$("[data-depth]").forEach((el) =>
      el.style.setProperty("--d", el.dataset.depth),
    );

    if (hero) {
      hero.addEventListener("pointermove", (e) => {
        const rect = hero.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        hero.style.setProperty("--px", (nx * 2).toFixed(3));
        hero.style.setProperty("--py", (ny * 2).toFixed(3));
        if (heroBg) {
          heroBg.style.setProperty("--sx", e.clientX - rect.left + "px");
          heroBg.style.setProperty("--sy", e.clientY - rect.top + "px");
          heroBg.style.setProperty("--spot", "1");
        }
      });

      hero.addEventListener("pointerleave", () => {
        hero.style.setProperty("--px", "0");
        hero.style.setProperty("--py", "0");
        if (heroBg) heroBg.style.setProperty("--spot", "0");
      });
    }

    // Kartu foto miring 3D
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.classList.add("is-tilting");
        card.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((x - 0.5) * 14).toFixed(2) + "deg");
        card.style.setProperty("--lift", "-6px");
        card.style.setProperty("--gx", x * 100 + "%");
        card.style.setProperty("--gy", y * 100 + "%");
      });

      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        ["--rx", "--ry", "--lift"].forEach((prop) =>
          card.style.removeProperty(prop),
        );
      });
    });

    // Tombol magnetik
    $$("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        btn.style.setProperty("--mx", (dx * 0.2).toFixed(1) + "px");
        btn.style.setProperty("--my", (dy * 0.3).toFixed(1) + "px");
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--mx", "0px");
        btn.style.setProperty("--my", "0px");
      });
    });

    // Sorotan kursor di kartu
    $$(".skill-card, .post-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  // Filter Portofolio
  const filterChips = $$("[data-filter]");
  const workCards = $$(".work-card[data-category]");
  const workEmpty = $("#work-empty");

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.dataset.filter;
      let shown = 0;

      filterChips.forEach((item) => {
        const active = item === chip;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      workCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-filtered-out", !match);
        if (!match) return;

        // Putar ulang animasi masuk dengan jeda bertingkat
        if (canAnimate() && root.classList.contains("reveal-ready")) {
          card.classList.remove("is-revealed");
          void card.offsetWidth;
          card.style.setProperty("--rd", shown * 70 + "ms");
          card.classList.add("is-revealed");
        }
        shown++;
      });

      if (workEmpty) workEmpty.classList.toggle("hidden", shown > 0);
    });
  });

  // Lightbox
  const lightbox = $("#lightbox");

  if (lightbox) {
    const lightboxImg = $("#lightbox-img");
    const lightboxTitle = $("#lightbox-title");
    const lightboxDesc = $("#lightbox-desc");

    $$("[data-lightbox]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const img = $("img", trigger);
        const card = trigger.closest(".work-card");
        const title = card ? $(".work-title", card) : null;
        const desc = card ? $(".work-desc", card) : null;

        if (typeof lightbox.showModal !== "function") {
          window.open(img.currentSrc || img.src, "_blank", "noopener");
          return;
        }

        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt;
        lightboxTitle.textContent = title ? title.textContent.trim() : "";
        lightboxDesc.textContent = desc ? desc.textContent.trim() : "";
        lightbox.showModal();
      });
    });

    lightbox.addEventListener("close", () => {
      lightboxImg.removeAttribute("src");
    });
  }

  // Salin email
  $$("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      let copied = false;

      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (e) {
        const field = document.createElement("textarea");
        field.value = text;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        try {
          copied = document.execCommand("copy");
        } catch (err) {}
        field.remove();
      }

      showToast(
        copied
          ? "Email disalin ke clipboard"
          : "Gagal menyalin, salin manual ya",
      );
    });
  });

  // Tahun di footer
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Contact Form
  const FORMSPREE_ID = "xrpqnnyg";
  const WHATSAPP_NUMBER = "6287705034282";

  const contactForm = $("#contact-form");

  if (contactForm) {
    const submitBtn = $("#form-submit");
    const submitText = $("#form-submit-text");
    const spinner = $("#form-spinner");
    const alertBox = $("#form-alert");
    const alertText = $("#form-alert-text");
    const alertWa = $("#form-alert-wa");
    const formNote = $("#form-note");
    const waButton = $("#form-wa");
    const messageField = $("#message");
    const messageCount = $("#message-count");

    const useFormspree = FORMSPREE_ID.trim() !== "";
    const buttonLabel = useFormspree ? "Kirim Pesan" : "Kirim lewat WhatsApp";

    submitText.textContent = buttonLabel;
    if (waButton) waButton.classList.toggle("hidden", !useFormspree);
    if (formNote) {
      formNote.textContent = useFormspree
        ? "Pesanmu akan langsung masuk ke email saya. Lebih suka chat? Pakai tombol WhatsApp."
        : "WhatsApp akan terbuka dengan pesanmu, tinggal tekan kirim.";
    }

    // Penghitung karakter pesan
    const updateCount = function () {
      if (!messageCount || !messageField) return;
      const max = messageField.maxLength > 0 ? messageField.maxLength : 1000;
      messageCount.textContent = messageField.value.length + " / " + max;
    };
    if (messageField) messageField.addEventListener("input", updateCount);
    updateCount();

    const showAlert = function (type, message, offerWhatsApp) {
      alertBox.classList.remove("hidden", "alert-success", "alert-error");
      alertBox.classList.add("alert-soft", "alert-" + type);
      alertText.textContent = message;
      if (alertWa) alertWa.classList.toggle("hidden", !offerWhatsApp);
      alertBox.scrollIntoView({
        behavior: canAnimate() ? "smooth" : "auto",
        block: "nearest",
      });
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
    contactForm.addEventListener("input", (e) => {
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

      const messages = errors.map((err) => {
        if (!err.field) return translateError(err);
        const field = markInvalid(err.field);
        if (field && !firstInvalid) firstInvalid = field;
        return (
          (FIELD_LABELS[err.field] || err.field) + ": " + translateError(err)
        );
      });

      showAlert("error", messages.join(". "), false);
      if (firstInvalid) firstInvalid.focus();
    };

    const readForm = function () {
      const data = new FormData(contactForm);
      return {
        raw: data,
        name: String(data.get("name") || "").trim(),
        email: String(data.get("email") || "").trim(),
        message: String(data.get("message") || "").trim(),
      };
    };

    const sendToWhatsApp = function (name, email, message) {
      const text =
        "Halo Epul, saya " +
        name +
        (email ? " (" + email + ")" : "") +
        ".\n\n" +
        message;
      const url =
        "https://wa.me/" +
        WHATSAPP_NUMBER +
        "?text=" +
        encodeURIComponent(text);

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
        false,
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
            "Pesan terkirim! Terima kasih, nanti saya balas ya.",
            false,
          );
          contactForm.reset();
          updateCount();
        } else {
          const data = await response.json().catch(() => null);
          if (data && data.errors && data.errors.length) {
            showFormspreeErrors(data.errors);
          } else {
            showAlert(
              "error",
              "Gagal mengirim lewat email. Coba lagi, atau kirim lewat WhatsApp.",
              true,
            );
          }
        }
      } catch (error) {
        showAlert(
          "error",
          "Gagal terhubung. Periksa koneksi internetmu, atau kirim lewat WhatsApp.",
          true,
        );
      } finally {
        setLoading(false);
      }
    };

    // Validasi bersama untuk email & WhatsApp
    const validate = function () {
      hideAlert();
      $$("[aria-invalid]", contactForm).forEach(clearInvalid);

      const form = readForm();

      // Kolom jebakan terisi berarti yang mengirim adalah bot
      if (form.raw.get("_gotcha")) return null;

      // Isian yang cuma berisi spasi
      if (!form.name || !form.message) {
        if (!form.name) markInvalid("name");
        if (!form.message) markInvalid("message");
        showAlert("error", "Nama dan pesan tidak boleh kosong.", false);
        return null;
      }

      return form;
    };

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const form = validate();
      if (!form) return;

      if (useFormspree) {
        sendToFormspree();
      } else {
        sendToWhatsApp(form.name, form.email, form.message);
      }
    });

    const whatsappFallback = function () {
      if (!contactForm.reportValidity()) return;
      const form = validate();
      if (form) sendToWhatsApp(form.name, form.email, form.message);
    };

    if (waButton) waButton.addEventListener("click", whatsappFallback);
    if (alertWa) alertWa.addEventListener("click", whatsappFallback);
  }

  // === MUSIC PLAYER (MP3 ENGINE + WIDGET TOGGLE) ===
  const MUSIC_TRACKS = window.MUSIC_TRACKS_SYNC || [];

  const musicWidgetEl = $("#music-widget");
  const musicTriggerEl = $(".music-trigger", musicWidgetEl);
  const musicAudioEl = $("#music-audio");
  const musicPlayBtnEl = $("#music-play-btn");
  const musicPrevBtnEl = $("#music-prev");
  const musicNextBtnEl = $("#music-next");
  const musicTitleEl = $("#music-title");
  const musicArtistEl = $("#music-artist");
  const musicCoverImgEl = $("#music-cover-img");
  const musicProgressEl = $("#music-progress");
  const musicProgressBarEl = $(".music-progress-bar");
  const musicTrackCountEl = $("#music-track-count");
  const musicKeyEl = $("#music-key");
  const musicLyricsToggleEl = $("#music-lyrics-toggle");
  const musicLyricsPanelEl = $("#music-lyrics");
  const musicLyricLineEl = $("#music-lyric-line");

  let currentTrackIdx = 0;
  let isMusicPlaying = false;

  function loadMusicTrack(index) {
    if (!musicAudioEl || MUSIC_TRACKS.length === 0) return;
    currentTrackIdx =
      ((index % MUSIC_TRACKS.length) + MUSIC_TRACKS.length) %
      MUSIC_TRACKS.length;
    const track = MUSIC_TRACKS[currentTrackIdx];

    musicAudioEl.src = track.src;
    if (musicTitleEl) musicTitleEl.textContent = track.title;
    if (musicArtistEl) musicArtistEl.textContent = track.artist;
    if (musicCoverImgEl) musicCoverImgEl.src = track.cover;
    if (musicTrackCountEl)
      musicTrackCountEl.textContent =
        currentTrackIdx + 1 + " / " + MUSIC_TRACKS.length;
    if (musicProgressBarEl) musicProgressBarEl.style.width = "0%";

    if (isMusicPlaying) musicAudioEl.play().catch(() => {});
    if (musicKeyEl) {
      musicKeyEl.textContent = "Key: " + (track.key || "belum diatur");
    }
    if (musicLyricLineEl) {
      musicLyricLineEl.textContent = "Memuat lirik…";
    }
  }

  function updateMusicLyric() {
    if (!musicLyricLineEl || !musicAudioEl) return;

    const lyrics = MUSIC_TRACKS[currentTrackIdx].lyrics || [];

    if (lyrics.length === 0) {
      musicLyricLineEl.textContent = "Lirik belum ditambahkan untuk lagu ini.";
      return;
    }

    let currentLine = null;

    for (const line of lyrics) {
      if (musicAudioEl.currentTime >= line.time) {
        currentLine = line;
      } else {
        break;
      }
    }

    musicLyricLineEl.textContent = currentLine ? currentLine.text : "♪";
  }

  function toggleMusicPlay() {
    if (!musicAudioEl) return;
    if (isMusicPlaying) {
      musicAudioEl.pause();
    } else {
      musicAudioEl.play().catch(() => {});
    }
    isMusicPlaying = !isMusicPlaying;
    if (musicPlayBtnEl) {
      musicPlayBtnEl.classList.toggle("is-playing", isMusicPlaying);
      musicPlayBtnEl.setAttribute("aria-pressed", String(isMusicPlaying));
    }
    if (musicWidgetEl) {
      musicWidgetEl.classList.toggle("is-playing", isMusicPlaying);
    }
  }

  if (musicAudioEl && MUSIC_TRACKS.length > 0) {
    loadMusicTrack(0);

    if (musicPlayBtnEl)
      musicPlayBtnEl.addEventListener("click", toggleMusicPlay);
    if (musicNextBtnEl)
      musicNextBtnEl.addEventListener("click", () =>
        loadMusicTrack(currentTrackIdx + 1),
      );
    if (musicPrevBtnEl)
      musicPrevBtnEl.addEventListener("click", () =>
        loadMusicTrack(currentTrackIdx - 1),
      );

    musicAudioEl.addEventListener("ended", () =>
      loadMusicTrack(currentTrackIdx + 1),
    );

    musicAudioEl.addEventListener("timeupdate", () => {
      if (musicAudioEl.duration && musicProgressBarEl) {
        const pct = (musicAudioEl.currentTime / musicAudioEl.duration) * 100;
        musicProgressBarEl.style.width = pct + "%";
      }

      updateMusicLyric();
    });

    if (musicProgressEl) {
      musicProgressEl.addEventListener("click", (e) => {
        if (!musicAudioEl.duration) return;
        const rect = musicProgressEl.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        musicAudioEl.currentTime = pct * musicAudioEl.duration;
      });
    }

    if (musicLyricsToggleEl && musicLyricsPanelEl) {
      musicLyricsToggleEl.addEventListener("click", () => {
        const willOpen = musicLyricsPanelEl.hidden;

        musicLyricsPanelEl.hidden = !willOpen;
        musicLyricsToggleEl.setAttribute("aria-expanded", String(willOpen));
        musicLyricsToggleEl.textContent = willOpen
          ? "Sembunyikan lirik"
          : "Lihat lirik";

        if (willOpen) updateMusicLyric();
      });
    }
  }

  if (musicWidgetEl && musicTriggerEl) {
    musicTriggerEl.addEventListener("click", () => {
      if (!finePointer.matches || window.innerWidth < 1024) {
        musicWidgetEl.classList.toggle("is-open");
        musicTriggerEl.setAttribute(
          "aria-expanded",
          String(musicWidgetEl.classList.contains("is-open")),
        );
      }
    });

    document.addEventListener("click", (e) => {
      if (!musicWidgetEl.contains(e.target)) {
        musicWidgetEl.classList.remove("is-open");
        musicTriggerEl.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        musicWidgetEl.classList.remove("is-open");
        musicTriggerEl.setAttribute("aria-expanded", "false");
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024) musicWidgetEl.classList.remove("is-open");
    });
  }

  onScroll();
})();
