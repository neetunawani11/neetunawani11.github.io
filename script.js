
"use strict";

/* ======================================
   NEETU'S DIGITAL UNIVERSE
====================================== */

const GITHUB_USERNAME = "neetunawani11";

/* ======================================
   1. ANIMATED STARFIELD
====================================== */

const canvas = document.getElementById("starfield");
const ctx = canvas?.getContext("2d");

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let stars = [];
let width = 0;
let height = 0;
let animationFrame;

function resizeCanvas() {
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createStars();
}

function createStars() {
    const count = width < 600 ? 45 : 100;

    stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.4,
        opacity: Math.random() * 0.5 + 0.15,
        speed: Math.random() * 0.15 + 0.03,
        phase: Math.random() * Math.PI * 2
    }));
}

function animateStars(time = 0) {
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    stars.forEach(star => {
        const flicker = reducedMotion.matches
            ? star.opacity
            : star.opacity *
              (0.7 + Math.sin(time * 0.001 + star.phase) * 0.3);

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `rgba(120, 110, 190, ${flicker})`;

        ctx.fill();

        if (!reducedMotion.matches) {
            star.y -= star.speed;

            if (star.y < 0) {
                star.y = height;
                star.x = Math.random() * width;
            }
        }
    });

    if (!reducedMotion.matches) {
        animationFrame = requestAnimationFrame(animateStars);
    }
}

function restartStarfield() {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    animateStars();
}

if (canvas && ctx) {
    restartStarfield();

    window.addEventListener("resize", restartStarfield);

    reducedMotion.addEventListener(
        "change",
        restartStarfield
    );
}

/* ======================================
   2. INTERACTIVE PLANETS
====================================== */

const universe = document.querySelector(".universe");

if (universe) {
    universe.addEventListener("pointermove", event => {
        if (reducedMotion.matches) return;
        if (event.pointerType !== "mouse") return;

        const rect = universe.getBoundingClientRect();

        const x = (
            (event.clientX - rect.left) / rect.width - 0.5
        ) * 2;

        const y = (
            (event.clientY - rect.top) / rect.height - 0.5
        ) * 2;

        universe.style.transform = `
            perspective(1000px)
            rotateY(${x * 7}deg)
            rotateX(${-y * 7}deg)
        `;
    });

    universe.addEventListener("pointerleave", () => {
        universe.style.transform = `
            perspective(1000px)
            rotateY(0deg)
            rotateX(0deg)
        `;
    });
}

/* ======================================
   3. DYNAMIC GITHUB PROJECTS
====================================== */

const projectsContainer = document.getElementById(
    "projects-container"
);

async function loadProjects() {
    if (!projectsContainer) return;

    try {
        const response = await fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
        );

        if (!response.ok) {
            throw new Error("GitHub request failed");
        }

        const repositories = await response.json();

        const projects = repositories.filter(repo =>
            !repo.fork &&
            !repo.archived &&
            repo.name !== `${GITHUB_USERNAME}.github.io`
        );

        projectsContainer.replaceChildren();

        if (projects.length === 0) {
            const message = document.createElement("p");
            message.textContent = "New projects are coming soon.";
            projectsContainer.appendChild(message);
            return;
        }

        projects.slice(0, 9).forEach((repo, index) => {
            const card = createProjectCard(repo, index);
            projectsContainer.appendChild(card);
        });

    } catch (error) {
        console.error("GitHub error:", error);

        projectsContainer.replaceChildren();

        const message = document.createElement("p");

        message.textContent =
            "Projects are temporarily unavailable. ";

        const link = document.createElement("a");

        link.href = `https://github.com/${GITHUB_USERNAME}`;
        link.textContent = "Explore my GitHub profile.";
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        message.appendChild(link);
        projectsContainer.appendChild(message);
    }
}

function createProjectCard(repo, index) {
    const colors = [
        "#dcd6ff",
        "#cce8fb",
        "#c9efdf",
        "#f0d8ee",
        "#e9ddfa"
    ];

    const card = document.createElement("article");

    card.className = "project-card";

    const planet = document.createElement("div");

    planet.className = "project-planet";

    planet.style.background = `
        radial-gradient(
            circle at 30% 25%,
            #ffffff,
            ${colors[index % colors.length]}
        )
    `;

    planet.textContent = String(index + 1).padStart(2, "0");

    const title = document.createElement("h3");

    title.textContent = repo.name
        .replace(/[-_]/g, " ");

    const description = document.createElement("p");

    description.textContent =
        repo.description || "Explore the source code and documentation.";

    const meta = document.createElement("div");

    meta.className = "project-meta";

    meta.textContent = [
        repo.language || "Project",
        `★ ${repo.stargazers_count || 0}`,
        `Forks: ${repo.forks_count || 0}`
    ].join(" · ");

    const link = document.createElement("a");

    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    link.textContent = "Explore Project ↗";

    card.append(
        planet,
        title,
        description,
        meta,
        link
    );

    return card;
}

