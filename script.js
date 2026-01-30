const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const celebration = document.getElementById('celebration');
const options = document.querySelector('.options');

// Button starts in normal flow, moves to fixed/absolute on interaction
// Set initial position relative to the options container if possible, 
// or let it sit naturally then switch to absolute on first move.
// Actually, keeping it in flow initially is better, then switch to fixed/absolute on interaction.
// Let's keep it simple: initial state is in CSS flow. On mouseover, we make it fixed/absolute to viewport to allow full screen movement.

const moveButton = (e) => {
    // Get button dimensions
    const btnRect = noBtn.getBoundingClientRect();
    const btnWidth = btnRect.width;
    const btnHeight = btnRect.height;

    // Get mouse/touch position
    let mouseX, mouseY;
    if (e && e.type.includes('touch')) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
    } else if (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
    } else {
        // Fallback if event is missing
        mouseX = btnRect.left + btnWidth / 2;
        mouseY = btnRect.top + btnHeight / 2;
    }

    // Determine move direction (away from mouse)
    const btnCenterX = btnRect.left + btnWidth / 2;
    const btnCenterY = btnRect.top + btnHeight / 2;

    let deltaX = btnCenterX - mouseX;
    let deltaY = btnCenterY - mouseY;

    // If cursor is right on center (rare), default to random
    if (deltaX === 0 && deltaY === 0) {
        deltaX = Math.random() - 0.5;
        deltaY = Math.random() - 0.5;
    }

    // Normalize vector
    const angle = Math.atan2(deltaY, deltaX);

    // Move distance (approx 100px to enable "running away" effectively)
    // User asked for around 50px, but 50px might overlap cursor if moving fast. 
    // We'll use a range 50-150px.
    const distance = 50 + Math.random() * 100;

    let newX = btnRect.left + (Math.cos(angle) * distance);
    let newY = btnRect.top + (Math.sin(angle) * distance);

    // Boundary constraints
    const padding = 20;
    const maxX = window.innerWidth - btnWidth - padding;
    const maxY = window.innerHeight - btnHeight - padding;

    // Check boundaries and enforce strict clamping
    // This ensures it NEVER goes off screen
    if (newX < padding) newX = padding;
    if (newX > maxX) newX = maxX;

    if (newY < padding) newY = padding;
    if (newY > maxY) newY = maxY;

    // Apply new position
    noBtn.style.position = 'fixed';
    noBtn.style.left = `${newX}px`;
    noBtn.style.top = `${newY}px`;
};

// Handle window resize to keep button in view
window.addEventListener('resize', () => {
    const btnRect = noBtn.getBoundingClientRect();
    const maxX = window.innerWidth - btnRect.width - 20;
    const maxY = window.innerHeight - btnRect.height - 20;

    let currentLeft = parseFloat(noBtn.style.left) || 0;
    let currentTop = parseFloat(noBtn.style.top) || 0;

    if (currentLeft > maxX) noBtn.style.left = `${maxX}px`;
    if (currentTop > maxY) noBtn.style.top = `${maxY}px`;
});

noBtn.addEventListener('mouseover', moveButton);
noBtn.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent clicking
    moveButton();
});
noBtn.addEventListener('click', (e) => {
    e.preventDefault();
    moveButton();
});

yesBtn.addEventListener('click', () => {
    // Hide buttons
    options.style.display = 'none';

    // Show celebration message
    celebration.classList.remove('hidden');

    // Change GIF to happy/kissing one
    document.getElementById('valentineGif').src = "https://media.tenor.com/gUiu1zyxfzYAAAAi/bear-kiss-bear-kisses.gif";

    // Play music
    const music = document.getElementById('bgMusic');
    music.volume = 0.5; // Set volume to 50%
    music.play().catch(e => console.log("Audio play failed (browser policy):", e));

    // Confetti!
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ff4d6d', '#ff8fa3', '#fff0f3']
        });

        // Continuous confetti for a few seconds
        const duration = 3000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const interval = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { particleCount, origin: { x: Math.random(), y: Math.random() - 0.2 } }));
        }, 250);
    }
});
