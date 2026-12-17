// This function loads one shared HTML fragment into a placeholder element.
async function loadComponent(mountId, fileName) {
  // Find the placeholder whose ID was passed to the function.
  const mount = document.querySelector(mountId);
  // If the placeholder does not exist, stop this load quietly.
  if (!mount) return;

  // Request the shared HTML file from the website server.
  const response = await fetch(fileName);
  // A response is not successful when its status is 404 or another error.
  if (!response.ok) {
    // Create an error with the file name and HTTP status.
    throw new Error(`Could not load ${fileName}: ${response.status}`);
  }

  // Convert the response to text and insert it into the placeholder.
  mount.innerHTML = await response.text();
}

// This function creates a visible error message when a shared fragment fails.
function showComponentError() {
  // Create a new paragraph element in memory.
  const message = document.createElement("p");
  // Apply the component-error CSS class.
  message.className = "component-error";
  // Tell screen readers to announce this as an alert.
  message.setAttribute("role", "alert");
  // Explain the problem and the simplest recovery action.
  message.textContent =
    "The shared navigation or footer could not load. Refresh the page to try again.";
  // Place the alert at the beginning of the page body.
  document.body.prepend(message);
}

// This function loads both shared fragments and marks the current navigation link.
async function initializeComponents() {
  // Promise.all waits for both fetches to finish in parallel.
  await Promise.all([
    loadComponent("#navbarMount", "navbar.html"),
    loadComponent("#footerMount", "footer.html")
  ]);

  // Read the current page name from data-page on the body element.
  const currentPage = document.body.dataset.page;
  // Find every navigation link that has a data-nav attribute.
  document.querySelectorAll("[data-nav]").forEach((link) => {
    // Compare the link's page name with the current page name.
    const isActive = link.dataset.nav === currentPage;
    // Toggle the active CSS class.
    link.classList.toggle("active", isActive);
    // Mark the current link for screen readers.
    if (isActive) link.setAttribute("aria-current", "page");
  });
}

// Find the opening loader, if this page contains one.
const loadingScreen = document.querySelector(".brand-loader");

// Run loader logic only when a loader exists.
if (loadingScreen) {
  // Find the progress-bar fill.
  const progressBar = loadingScreen.querySelector(
    ".loader-progress-track i"
  );
  // Find the percentage label.
  const progressLabel = loadingScreen.querySelector(
    ".loader-progress b"
  );
  // Check whether the visitor requested reduced motion.
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  // Start progress at zero.
  let progress = 0;

  // Update the fake loading percentage every 120 milliseconds.
  const progressTimer = window.setInterval(() => {
    // Increase progress by a random amount, but never above 100.
    progress = Math.min(100, progress + Math.ceil(Math.random() * 12));
    // Update the bar width when the bar element exists.
    if (progressBar) progressBar.style.width = `${progress}%`;
    // Update the visible percentage label.
    if (progressLabel) progressLabel.textContent = `${progress}%`;
    // Stop the timer when progress reaches 100.
    if (progress === 100) window.clearInterval(progressTimer);
  }, 120);

  // Finish the loader after 1.8 seconds, or immediately for reduced motion.
  window.setTimeout(() => {
    // Stop the percentage timer.
    window.clearInterval(progressTimer);
    // Force the bar to 100%.
    if (progressBar) progressBar.style.width = "100%";
    // Force the label to 100%.
    if (progressLabel) progressLabel.textContent = "100%";
    // Add the exit class so CSS fades the loader away.
    loadingScreen.classList.add("is-exiting");
    // Re-enable page scrolling.
    document.body.classList.remove("is-loading");
    // Remove the loader from the page after its fade finishes.
    window.setTimeout(() => loadingScreen.remove(), 650);
  }, reducedMotion ? 0 : 1800);
}

// Store the reveal observer so it can be reused for every reveal element.
let revealObserver;

// Observe elements and add is-visible when they enter the viewport.
function observeRevealElements(elements) {
  // Older browsers without IntersectionObserver show everything immediately.
  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  // Create the observer only once.
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        // Check every element reported by the observer.
        entries.forEach((entry) => {
          // If the element is visible, add the CSS reveal class.
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            // Stop observing this element because it has already appeared.
            observer.unobserve(entry.target);
          }
        });
      },
      // 0.12 means 12% of the element must be visible before it appears.
      { threshold: 0.12 }
    );
  }

  // Ask the observer to watch every supplied element.
  elements.forEach((element) => revealObserver.observe(element));
}

// Start reveal behavior for all elements already present in the HTML.
observeRevealElements(
  document.querySelectorAll(
    ".reveal, .reveal-item, .reveal-left, .reveal-right, .reveal-scale"
  )
);