loadProjects();

/* ======================================
   4. UNIVERSE GUIDE — CHATBOT
   Local demonstration version
====================================== */

const chatToggle = document.getElementById("chat-toggle");
const chatWindow = document.getElementById("chat-window");
const closeChat = document.getElementById("close-chat");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatMessages = document.getElementById("chat-messages");

function openChat() {
    if (!chatWindow) return;

    chatWindow.hidden = false;

    chatToggle?.setAttribute("aria-expanded", "true");

    chatInput?.focus();
}

function hideChat() {
    if (!chatWindow) return;

    chatWindow.hidden = true;

    chatToggle?.setAttribute("aria-expanded", "false");

    chatToggle?.focus();
}

chatToggle?.addEventListener("click", () => {
    if (chatWindow?.hidden) {
        openChat();
    } else {
        hideChat();
    }
});

closeChat?.addEventListener("click", hideChat);

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && chatWindow && !chatWindow.hidden) {
        hideChat();
    }
});

function addMessage(text, sender) {
    if (!chatMessages) return;

    const message = document.createElement("p");

    message.className =
        sender === "user"
            ? "user-message"
            : "bot-message";

    message.textContent = text;

    chatMessages.appendChild(message);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return message;
}

function getLocalResponse(question) {
    const text = question.toLowerCase();

    if (/\b(project|projects|portfolio|built)\b/.test(text)) {
        return "Neetu is working on projects involving Python, FastAPI, financial APIs, RAG applications and data structures. Explore the Project Planets section to see her public GitHub repositories.";
    }

    if (/\b(skill|skills|python|technology|technical|sql)\b/.test(text)) {
        return "Neetu is developing skills in Python, SQL, FastAPI, REST APIs, Git and AI integration.";
    }

    if (/\b(education|mba|degree|study)\b/.test(text)) {
        return "Neetu's educational background is in MBA studies with a focus on Finance and Marketing.";
    }

    if (/\b(github|repository|repositories)\b/.test(text)) {
        return "You can explore Neetu's public repositories at github.com/neetunawani11.";
    }

    if (/\b(contact|hire|email|connect)\b/.test(text)) {
        return "You can connect with Neetu through the GitHub profile linked in the Transmission Portal.";
    }

    if (/\b(ai|rag|llm|artificial intelligence)\b/.test(text)) {
        return "Neetu is exploring AI application development, retrieval-augmented generation and LLM integration.";
    }

    if (/\b(hello|hi|hey)\b/.test(text)) {
        return "Hello, explorer! What would you like to discover about Neetu?";
    }

    if (/\b(about|neetu|background|experience)\b/.test(text)) {
        return "Neetu combines a business and finance background with an interest in software development and artificial intelligence.";
    }

    return "I'm currently a demonstration assistant. Try asking about Neetu's projects, skills, education or GitHub profile.";
}

chatForm?.addEventListener("submit", event => {
    event.preventDefault();

    if (!chatInput) return;

    const question = chatInput.value.trim();

    if (!question) return;

    addMessage(question, "user");

    chatInput.value = "";

    const typing = addMessage("Thinking...", "bot");

    setTimeout(() => {
        typing?.remove();

        addMessage(
            getLocalResponse(question),
            "bot"
        );
    }, 500);
});

/* ======================================
   5. ACTIVE NAVIGATION
====================================== */

const sections = document.querySelectorAll("main section[id]");

const navigationLinks = document.querySelectorAll(
    '.navbar nav a[href^="#"]'
);

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                navigationLinks.forEach(link => {
                    const active =
                        link.getAttribute("href") ===
                        `#${entry.target.id}`;

                    link.classList.toggle("active", active);

                    if (active) {
                        link.setAttribute(
                            "aria-current",
                            "location"
                        );
                    } else {
                        link.removeAttribute("aria-current");
                    }
                });
            });
        },
        {
            rootMargin: "-20% 0px -40% 0px",
            threshold: 0
        }
    );

    sections.forEach(section => observer.observe(section));
}

console.log("Neetu's Digital Universe is ready.");
