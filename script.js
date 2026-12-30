const display = document.getElementById("display");
const keys = document.getElementById("keys");

const MAX_DIGITS = 12;

let current = "0";      // number shown on the display
let previous = null;    // first number of the calculation
let operator = null;    // selected operator: + - * /
let startNew = true;    // true when the next digit starts a new number

function calculate(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  return b === 0 ? NaN : a / b;
}

// Rounding removes small decimal errors, e.g. 0.1 + 0.2 = 0.30000000000000004
function format(number) {
  if (!Number.isFinite(number)) return "Error";
  return String(Number(number.toPrecision(MAX_DIGITS)));
}

function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  startNew = true;
}

function inputDigit(digit) {
  if (startNew) {
    current = digit;
    startNew = false;
  } else if (current.replace(/\D/g, "").length < MAX_DIGITS) {
    current = current === "0" ? digit : current + digit;
  }
}

function inputDot() {
  if (startNew) {
    current = "0.";
    startNew = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
}

function backspace() {
  if (startNew) return;
  current = current.slice(0, -1) || "0";
}

function percent() {
  current = format(Number(current) / 100);
  startNew = true;
}

function solve() {
  current = format(calculate(previous, Number(current), operator));
  previous = null;
  operator = null;
  startNew = true;
}

let operatorJustPressed = false;

function chooseOperator(op) {
  // Pressing two operators in a row only changes the operator
  if (operator && !operatorJustPressed) solve();
  if (current === "Error") return;
  previous = Number(current);
  operator = op;
  startNew = true;
}

function press(key) {
  if (current === "Error") clearAll();

  if (/^\d$/.test(key)) inputDigit(key);
  else if (key === ".") inputDot();
  else if (key === "C") clearAll();
  else if (key === "Backspace") backspace();
  else if (key === "%") percent();
  else if (key === "=") {
    if (operator) solve();
  } else chooseOperator(key);

  operatorJustPressed = "+-*/".includes(key);
  display.textContent = current.replace("-", "−");
  display.classList.toggle("long", current.length > 13);
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button) press(button.dataset.key);
});

document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  let key = event.key;
  if (key === "Enter") key = "=";
  if (key === "Escape" || key === "c") key = "C";

  if (/^[\d.+\-*/%=C]$/.test(key) || key === "Backspace") {
    event.preventDefault();
    press(key);
  }
});
