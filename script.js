
// ==========================================
// 1. SELECT HTML ELEMENTS
// ==========================================

const root = document.documentElement;

const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");
const contrastSlider = document.getElementById("contrast-slider");

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

const contactForm = document.getElementById("contact-form");
const contactSubmit = document.getElementById("contact-submit");
const formStatus = document.getElementById("form-status");

// ==========================================
// 2. THEME PREFERENCES
// ==========================================

function readPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Continue working if storage is unavailable.
  }
}

// ==========================================
// 3. DARK AND LIGHT THEME
// ==========================================

function applyTheme(theme) {
  const selectedTheme = theme === "light" ? "light" : "dark";
  const isDark = selectedTheme === "dark";

  root.dataset.theme = selectedTheme;

  themeLabel.textContent = `${selectedTheme} theme`;

  themeToggle.classList.toggle("off", !isDark);

  themeToggle.setAttribute("aria-checked", String(isDark));

  themeToggle.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} theme`
  );

  savePreference("theme", selectedTheme);
}

// ==========================================
// 4. CONTRAST CONTROL
// ==========================================

function applyContrast(value) {
  const contrast = Math.min(100, Math.max(0, Number(value)));

  const factor = 0.7 + (contrast / 100) * 0.6;

  root.style.setProperty("--contrast", factor.toFixed(2));

  contrastSlider.value = String(contrast);

  contrastSlider.setAttribute(
    "aria-valuetext",
    `${contrast} percent`
  );

  savePreference("contrast", String(contrast));
}

// ==========================================
// 5. LOAD SAVED PREFERENCES
// ==========================================

applyTheme(readPreference("theme", "dark"));

applyContrast(
  readPreference("contrast", contrastSlider.value)
);

// ==========================================
// 6. THEME TOGGLE EVENT
// ==========================================

themeToggle.addEventListener("click", () => {
  applyTheme(
    root.dataset.theme === "dark" ? "light" : "dark"
  );
});

// ==========================================
// 7. CONTRAST SLIDER EVENT
// ==========================================

contrastSlider.addEventListener("input", (event) => {
  applyContrast(event.currentTarget.value);
});

// ==========================================
// 8. MOBILE NAVIGATION MENU
// ==========================================

menuToggle.addEventListener("click", () => {
  const isOpen =
    menuToggle.getAttribute("aria-expanded") === "true";

  menuToggle.setAttribute(
    "aria-expanded",
    String(!isOpen)
  );

  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Open navigation menu" : "Close navigation menu"
  );

  navLinks.classList.toggle("is-open", !isOpen);
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.setAttribute(
      "aria-label",
      "Open navigation menu"
    );

    navLinks.classList.remove("is-open");
  });
});

// ==========================================
// 9. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {

      entries.forEach((entry) => {

        if (entry.isIntersecting) {

          entry.target.classList.add("is-visible");

          observer.unobserve(entry.target);
        }

      });

    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => {
    revealObserver.observe(item);
  });

} else {

  revealItems.forEach((item) => {
    item.classList.add("is-visible");
  });

}

// ==========================================
// 10. CONTACT FORM - FIXED
// ==========================================

contactForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  // Check the hidden spam protection field.
  if (contactForm.elements._honey.value) {
    return;
  }

  // Disable button while sending.
  contactSubmit.disabled = true;

  contactSubmit.textContent = "Sending...";

  formStatus.textContent = "";

  try {

    const response = await fetch(
      "https://formsubmit.co/ajax/ktoywa74@gmail.com",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },

        body: JSON.stringify(
          Object.fromEntries(
            new FormData(contactForm)
          )
        )
      }
    );

    const result = await response.json();

    // Check whether FormSubmit accepted the message.
    if (
      !response.ok ||
      String(result.success).toLowerCase() !== "true"
    ) {

      throw new Error(
        result.message ||
        `Message could not be sent (HTTP ${response.status}).`
      );

    }

    // Successful submission.
    formStatus.textContent =
      "Thank you! Your message has been sent successfully.";

    contactForm.reset();

  } catch (error) {

    // Display the actual error for troubleshooting.
    console.error("Contact form error:", error);

    formStatus.textContent =
      error.message ||
      "Unable to send your message. Please try again.";

  } finally {

    // Restore the send button.
    contactSubmit.disabled = false;

    contactSubmit.textContent = "Send message";

  }

});