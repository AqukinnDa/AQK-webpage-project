const box = document.querySelector("#welcomeBox");
const clostBtn = document.querySelector(".closeBtn");
let topZ = 1;

clostBtn.addEventListener("click", function() {
    box.classList.add("hidden");
});

document.querySelectorAll(".infoBox").forEach(function (box) {
    const handle = box.querySelector(".infoHeader");
    let startX, startY, originLeft, originTop;

    handle.addEventListener("pointerdown", function (e) {
        if (e.target.closest(".closeBtn")) return;

        startX = e.clientX;
        startY = e.clientY;
        originLeft = parseInt(box.style.left) || 0;
        originTop = parseInt(box.style.top) || 0;

        box.style.zIndex = ++topZ;
        handle.setPointerCapture(e.pointerId);
    });

    handle.addEventListener("pointermove", function (e) {
        if (!handle.hasPointerCapture(e.pointerId)) return;

        box.style.left = originLeft + (e.clientX - startX) + "px";
        box.style.top = originTop + (e.clientY - startY) + "px";
    });
});