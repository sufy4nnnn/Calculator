const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const themeToggle = document.getElementById('themeToggle');
const buttons = document.querySelectorAll('.btn');

let currentValue = '0';
let previousValue = '';
let operator = null;
let shouldReset = false;

function formatNumber(value) {
  if (Number.isNaN(value) || !Number.isFinite(value)) {
    return 'Error';
  }

  const absValue = Math.abs(value);
  if (absValue >= 1e9 || (absValue > 0 && absValue < 1e-9)) {
    return value.toExponential(6).replace(/\.?0+e/, 'e');
  }

  const rounded = Number(value.toFixed(10));
  return String(rounded);
}

function updateDisplay() {
  expressionEl.textContent = previousValue && operator ? `${previousValue} ${operator}` : '0';
  resultEl.textContent = currentValue;
}

function clearAll() {
  currentValue = '0';
  previousValue = '';
  operator = null;
  shouldReset = false;
  updateDisplay();
}

function deleteLast() {
  if (currentValue === 'Error') {
    clearAll();
    return;
  }

  if (shouldReset) {
    currentValue = '0';
    shouldReset = false;
    updateDisplay();
    return;
  }

  if (currentValue.length <= 1 || (currentValue.length === 2 && currentValue.startsWith('-'))) {
    currentValue = '0';
  } else {
    currentValue = currentValue.slice(0, -1);
  }

  updateDisplay();
}

function appendNumber(value) {
  if (currentValue === 'Error') {
    clearAll();
  }

  if (shouldReset) {
    currentValue = '0';
    shouldReset = false;
  }

  if (value === '.') {
    if (currentValue.includes('.')) return;
    currentValue = currentValue === '0' ? '0.' : `${currentValue}.`;
    updateDisplay();
    return;
  }

  if (currentValue === '0') {
    currentValue = value;
  } else {
    currentValue += value;
  }

  updateDisplay();
}

function calculate() {
  if (!previousValue || !operator || currentValue === 'Error') {
    return;
  }

  const a = Number(previousValue);
  const b = Number(currentValue);
  let result;

  switch (operator) {
    case '+':
      result = a + b;
      break;
    case '-':
      result = a - b;
      break;
    case '*':
      result = a * b;
      break;
    case '/':
      if (b === 0) {
        currentValue = 'Error';
        previousValue = '';
        operator = null;
        updateDisplay();
        return;
      }
      result = a / b;
      break;
    default:
      return;
  }

  currentValue = formatNumber(result);
  previousValue = '';
  operator = null;
  shouldReset = true;
  updateDisplay();
}

function setOperator(nextOperator) {
  if (currentValue === 'Error') return;

  if (previousValue && operator && !shouldReset) {
    calculate();
  }

  previousValue = currentValue;
  operator = nextOperator;
  shouldReset = true;
  updateDisplay();
}

function applyPercentage() {
  const value = Number(currentValue);
  if (!Number.isFinite(value)) {
    currentValue = 'Error';
    updateDisplay();
    return;
  }

  currentValue = formatNumber(value / 100);
  updateDisplay();
}

function toggleSign() {
  if (currentValue === 'Error') return;

  const numericValue = Number(currentValue);
  currentValue = formatNumber(-numericValue);
  updateDisplay();
}

function toggleTheme() {
  document.body.classList.toggle('light');
  const icon = themeToggle.querySelector('.toggle-icon');
  icon.textContent = document.body.classList.contains('light') ? '☾' : '☀';
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const { value, action } = button.dataset;

    if (action === 'clear') {
      clearAll();
      return;
    }

    if (action === 'delete') {
      deleteLast();
      return;
    }

    if (action === 'percent') {
      applyPercentage();
      return;
    }

    if (action === 'sign') {
      toggleSign();
      return;
    }

    if (action === 'equals') {
      calculate();
      return;
    }

    if (button.classList.contains('number')) {
      appendNumber(value);
      return;
    }

    if (button.classList.contains('operator')) {
      setOperator(value);
    }
  });
});

themeToggle.addEventListener('click', toggleTheme);

document.addEventListener('keydown', (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    appendNumber(key);
    return;
  }

  if (key === '.') {
    appendNumber('.');
    return;
  }

  if (['+', '-', '*', '/'].includes(key)) {
    setOperator(key);
    return;
  }

  if (key === 'Enter' || key === '=') {
    calculate();
    return;
  }

  if (key === 'Backspace') {
    deleteLast();
    return;
  }

  if (key === 'Escape') {
    clearAll();
    return;
  }

  if (key === '%') {
    applyPercentage();
  }
});

updateDisplay();
