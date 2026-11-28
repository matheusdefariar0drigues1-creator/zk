(function () {
"use strict";

var VERSION = "0.2.0";
var STORE_KEY = "zapkai:v02";
var TAP_OPTIONS = [600, 900, 1200, 1500];
var TAP_KEY = "zapkai:v02:tap";
var multitapMs = 900;
try {
 var savedTap = parseInt(localStorage.getItem(TAP_KEY), 10);
 if (TAP_OPTIONS.indexOf(savedTap) !== -1) multitapMs = savedTap;
} catch (e) {}
var MODES = ["Abc", "abc", "ABC", "123"];
var SYMBOLS = [".", ",", "?", "!", "@", "-", "_", ":", ";",
 "(", ")", "'", "\"", "/", "+", "*"];
var MAP = {
 "1": [".", ",", "?", "!", "'", "-", "1"],
 "2": ["a", "b", "c", "á", "à", "â", "ã", "ç", "2"],
 "3": ["d", "e", "f", "é", "ê", "3"],
 "4": ["g", "h", "i", "í", "4"],
 "5": ["j", "k", "l", "5"],
 "6": ["m", "n", "o", "ó", "ô", "õ", "6"],
 "7": ["p", "q", "r", "s", "7"],
 "8": ["t", "u", "v", "ú", "ü", "8"],
 "9": ["w", "x", "y", "z", "9"],
 "0": [" ", "0"]
};

var CONTACTS = [
 { id: "ana", name: "Ana Souza", phone: "(00) 00000-0001" },
 { id: "bruno", name: "Bruno Lima", phone: "(00) 00000-0002" },
 { id: "carla", name: "Carla Mendes", phone: "(00) 00000-0003" },
 { id: "daniel", name: "Daniel Rocha", phone: "(00) 00000-0004" },
 { id: "eduarda", name: "Eduarda Alves", phone: "(00) 00000-0005" },
 { id: "fernando", name: "Fernando Costa", phone: "(00) 00000-0006" },
 { id: "gabriela", name: "Gabriela Dias", phone: "(00) 00000-0007" },
 { id: "henrique", name: "Henrique Matos", phone: "(00) 00000-0008" }
];

function el(id) { return document.getElementById(id); }

function esc(s) {
 return String(s).replace(/&/g, "&amp;")
 .replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function norm(s) {
 s = String(s).toLowerCase();
 try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
 catch (e) {}
 return s;
}

function two(n) { return (n < 10 ? "0" : "") + n; }

function fmtTime(ts) {
 var d = new Date(ts);
 var now = new Date();
 if (d.toDateString() === now.toDateString()) {
 return two(d.getHours()) + ":" + two(d.getMinutes());
 }
 return two(d.getDate()) + "/" + two(d.getMonth() + 1);
}

function contactById(id) {
 for (var i = 0; i < CONTACTS.length; i++) {
 if (CONTACTS[i].id === id) return CONTACTS[i];
 }
 return null;
}

/* ---------- Dados de teste (somente locais) ---------- */

function seed() {
 var now = new Date().getTime();
 return {
 chats: {
 ana: [{ from: "them", text: "Oi! Tudo bem?", ts: now - 3600000 }],
 bruno: [{ from: "them", text: "Reunião amanhã às 9h.", ts: now - 7200000 }],
 carla: [
 { from: "me", text: "Obrigado pelas fotos!", ts: now - 86400000 },
 { from: "them", text: "De nada!", ts: now - 86000000 }
 ]
 },
 unread: { ana: 1, bruno: 1 }
 };
}

function loadData() {
 try {
 var raw = localStorage.getItem(STORE_KEY);
 if (raw) {
 var d = JSON.parse(raw);
 if (d && d.chats && d.unread) return d;
 }
 } catch (e) {}
 return seed();
}

function saveData() {
 try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); }
 catch (e) {}
}

var data = loadData();

function lastMsg(id) {
 var list = data.chats[id] || [];
 return list.length ? list[list.length - 1] : null;
}

function conversationIds() {
 var ids = [];
 for (var id in data.chats) {
 if (data.chats.hasOwnProperty(id) && data.chats[id].length &&
 contactById(id)) ids.push(id);
 }
 ids.sort(function (a, b) { return lastMsg(b).ts - lastMsg(a).ts; });
 return ids;
}

/* ---------- Entrada de texto (múltiplos toques) ---------- */

function createInput() {
 return {
 text: "", mode: "Abc", lastKey: null, lastTime: 0, idx: 0, upper: false,
 reset: function () {
 this.text = ""; this.mode = "Abc";
 this.lastKey = null; this.idx = 0; this.upper = false;
 },
 backspace: function () {
 this.text = this.text.slice(0, -1);
 this.lastKey = null;
 },
 typeFrom: function (k, set) {
 var now = new Date().getTime();
 var ch;
 if (k === this.lastKey && now - this.lastTime < multitapMs &&
 this.text.length > 0) {
 this.idx = (this.idx + 1) % set.length;
 ch = this.upper ? set[this.idx].toUpperCase() : set[this.idx];
 this.text = this.text.slice(0, -1) + ch;
 } else {
 if (this.text.length >= 300) return;
 this.idx = 0;
 this.upper = (this.mode === "Abc" || this.mode === "ABC");
 ch = this.upper ? set[0].toUpperCase() : set[0];
 this.text += ch;
 if (this.mode === "Abc") this.mode = "abc";
 }
 this.lastKey = k;
 this.lastTime = now;
 },
 key: function (k) {
 if (k === "#") {
 this.mode = MODES[(MODES.indexOf(this.mode) + 1) % MODES.length];
 this.lastKey = null;
 return true;
 }
 if (k === "*") {
 this.typeFrom("*", SYMBOLS);
 return true;
 }
 if (k.length === 1 && k >= "0" && k <= "9") {
 if (this.mode === "123") {
 if (this.text.length < 300) this.text += k;
 this.lastKey = null;
 } else {
 this.typeFrom(k, MAP[k]);
 }
 return true;
 }
 return false;
 }
 };
}

function renderField(box, inp, placeholder, tail) {
 var t = inp.text;
 if (tail && t.length > tail) t = "…" + t.slice(-tail);
 box.innerHTML = t.length ?
 esc(t) + "_" :
 '<span class="ph">' + esc(placeholder) + "</span>";
}

/* ---------- Utilidades de interface ---------- */

function setSoft(l, c, r) {
 el("left-key").textContent = l;
 el("center-key").textContent = c;
 el("right-key").textContent = r;
}

function ensureVisible(list, item) {
 var top = item.offsetTop;
 var bottom = top + item.offsetHeight;
 if (top < list.scrollTop) {
 list.scrollTop = top - 4;
 } else if (bottom > list.scrollTop + list.clientHeight) {
 list.scrollTop = bottom - list.clientHeight + 4;
 }
}

function renderList(listEl, rows, sel, emptyText) {
 if (!rows.length) {
 listEl.innerHTML = '<div class="item">' + esc(emptyText) + "</div>";
 return;
 }
 var html = "";
 for (var i = 0; i < rows.length; i++) {
 html += '<div class="item' + (i === sel ? " sel" : "") + '">' +
 rows[i] + "</div>";
 }
 listEl.innerHTML = html;
 var node = listEl.children[sel];
 if (node) ensureVisible(listEl, node);
}

function clampMove(sel, d, n) {
 if (!n) return 0;
 sel += d;
 if (sel < 0) sel = n - 1;
 if (sel >= n) sel = 0;
 return sel;
}

var state = { screen: "home", chatId: null, chatFrom: "conversations" };

function show(name) {
 var all = document.querySelectorAll(".screen");
 for (var i = 0; i < all.length; i++) {
 if (all[i].id === name) all[i].classList.add("active");
 else all[i].classList.remove("active");
 }
 state.screen = name;
 screens[name].enter();
}

function setConnection(status) {
 el("connection").textContent =
 status === "online" ? "● Online" : "● Offline";
}

/* ---------- Telas ---------- */

var screens = {};

var menuItems = Array.prototype.slice.call(
 document.querySelectorAll(".menu-item")
);

screens.home = {
 sel: 0,
 enter: function () { this.paint(); setSoft("Sair", "Selecionar", "Menu"); },
 paint: function () {
 for (var i = 0; i < menuItems.length; i++) {
 if (i === this.sel) menuItems[i].classList.add("selected");
 else menuItems[i].classList.remove("selected");
 }
 if (menuItems[this.sel].focus) menuItems[this.sel].focus();
 },
 move: function (d) {
 this.sel = clampMove(this.sel, d, menuItems.length);
 this.paint();
 },
 ok: function () { show(menuItems[this.sel].getAttribute("data-screen")); },
 back: function () {}
};

screens.conversations = {
 sel: 0, ids: [],
 enter: function () { this.sel = 0; this.render(); setSoft("Voltar", "Abrir", ""); },
 render: function () {
 this.ids = conversationIds();
 var rows = [];
 for (var i = 0; i < this.ids.length; i++) {
 var id = this.ids[i];
 var m = lastMsg(id);
 var n = data.unread[id] || 0;
 rows.push(
 (n ? '<span class="badge">' + n + "</span>" : "") +
 '<div class="name">' + esc(contactById(id).name) + "</div>" +
 '<div class="sub">' + (m.from === "me" ? "Você: " : "") +
 esc(m.text) + " · " + fmtTime(m.ts) + "</div>"
 );
 }
 renderList(el("conv-list"), rows, this.sel, "Nenhuma conversa ainda.");
 },
 move: function (d) {
 this.sel = clampMove(this.sel, d, this.ids.length);
 this.render();
 },
 ok: function () {
 if (!this.ids.length) return;
 state.chatId = this.ids[this.sel];
 state.chatFrom = "conversations";
 show("chat");
 },
 back: function () { show("home"); }
};

screens.contacts = {
 input: createInput(), sel: 0, rows: [],
 enter: function () {
 this.input.reset(); this.sel = 0; this.render(); this.soft();
 },
 soft: function () { setSoft("Voltar", "Abrir", this.input.mode); },
 filter: function () {
 var q = norm(this.input.text);
 this.rows = [];
 for (var i = 0; i < CONTACTS.length; i++) {
 if (norm(CONTACTS[i].name).indexOf(q) !== -1) {
 this.rows.push(CONTACTS[i]);
 }
 }
 },
 render: function () {
 this.filter();
 renderField(el("search-box"), this.input, "Digite para pesquisar", 40);
 var rows = [];
 for (var i = 0; i < this.rows.length; i++) {
 rows.push('<div class="name">' + esc(this.rows[i].name) + "</div>" +
 '<div class="sub">' + esc(this.rows[i].phone) + "</div>");
 }
 if (this.sel >= rows.length) this.sel = 0;
 renderList(el("contact-list"), rows, this.sel, "Nenhum contato encontrado.");
 },
 onText: function () { this.sel = 0; this.render(); this.soft(); },
 move: function (d) {
 this.sel = clampMove(this.sel, d, this.rows.length);
 this.render();
 },
 ok: function () {
 if (!this.rows.length) return;
 state.chatId = this.rows[this.sel].id;
 state.chatFrom = "contacts";
 show("chat");
 },
 back: function () { show("home"); }
};

screens.chat = {
 input: createInput(),
 enter: function () {
 var c = contactById(state.chatId);
 el("chat-title").textContent = c ? c.name : "";
 this.input.reset();
 data.unread[state.chatId] = 0;
 saveData();
 this.renderMsgs();
 this.renderInput();
 this.soft();
 },
 soft: function () { setSoft("Voltar", "Enviar", this.input.mode); },
 renderMsgs: function () {
 var list = data.chats[state.chatId] || [];
 var html = "";
 if (!list.length) {
 html = '<div class="item">Sem mensagens. Digite e aperte Enviar.</div>';
 }
 for (var i = 0; i < list.length; i++) {
 html += '<div class="row ' + list[i].from + '"><div class="msg">' +
 esc(list[i].text) + '<span class="time">' +
 fmtTime(list[i].ts) + "</span></div></div>";
 }
 var box = el("msgs");
 box.innerHTML = html;
 box.scrollTop = box.scrollHeight;
 },
 renderInput: function () {
 renderField(el("chat-input"), this.input, "Escreva uma mensagem", 80);
 },
 onText: function () { this.renderInput(); this.soft(); },
 move: function (d) { el("msgs").scrollTop += d * 30; },
 ok: function () {
 var t = this.input.text.replace(/^\s+|\s+$/g, "");
 if (!t) return;
 if (!data.chats[state.chatId]) data.chats[state.chatId] = [];
 data.chats[state.chatId].push(
 { from: "me", text: t, ts: new Date().getTime() }
 );
 saveData();
 this.input.reset();
 this.renderMsgs();
 this.renderInput();
 this.soft();
 },
 back: function () { show(state.chatFrom); }
};

screens.settings = {
 sel: 0, confirming: false,
 enter: function () {
 this.sel = 0; this.confirming = false;
 this.render(); setSoft("Voltar", "OK", "");
 },
 render: function () {
 el("settings-info").innerHTML =
 "<p>Versão: " + VERSION + "</p>" +
 "<p>Plataforma: KaiOS</p>" +
 "<p>Teclado: Físico</p>" +
 "<p>Conexão: Offline (demonstração)</p>" +
 "<p>Rede do aparelho: " +
 (navigator.onLine ? "Online" : "Offline") + "</p>";
 renderList(el("settings-list"), [
 "Tempo entre toques: " + (multitapMs / 1000) + " s",
 this.confirming ?
 "Apertar OK de novo para restaurar" :
 "Restaurar dados de teste"
 ], this.sel, "");
 },
 move: function (d) {
 this.sel = clampMove(this.sel, d, 2);
 this.confirming = false;
 this.render();
 },
 ok: function () {
 if (this.sel === 0) {
 var i = TAP_OPTIONS.indexOf(multitapMs);
 multitapMs = TAP_OPTIONS[(i + 1) % TAP_OPTIONS.length];
 try { localStorage.setItem(TAP_KEY, String(multitapMs)); }
 catch (e) {}
 this.render();
 return;
 }
 if (!this.confirming) { this.confirming = true; this.render(); return; }
 data = seed();
 saveData();
 this.confirming = false;
 this.render();
 },
 back: function () { show("home"); }
};

/* ---------- Teclado ---------- */

var keyText = "Tecla: -";
var fsStatus = "FS: -";

function paintLog() {
 el("keylog").textContent = keyText + " | " + fsStatus;
}

function isFullscreen() {
 return !!(document.fullscreenElement ||
 document.webkitFullscreenElement ||
 document.mozFullScreenElement);
}

function goFullscreen() {
 if (isFullscreen()) { fsStatus = "FS: ok"; return; }
 var elm = document.documentElement;
 try {
 var req = elm.requestFullscreen ||
 elm.webkitRequestFullscreen ||
 elm.mozRequestFullScreen ||
 elm.msRequestFullscreen;
 if (!req) { fsStatus = "FS: sem suporte"; return; }
 fsStatus = "FS: pedido";
 var r = req.call(elm);
 if (r && r.then) {
 r.then(function () {
 fsStatus = "FS: ok"; paintLog();
 }, function () {
 fsStatus = "FS: recusado"; paintLog();
 });
 }
 } catch (e) {
 fsStatus = "FS: erro";
 }
}

function onFsChange() {
 fsStatus = isFullscreen() ? "FS: ok" : "FS: saiu";
 paintLog();
}
document.addEventListener("fullscreenchange", onFsChange);
document.addEventListener("mozfullscreenchange", onFsChange);
document.addEventListener("webkitfullscreenchange", onFsChange);

/* Normaliza a tecla: usa o nome e, se faltar, o código */
function normKey(event) {
 var k = event.key || "";
 var c = event.keyCode || event.which || 0;
 if (k === "*" || c === 170) return "*";
 if (k === "#" || c === 163) return "#";
 if (k.length > 1 && k !== "Unidentified") return k;
 if (k.length === 1) return k;
 if (c >= 48 && c <= 57) return String(c - 48);
 if (c >= 96 && c <= 105) return String(c - 96);
 return k;
}

function getAction(key, code, digitNav) {
 if (key === "ArrowUp" || key === "Up" || code === 38 ||
 (digitNav && key === "2")) return "up";
 if (key === "ArrowDown" || key === "Down" || code === 40 ||
 (digitNav && key === "8")) return "down";
 if (key === "Enter" || code === 13 || key === "MicrophoneToggle") return "ok";
 if (key === "SoftLeft" || key === "Backspace" ||
 key === "Escape" || code === 27) return "back";
 return null;
}

document.addEventListener("keyup", function () {
 goFullscreen();
 paintLog();
});

document.addEventListener("keydown", function (event) {
 goFullscreen();
 var key = normKey(event);
 var code = event.keyCode || event.which;
 keyText = "Tecla: " + (event.key || "") + " (" + code + ")";
 paintLog();
 var scr = screens[state.screen];

 if (scr.input) {
 if (key === "Backspace") {
 if (scr.input.text.length) {
 event.preventDefault();
 scr.input.backspace();
 scr.onText();
 return;
 }
 } else if (scr.input.key(key)) {
 event.preventDefault();
 scr.onText();
 return;
 }
 }

 var action = getAction(key, code, !scr.input);
 if (action === null) return;
 event.preventDefault();
 if (action === "up") scr.move(-1);
 else if (action === "down") scr.move(1);
 else if (action === "ok") scr.ok();
 else if (action === "back") scr.back();
});

for (var i = 0; i < menuItems.length; i++) {
 (function (index) {
 menuItems[index].addEventListener("click", function () {
 goFullscreen();
 screens.home.sel = index;
 screens.home.paint();
 screens.home.ok();
 });
 })(i);
}

setConnection("offline");
show("home");
console.log("ZapKai " + VERSION + " iniciado!");

})();
