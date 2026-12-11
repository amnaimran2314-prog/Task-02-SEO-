(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".main-nav");
  const storedTheme = localStorage.getItem("sillage-theme");
  if (storedTheme === "dark" || storedTheme === "light") root.dataset.theme = storedTheme;

  function updateThemeButton() {
    if (!themeButton) return;
    const dark = root.dataset.theme === "dark";
    themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeButton.querySelector(".theme-icon").textContent = dark ? "☀" : "☾";
  }
  updateThemeButton();
  themeButton?.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("sillage-theme", root.dataset.theme);
    updateThemeButton();
  });
  menuButton?.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  }));
  let bagCount = Number(localStorage.getItem("sillage-bag-count") || 0);
  const countLabel = document.querySelector(".bag-count");
  if (countLabel) countLabel.textContent = String(bagCount);
  document.querySelectorAll(".add-to-bag").forEach(button => button.addEventListener("click", () => {
    bagCount += 1;
    localStorage.setItem("sillage-bag-count", String(bagCount));
    if (countLabel) countLabel.textContent = String(bagCount);
    const original = button.innerHTML;
    button.innerHTML = "Added to bag <span>✓</span>";
    window.setTimeout(() => { button.innerHTML = original; }, 1400);
  }));
  document.querySelectorAll(".newsletter-form, .contact-form").forEach(form => form.addEventListener("submit", event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"], button:not([type])');
    if (button) button.textContent = form.classList.contains("newsletter-form") ? "You're on the list ✓" : "Message received ✓";
    form.reset();
  }));
  const quiz = document.querySelector("[data-scent-quiz]");
  if (quiz) {
    const questions = [
      { title: "What do you want your fragrance to feel like?", options: ["Warm & grounded", "Fresh & uplifting", "Soft & romantic", "Bold & intriguing"] },
      { title: "Pick the notes you're drawn to.", options: ["Woods & spice", "Citrus & green notes", "Flowers & soft musk", "Amber & vanilla"] },
      { title: "When will you reach for it most?", options: ["Everyday, everywhere", "Bright mornings", "Slow weekends", "After the sun goes down"] }
    ];
    const answers = [];
    let step = 0;
    const render = () => {
      const progress = quiz.querySelector(".quiz-progress span");
      const content = quiz.querySelector(".quiz-step");
      progress.style.width = `${Math.round(((step + 1) / questions.length) * 100)}%`;
      const question = questions[step];
      content.innerHTML = `<p class="eyebrow">QUESTION ${step + 1} OF ${questions.length}</p><h2>${question.title}</h2><div class="quiz-options">${question.options.map((option, index) => `<button class="quiz-option${answers[step] === index ? " selected" : ""}" type="button" data-choice="${index}">${option}</button>`).join("")}</div><button class="button button-dark quiz-next" type="button" ${answers[step] === undefined ? "disabled" : ""}>${step === questions.length - 1 ? "Reveal my scent" : "Continue"} <span>→</span></button>`;
      content.querySelectorAll(".quiz-option").forEach(option => option.addEventListener("click", () => {
        answers[step] = Number(option.dataset.choice);
        content.querySelectorAll(".quiz-option").forEach(item => item.classList.toggle("selected", item === option));
        content.querySelector(".quiz-next").disabled = false;
      }));
      content.querySelector(".quiz-next").addEventListener("click", () => {
        if (step < questions.length - 1) { step += 1; render(); return; }
        const totals = [0, 0, 0, 0];
        answers.forEach((answer, index) => { totals[(answer + (index === 0 ? 0 : index === 1 ? 1 : 2)) % 4] += 1; });
        const top = totals.indexOf(Math.max(...totals));
        const matches = ["Santal No. 04", "Sunday Bloom", "Sunday Bloom", "After Hours"];
        const descriptions = ["A warm, quietly confident blend of sandalwood and cardamom.", "A bright, easy floral that feels like the first day of spring.", "A soft, romantic floral made for your slower moments.", "A magnetic amber and vanilla scent made for after dark."];
        content.innerHTML = `<div class="quiz-result"><p class="eyebrow">YOUR SIGNATURE, FOUND</p><h2>${matches[top]}</h2><p>${descriptions[top]}</p><a class="button button-dark" href="index.html#collection">Meet your fragrance <span>↗</span></a></div>`;
      });
    };
    render();
  }
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealItems = document.querySelectorAll("main > section, .product-card, .promise-card");
    if (revealItems.length) {
      document.documentElement.classList.add("reveal-ready");
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      revealItems.forEach(item => {
        item.classList.add("reveal");
        observer.observe(item);
      });
    }
  }
})();
