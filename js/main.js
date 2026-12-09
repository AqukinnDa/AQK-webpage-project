const desktop = document.querySelector(".desktop");
let topZ = 10;
let placedCount = 0;

function clamp(value, min, max) {
    return Math.max(min, Math.min(value, max));
}

function bringToFront(box) {
    box.style.zIndex = ++topZ;
}

// First time a window appears: center it, offset a little so they cascade
function place(box) {
    const offset = (placedCount++ % 6) * 28;
    box.style.left = Math.max(0, (desktop.clientWidth - box.offsetWidth) / 2 + offset) + "px";
    box.style.top = 70 + offset + "px";
    box.dataset.placed = "yes";
}

function openWindow(box) {
    box.classList.remove("hidden");
    if (!box.dataset.placed) place(box);
    bringToFront(box);
    box.tabIndex = -1;
    box.focus();
}

function makeDraggable(box, handle) {
    let startX, startY, startLeft, startTop;

    handle.addEventListener("pointerdown", function (e) {
        if (e.target.closest(".closeBtn")) return;
        startX = e.clientX;
        startY = e.clientY;
        startLeft = box.offsetLeft;
        startTop = box.offsetTop;
        handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointermove", function (e) {
        if (!handle.hasPointerCapture(e.pointerId)) return;
        const maxLeft = desktop.clientWidth - box.offsetWidth;
        const maxTop = desktop.clientHeight - handle.offsetHeight;
        box.style.left = clamp(startLeft + e.clientX - startX, 0, maxLeft) + "px";
        box.style.top = clamp(startTop + e.clientY - startY, 0, maxTop) + "px";
    });
}

// Set up every window
document.querySelectorAll(".infoBox").forEach(function (box) {
    makeDraggable(box, box.querySelector(".infoHeader"));

    box.querySelector(".closeBtn").addEventListener("click", function () {
        box.classList.add("hidden");
    });

    box.addEventListener("pointerdown", function () {
        bringToFront(box);
    });

    // windows that start visible (the welcome window) get placed right away
    if (!box.classList.contains("hidden")) place(box);
});

// Icons open their window. With no matching window, the link works as normal.
document.addEventListener("click", function (e) {
    const icon = e.target.closest("[data-window]");
    if (!icon) return;

    const box = document.getElementById(icon.dataset.window);
    if (!box) {
        console.warn("No window found with id:", icon.dataset.window);
        return;
    }

    e.preventDefault();
    openWindow(box);
});