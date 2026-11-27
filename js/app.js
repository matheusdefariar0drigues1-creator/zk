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
document.addEventListener("keydown", function(event) {
 const key = event.key;
 document.getElementById("keylog").textContent =
 "Tecla: " + key + " (" + event.keyCode + ")";
 switch (key) {
 case "ArrowUp":
 case "Up":
 event.preventDefault();
 moveSelection(-1);
 break;
 case "ArrowDown":
 case "Down":
 event.preventDefault();
 moveSelection(1);
 break;
 case "SoftRight":
 event.preventDefault();
 break;
 case "Enter":
 event.preventDefault();
 confirmSelection();
 break;
 case "SoftLeft":
 case "Backspace":
 case "Escape":
 event.preventDefault();
 goBack();
 break;
 case "0": case "1": case "2": case "3": case "4":
 case "5": case "6": case "7": case "8": case "9":
 console.log("Tecla numérica:", key);
 break;
 }
});
updateMenu();
console.log("ZapKai iniciado!");
