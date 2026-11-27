const items = Array.from(
 document.querySelectorAll(".menu-item")
);
const screens = Array.from(
 document.querySelectorAll(".screen")
);
let selected = 0;
let currentScreen = "home";
function updateMenu() {
 items.forEach((item, index) => {
 item.classList.toggle(
 "selected",
 index === selected
 );
 });
 if (currentScreen === "home" && items[selected].focus) {
 items[selected].focus();
 }
}
function openScreen(name) {
 screens.forEach(screen => {
 screen.classList.toggle(
 "active",
 screen.id === name
 );
 });
 currentScreen = name;
 document.getElementById("left-key").textContent =
 name === "home" ? "Sair" : "Voltar";
 document.getElementById("center-key").textContent =
 name === "home" ? "Selecionar" : "OK";
}
function goBack() {
 if (currentScreen !== "home") {
 openScreen("home");
 updateMenu();
 }
}
function confirmSelection() {
 if (currentScreen === "home") {
 const target = items[selected].dataset.screen;
 openScreen(target);
 }
}
function moveSelection(direction) {
 if (currentScreen !== "home") return;
 selected += direction;
 if (selected < 0) selected = items.length - 1;
 if (selected >= items.length) selected = 0;
 updateMenu();
}
function goFullscreen() {
 const el = document.documentElement;
 const isFull = document.fullscreenElement ||
 document.webkitFullscreenElement ||
 document.mozFullScreenElement;
 if (isFull) return;
 try {
 const req = el.requestFullscreen ||
 el.webkitRequestFullscreen ||
 el.mozRequestFullScreen ||
 el.msRequestFullscreen;
 if (req) {
 const r = req.call(el);
 if (r && r.catch) r.catch(function() {});
 }
 } catch (e) {}
}
function getAction(key, code) {
 if (key === "ArrowUp" || key === "Up" || code === 38 || key === "2") return "up";
 if (key === "ArrowDown" || key === "Down" || code === 40 || key === "8") return "down";
 if (key === "Enter" || code === 13 || key === "MicrophoneToggle") return "ok";
 if (key === "SoftLeft" || key === "Backspace" || key === "Escape" || code === 27) return "back";
 return null;
}
document.addEventListener("keydown", function(event) {
 goFullscreen();
 const key = event.key;
 const code = event.keyCode || event.which;
 document.getElementById("keylog").textContent =
 "Tecla: " + key + " (" + code + ")";
 const action = getAction(key, code);
 if (action === null) {
 if (key.length === 1 && key >= "0" && key <= "9") {
 console.log("Tecla numérica:", key);
 }
 return;
 }
 event.preventDefault();
 if (action === "up") moveSelection(-1);
 else if (action === "down") moveSelection(1);
 else if (action === "ok") confirmSelection();
 else if (action === "back") goBack();
});
items.forEach(function(item, index) {
 item.addEventListener("click", function() {
 goFullscreen();
 selected = index;
 updateMenu();
 confirmSelection();
 });
});
updateMenu();
console.log("ZapKai iniciado!");