// Connect project filter buttons to project articles.
function initializeProjectFilters() {
  // Find every filter button.
  const filterButtons = document.querySelectorAll(".filter-btn");
  // Find every project article.
  const projects = document.querySelectorAll(".project");
  // If this page has no filters or projects, stop.
  if (!filterButtons.length || !projects.length) return;

  // Find the All filter button.
  const allButton = document.querySelector('.filter-btn[data-filter="all"]');
  // Update All / 03 to use the actual project count.
  if (allButton) {
    allButton.textContent = `All / ${String(projects.length).padStart(2, "0")}`;
  }

  // Add a click handler to every filter button.
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      // Read the selected category from data-filter.
      const selectedFilter = button.dataset.filter;

      // Update every button's selected state.
      filterButtons.forEach((filterButton) => {
        const isSelected = filterButton === button;
        filterButton.classList.toggle("active", isSelected);
        filterButton.setAttribute("aria-pressed", String(isSelected));
      });

      // Check every project against the selected filter.
      projects.forEach((project, index) => {
        // Convert data-category="algorithms js" into an array.
        const categories = project.dataset.category.split(" ");
        // All shows every project; other filters require a category match.
        const isVisible =
          selectedFilter === "all" || categories.includes(selectedFilter);

        // Hide projects that do not match.
        if (!isVisible) {
          project.classList.add("is-hidden");
          project.setAttribute("aria-hidden", "true");
          return;
        }

        // Show matching projects.
        project.classList.remove("is-hidden");
        project.removeAttribute("aria-hidden");

        // Animate only when Web Animations and normal motion are available.
        if (
          typeof project.animate === "function" &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          project.animate(
            [
              { opacity: 0, transform: "translateX(28px)" },
              { opacity: 1, transform: "translateX(0)" }
            ],
            {
              duration: 380,
              delay: index * 45,
              easing: "cubic-bezier(.22,.61,.36,1)"
            }
          );
        }
      });
    });
  });
}

// Find the scroll-progress bar.
const scrollProgress = document.querySelector("#scrollProgress");
// Prevent multiple scroll calculations from running in the same frame.
let scrollTicking = false;

// Calculate and display the scroll percentage.
function updateScrollProgress() {
  // Calculate the number of pixels the visitor can scroll.
  const scrollableHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  // Convert the current scroll position to a percentage.
  const progress =
    scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
  // Apply the percentage to the progress bar width.
  scrollProgress.style.width = `${progress}%`;
  // Allow another scroll calculation on the next frame.
  scrollTicking = false;
}

// Run the calculation on scroll, but only once per animation frame.
window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(updateScrollProgress);
      scrollTicking = true;
    }
  },
  { passive: true }
);
// Set the initial progress bar position.
updateScrollProgress();

// Copy text using a temporary textarea when modern Clipboard access fails.
function copyWithFallback(text) {
  // Create a temporary textarea.
  const textArea = document.createElement("textarea");
  // Put the email into it.
  textArea.value = text;
  // Prevent mobile keyboards or editing from changing it.
  textArea.setAttribute("readonly", "");
  // Keep it outside normal visual layout.
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  // Add it to the page so it can be selected.
  document.body.appendChild(textArea);
  // Select its text.
  textArea.select();
  // Use the older browser copy command.
  const didCopy = document.execCommand("copy");
  // Remove the temporary element.
  textArea.remove();
  // Return whether copying succeeded.
  return didCopy;
}

// Find the copy-email button if it exists on this page.
const copyEmailButton = document.querySelector("#copyEmailBtn");

// Add copy behavior only when the button exists.
if (copyEmailButton) {
  copyEmailButton.addEventListener("click", async () => {
    // Read the email address stored in data-email.
    const email = copyEmailButton.dataset.email;
    // Find the visible label span.
    const label = copyEmailButton.querySelector("span");
    // Start with a failed-copy assumption.
    let didCopy = false;

    // Use the modern Clipboard API in secure contexts.
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(email);
        didCopy = true;
      } catch {
        // If modern copying fails, use the fallback method.
        didCopy = copyWithFallback(email);
      }
    } else {
      // Use fallback copying when Clipboard API is unavailable.
      didCopy = copyWithFallback(email);
    }

    // Tell the visitor whether copying succeeded.
    label.textContent = didCopy ? "Email copied" : "Copy failed";
  });
}

// Start shared-component loading, then initialize project filters.
initializeComponents()
  .then(initializeProjectFilters)
  .catch((error) => {
    // Print a technical error for debugging.
    console.error(error);
    // Show a visible, accessible user-facing error.
    showComponentError();
  });
