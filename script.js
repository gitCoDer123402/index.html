// ---- State --------------------------------------------------------------
let current = "0";        // the number being typed / shown (kept as text)
let previous = null;      // the number entered before the operator
let operator = null;      // "+", "-", "*", "/" or null
let startNew = false;     // true = next digit starts a fresh number

// ---- Grab elements from the page ---------------------------------------
const display = document.getElementById("display");
const clearBtn = document.getElementById("clear");
const opButtons = document.querySelectorAll("[data-op]");

// ---- Helpers ------------------------------------------------------------
function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? NaN : a / b;
  }
  return b;
}

// Turn a number into nice display text (trims float noise like 0.30000000004)
function format(numberText) {
  if (numberText === "Error") return numberText;
  if (numberText.endsWith(".")) return numberText;    // keep "5." while typing
  const n = Number(numberText);
  if (!isFinite(n)) return "Error";
  return String(parseFloat(n.toPrecision(9)));
}

function updateDisplay() {
  display.textContent = format(current);
  // Shrink the text when the number gets long
  display.style.fontSize = current.length > 6 ? "56px" : "80px";
  // AC = clear All, C = clear just the current entry
  clearBtn.textContent = current !== "0" && !startNew ? "C" : "AC";
  // Highlight the active operator button
  opButtons.forEach(btn =>
    btn.classList.toggle("selected", btn.dataset.op === operator && startNew)
  );
}

// ---- What each kind of key does ----------------------------------------
function inputDigit(d) {
  if (startNew || current === "0" || current === "Error") {
    current = d;
    startNew = false;
  } else if (current.replace(/[-.]/g, "").length < 9) {   // max 9 digits
    current += d;
  }
}

function inputDecimal() {
  if (startNew || current === "Error") { current = "0."; startNew = false; return; }
  if (!current.includes(".")) current += ".";
}

function chooseOperator(op) {
  // If we already have "5 +" and typed "3", pressing another op computes 8 first
  if (operator && !startNew) {
    current = String(calculate(Number(previous), Number(current), operator));
  }
  previous = current;
  operator = op;
  startNew = true;
}

function equals() {
  if (!operator) return;
  current = String(calculate(Number(previous), Number(current), operator));
  operator = null;
  previous = null;
  startNew = true;
}

function clear() {
  if (clearBtn.textContent === "C") {
    current = "0";              // C: only clear what you're typing
  } else {
    current = "0"; previous = null; operator = null; startNew = false;  // AC: everything
  }
}

function toggleSign() {
  if (current === "0" || current === "Error") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
}

function percent() {
  current = String(Number(current) / 100);
}

// ---- Wire up the buttons -----------------------------------------------
// One listener on the whole keypad ("event delegation") instead of 19 listeners.
document.querySelector(".keys").addEventListener("click", event => {
  const btn = event.target.closest("button");
  if (!btn) return;

  const { num, op, action } = btn.dataset;   // reads data-num / data-op / data-action

  if (num !== undefined)          inputDigit(num);
  else if (op)                    chooseOperator(op);
  else if (action === "decimal")  inputDecimal();
  else if (action === "equals")   equals();
  else if (action === "clear")    clear();
  else if (action === "sign")     toggleSign();
  else if (action === "percent")  percent();

  updateDisplay();
});

// ---- Bonus: keyboard support -------------------------------------------
document.addEventListener("keydown", e => {
  const k = e.key;
  if (/^[0-9]$/.test(k)) inputDigit(k);
  else if ("+-*/".includes(k)) chooseOperator(k);
  else if (k === "." || k === ",") inputDecimal();
  else if (k === "Enter" || k === "=") { e.preventDefault(); equals(); }
  else if (k === "Escape") clear();
  else if (k === "%") percent();
  else if (k === "Backspace") current = current.length > 1 ? current.slice(0, -1) : "0";
  else return;
  updateDisplay();
});

updateDisplay();
