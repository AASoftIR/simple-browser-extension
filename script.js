/*  Lightweight SVG 'infinite space' star field animated with requestAnimationFrame.
    - Creates many circle elements with random positions, sizes, speeds.
    - Moves each star downward; when it passes bottom, wraps to top.
    - Uses chrome.storage.sync if available, else localStorage to store 'name'.
*/

// ---------- Storage helpers ----------
function saveName(name) {
	if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.sync) {
		try {
			chrome.storage.sync.set({ name });
		} catch (e) {
			localStorage.setItem("space_name", name);
		}
	} else {
		localStorage.setItem("space_name", name);
	}
}

function loadName() {
	return new Promise((resolve) => {
		if (
			typeof chrome !== "undefined" &&
			chrome.storage &&
			chrome.storage.sync
		) {
			try {
				chrome.storage.sync.get("name", (res) => {
					if (res && res.name) resolve(res.name);
					else resolve(null);
				});
			} catch (e) {
				resolve(localStorage.getItem("space_name"));
			}
		} else {
			resolve(localStorage.getItem("space_name"));
		}
	});
}

// ---------- Name prompt & UI ----------
async function ensureName() {
	let name = await loadName();
	if (!name) {
		name = prompt("What's your name?");
		if (!name) name = "Guest";
		saveName(name);
	}
	document.getElementById("greeting").textContent = `Welcome, ${name}`;
	return name;
}

document.getElementById("change-name").addEventListener("click", async () => {
	const newName = prompt("Enter a new name:");
	if (newName) {
		saveName(newName);
		document.getElementById("greeting").textContent = `Welcome, ${newName}`;
	}
});

// ---------- DuckDuckGo search ----------
const form = document.getElementById("search-form");
const input = document.getElementById("search");

form.addEventListener("submit", (e) => {
	e.preventDefault();
	const q = input.value.trim();
	if (!q) return;
	// open DduckDuckGo in current tab (newtab override allows navigating)
	location.href = `https://duckduckgo.com/?q=${encodeURIComponent(q)}`;
});

// auto-focus input for quick search
input.autofocus = true;
window.addEventListener("load", () => {
	setTimeout(() => input.focus(), 120); // small delay to ensure focus in extension context
});

// ---------- SVG starfield ----------
const svg = document.getElementById("space");
let width = window.innerWidth,
	height = window.innerHeight;
svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

const STAR_COUNT = Math.floor((width * height) / 7000); // density scales with resolution
const stars = []; // holds star objects

function rand(min, max) {
	return Math.random() * (max - min) + min;
}

// create stars
function initStars() {
	// clear
	while (svg.firstChild) svg.removeChild(svg.firstChild);
	stars.length = 0;

	for (let i = 0; i < STAR_COUNT; i++) {
		const r = Math.random() < 0.02 ? rand(1.2, 2.8) : rand(0.4, 1.1); // a few bigger stars
		const x = Math.random() * width;
		const y = Math.random() * height;
		const speed = rand(0.15, 0.9) * (r * 0.9); // speed tied to size
		const twinkle = Math.random() < 0.25 ? rand(1800, 4000) : null; // optional twinkle period ms

		// circle element
		const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
		c.setAttribute("cx", x);
		c.setAttribute("cy", y);
		c.setAttribute("r", r);
		c.setAttribute("fill", "white");
		c.setAttribute("fill-opacity", (Math.random() * 0.7 + 0.2).toString());
		c.style.willChange = "transform, opacity";
		svg.appendChild(c);

		stars.push({
			el: c,
			x,
			y,
			r,
			speed,
			twinkle,
			twinklePhase: Math.random() * 10000,
		});
	}
}

// animate stars by updating cy; a subtle parallax scaling effect
let last = performance.now();
function animate(now) {
	const dt = now - last;
	last = now;

	for (let s of stars) {
		// move downward
		s.y += s.speed * (dt * 0.06); // tuned multiplier for pleasant speed

		// wrap
		if (s.y - s.r > height) {
			s.y = -10 - Math.random() * 60;
			s.x = Math.random() * width;
		}

		// twinkle (optional)
		if (s.twinkle) {
			const phase = (s.twinklePhase + now) % s.twinkle;
			const t = Math.abs(Math.sin((phase / s.twinkle) * Math.PI * 2));
			s.el.setAttribute("fill-opacity", (0.4 + t * 0.6).toFixed(3));
		}

		// slight horizontal slow drift for depth
		s.x += Math.sin(now * 0.0001 * s.r) * 0.02 * (s.r / 1.5);

		s.el.setAttribute("cx", s.x);
		s.el.setAttribute("cy", s.y);
	}

	requestAnimationFrame(animate);
}

// handle resize: update svg viewport and re-init stars for density
function onResize() {
	width = window.innerWidth;
	height = window.innerHeight;
	svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
	// recompute star count and recreate
	initStars();
}

window.addEventListener("resize", debounce(onResize, 150));

// utility debounce
function debounce(fn, delay) {
	let t;
	return (...a) => {
		clearTimeout(t);
		t = setTimeout(() => fn(...a), delay);
	};
}

// kick off
(async function () {
	await ensureName();
	initStars();
	requestAnimationFrame(animate);
})();
