/*  Lightweight SVG 'infinite space' star field animated with requestAnimationFrame.
	- Creates many circle elements with random positions, sizes, speeds.
	- Moves each star downward; when it passes bottom, wraps to top.
	- Stores user's name using chrome.storage.local when available (more reliable),
	  falling back to chrome.storage.sync or window.localStorage.
*/

(function () {
	"use strict";

	// ---------- DOM elements ----------
	const $ = (selector) => document.querySelector(selector);
	const greetingEl = $("#greeting");
	const changeNameBtn = $("#change-name");
	const searchForm = $("#search-form");
	const searchInput = $("#search");
	const svg = $("#space");

	// ---------- Storage helpers ----------
	const Storage = {
		get: () =>
			new Promise((resolve) => {
				try {
					if (typeof chrome !== "undefined" && chrome.storage) {
						const area = chrome.storage.local || chrome.storage.sync;
						if (area && typeof area.get === "function") {
							area.get("name", (res) => {
								// Firefox can pass undefined; also handle lastError
								const value = res && res.name;
								if (
									(typeof chrome.runtime !== "undefined" &&
										chrome.runtime.lastError) ||
									value == null
								) {
									return resolve(localStorage.getItem("space_name") || null);
								}
								return resolve(value);
							});
							return;
						}
					}
				} catch (_) {
					// fall through to localStorage
				}
				resolve(localStorage.getItem("space_name") || null);
			}),
		set: (name) => {
			try {
				if (typeof chrome !== "undefined" && chrome.storage) {
					const area = chrome.storage.local || chrome.storage.sync;
					if (area && typeof area.set === "function") {
						area.set({ name });
						return;
					}
				}
			} catch (_) {
				// ignore and fallback below
			}
			localStorage.setItem("space_name", name);
		},
	};

	// ---------- UI management ----------
	const UI = {
		async init() {
			this.updateGreeting(await Storage.get());
			this.bindEvents();
			// Auto-focus input for quick search
			searchInput.autofocus = true;
			setTimeout(() => searchInput.focus(), 120);
		},

		async updateGreeting(name) {
			let finalName = name;
			if (!finalName) {
				finalName = prompt("What's your name?");
				if (!finalName || !finalName.trim()) finalName = "Guest";
				Storage.set(finalName);
			}
			greetingEl.textContent = `Welcome, ${finalName}`;
		},

		bindEvents() {
			changeNameBtn.addEventListener("click", async () => {
				const newName = prompt("Enter a new name:");
				if (newName && newName.trim()) {
					Storage.set(newName);
					this.updateGreeting(newName);
				}
			});

			searchForm.addEventListener("submit", (e) => {
				e.preventDefault();
				const query = searchInput.value.trim();
				if (query) {
					location.href = `https://duckduckgo.com/?q=${encodeURIComponent(
						query
					)}`;
				}
			});
		},
	};

	// ---------- SVG starfield ----------
	const Starfield = {
		width: window.innerWidth,
		height: window.innerHeight,
		stars: [],
		lastFrame: performance.now(),

		init() {
			svg.setAttribute("viewBox", `0 0 ${this.width} ${this.height}`);
			this.createStars();
			this.animate(performance.now());
			window.addEventListener(
				"resize",
				this.debounce(this.onResize.bind(this), 150)
			);
		},

		rand(min, max) {
			return Math.random() * (max - min) + min;
		},

		createStars() {
			const starCount = Math.floor((this.width * this.height) / 7000);
			this.stars = [];
			while (svg.firstChild) svg.removeChild(svg.firstChild);

			for (let i = 0; i < starCount; i++) {
				const r =
					Math.random() < 0.02 ? this.rand(1.2, 2.8) : this.rand(0.4, 1.1);
				const x = this.rand(0, this.width);
				const y = this.rand(0, this.height);
				const speed = this.rand(0.15, 0.9) * (r * 0.9);
				const twinkle = Math.random() < 0.25 ? this.rand(1800, 4000) : null;

				const c = document.createElementNS(
					"http://www.w3.org/2000/svg",
					"circle"
				);
				c.setAttribute("cx", x);
				c.setAttribute("cy", y);
				c.setAttribute("r", r);
				c.setAttribute("fill", "white");
				c.setAttribute("fill-opacity", (Math.random() * 0.7 + 0.2).toString());
				c.style.willChange = "transform, opacity";
				svg.appendChild(c);

				this.stars.push({
					el: c,
					x,
					y,
					r,
					speed,
					twinkle,
					twinklePhase: Math.random() * 10000,
				});
			}
		},

		animate(now) {
			const dt = now - this.lastFrame;
			this.lastFrame = now;

			for (const s of this.stars) {
				s.y += s.speed * (dt * 0.06);
				if (s.y - s.r > this.height) {
					s.y = -10 - Math.random() * 60;
					s.x = this.rand(0, this.width);
				}

				if (s.twinkle) {
					const phase = (s.twinklePhase + now) % s.twinkle;
					const t = Math.abs(Math.sin((phase / s.twinkle) * Math.PI * 2));
					s.el.setAttribute("fill-opacity", (0.4 + t * 0.6).toFixed(3));
				}

				s.x += Math.sin(now * 0.0001 * s.r) * 0.02 * (s.r / 1.5);
				s.el.setAttribute("cx", s.x);
				s.el.setAttribute("cy", s.y);
			}

			requestAnimationFrame(this.animate.bind(this));
		},

		onResize() {
			this.width = window.innerWidth;
			this.height = window.innerHeight;
			svg.setAttribute("viewBox", `0 0 ${this.width} ${this.height}`);
			this.createStars();
		},

		debounce(fn, delay) {
			let t;
			return (...a) => {
				clearTimeout(t);
				t = setTimeout(() => fn(...a), delay);
			};
		},
	};

	// ---------- Kick off ----------
	UI.init();
	Starfield.init();
})();
