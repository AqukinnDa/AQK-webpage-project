//elmnts and sets
const GIFT_HINTS = ["Food..?", 
    "Food!", 
    "Loves Food!!", 
    "Big and Greedy",
    "Always eating",
    "Such an expensive baby!",
    "How did you not get it..."
 ];

const lockWindow = document.getElementById("anivLock");
const giftWindow = document.getElementById("giftWindow");
const lockForm = document.getElementById("anivForm");
const lockInput = document.getElementById("anivPassword");
const lockMessage = document.getElementById("anivMessage");
const hintBtn = document.getElementById("anivHintBtn");
const giftBody = giftWindow.querySelector(".infoBody");
let hintIndex = 0;

//Decrypt
function fromB64(text) {
    return Uint8Array.from(atob(text), c => c.charCodeAt(0));
}

async function decryptGift(password) {
    const response = await fetch("data/gift.enc.json");
    if (!response.ok) throw new Error("Could not load gift file");
    const blob = await response.json();

    const keyMaterial = await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(password.trim().toLowerCase()),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    const key = await crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: fromB64(blob.salt), iterations: blob.iterations, hash: "SHA-256" },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        false,
        ["decrypt"]
    );

    const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: fromB64(blob.iv) },
        key,
        fromB64(blob.data)
    );

    return new TextDecoder().decode(plain);
}

// shake shaking when not supposed to shake fix
lockWindow.addEventListener("animationend", function () {
    lockWindow.classList.remove("shake");
});

//submit
lockForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    lockMessage.textContent = "Checking...";

    try {
        const html = await decryptGift(lockInput.value);
        showGift(html);
        lockWindow.classList.add("hidden");
        openWindow(giftWindow);
        lockInput.value = "";
        lockMessage.textContent = "";
    } catch (err) {
        if (err.name === "OperationError") {
            lockMessage.textContent = "Wrong password, try again.";
            lockInput.select();
            lockWindow.classList.remove("shake");
            void lockWindow.offsetWidth; 
            lockWindow.classList.add("shake");
        } else {
            console.error(err);
            lockMessage.textContent = "Couldn't load the gift file.";
        }
    }
});

//hints
hintBtn.addEventListener("click", function () {
    lockMessage.textContent = GIFT_HINTS[hintIndex];
    hintIndex = (hintIndex + 1) % GIFT_HINTS.length;
});

//focus on unlock
document.addEventListener("click", function (e) {
    if (e.target.closest('[data-window="anivLock"]')) {
        setTimeout(() => lockInput.focus(), 0);
    }
});

//gift folder box
function setupWindow(box) {
    makeDraggable(box, box.querySelector(".infoHeader"));
    box.querySelector(".closeBtn").addEventListener("click", () => box.classList.add("hidden"));
    box.addEventListener("pointerdown", () => bringToFront(box));
}

function showGift(html) {
    const holder = document.createElement("div");
    holder.innerHTML = html;

    holder.querySelectorAll(".infoBox").forEach(function (box) {
        const old = document.getElementById(box.id);   // in case she unlocks twice
        if (old) old.remove();
        desktop.appendChild(box);                      // moves it out of holder
        setupWindow(box);
    });

    giftBody.replaceChildren(...holder.childNodes);    // what's left, the file icons
}

//photo viewer
document.addEventListener("click", function (e) {
    const thumb = e.target.closest(".photoThumb");
    if (!thumb) return;

    const viewer = document.getElementById("photoViewer");
    const source = thumb.querySelector("img");
    const big = viewer.querySelector(".photoBody img");

    big.src = source.src;
    big.alt = source.alt;
    viewer.querySelector("h2").textContent = thumb.dataset.title + " - Photo Viewer";
    openWindow(viewer);
});