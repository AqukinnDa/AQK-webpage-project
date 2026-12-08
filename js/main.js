const box = document.querySelector("#welcomeBox");
const clostBtn = document.querySelector(".closeBtn");

clostBtn.addEventListener("click", function() {
    box.classList.add("hidden");
});