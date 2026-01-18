const api = "/api";

const list = document.getElementById("list");
const balance = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

const txCountEl = document.getElementById("txCount");
const avgExpenseEl = document.getElementById("avgExpense");
const savingsRateEl = document.getElementById("savingsRate");
const savingsLabelEl = document.querySelector(".small-label.success");

const lineCanvas = document.getElementById("spendingLineChart");

let chart;

/* ----------------- DASHBOARD ----------------- */

async function load() {
  const txs = await fetch(api + "/transactions").then(r => r.json());
  const s = await fetch(api + "/summary").then(r => r.json());

  const income = Number(s.income) || 0;
  const expense = Number(s.expense) || 0;
  const balanceVal = Number(s.balance) || 0;

  list.innerHTML = "";

  const expenseTimeline = [];
  const labels = [];

  txs.forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="transaction-desc">${t.description}</span>
      <span class="transaction-amount ${t.type}">
        ${t.type === "income" ? "+" : "-"}₹${Number(t.amount).toFixed(2)}
      </span>`;
    list.appendChild(li);

    if (t.type === "expense") {
      expenseTimeline.push(Number(t.amount));
      labels.push(t.date ? new Date(t.date).toLocaleDateString() : "Tx");
    }
  });

  balance.textContent = "₹" + balanceVal.toFixed(2);
  incomeEl.textContent = "₹" + income.toFixed(2);
  expenseEl.textContent = "₹" + expense.toFixed(2);

  txCountEl.textContent = txs.length;

  const expenses = txs.filter(t => t.type === "expense");
  const avg = expenses.length
    ? expenses.reduce((a, b) => a + Number(b.amount), 0) / expenses.length
    : 0;
  avgExpenseEl.textContent = "₹" + avg.toFixed(2);

  let rate = 0;
  let label = "";

  if (income === 0 && expense > 0) {
    label = "No income yet";
    rate = 0;
  } else if (income > 0 && expense > income) {
    rate = ((income - expense) / income) * 100;
    label = "Overspending";
  } else if (income > 0) {
    rate = ((income - expense) / income) * 100;
    label = rate >= 20 ? "Great job!" : "Can improve";
  }

  savingsRateEl.textContent = rate.toFixed(1) + "%";
  savingsLabelEl.textContent = label;

  drawChart(labels, expenseTimeline);
}

/* ----------------- CHART ----------------- */

function drawChart(labels, data) {
  if (chart) chart.destroy();

  if (!labels.length) {
    lineCanvas.style.display = "none";
    return;
  }

  lineCanvas.style.display = "block";

  chart = new Chart(lineCanvas, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Expenses",
        data,
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        backgroundColor: "rgba(20,184,166,0.15)",
        borderColor: "#14b8a6",
        pointBackgroundColor: "#14b8a6",
        pointRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          ticks: {
            color: "#94a3b8",
            callback: v => "₹" + v
          }
        }
      }
    }
  });
}

/* ----------------- MODAL ----------------- */

const openModalBtn = document.getElementById("openModal");
const closeModalBtn = document.getElementById("closeModal");
const modal = document.getElementById("modal");
const addBtn = document.getElementById("add");

const typeEl = document.getElementById("typeSelect");
const descEl = document.getElementById("desc");
const amountEl = document.getElementById("amount");
const categoryEl = document.getElementById("categoryInput");

if (openModalBtn && modal) {
  openModalBtn.addEventListener("click", () => {
    modal.classList.remove("hidden");
  });
}

if (closeModalBtn && modal) {
  closeModalBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
  });
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) {
    modal.classList.add("hidden");
  }
});

modal.addEventListener("click", e => {
  if (e.target === modal) modal.classList.add("hidden");
});

if (addBtn) {
  addBtn.addEventListener("click", async () => {
    if (!descEl.value || !amountEl.value) {
      alert("Please fill all fields");
      return;
    }

    await fetch(api + "/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: typeEl.value,
        description: descEl.value,
        amount: Number(amountEl.value),
        category: categoryEl.value
      })
    });

    modal.classList.add("hidden");

    descEl.value = "";
    amountEl.value = "";

    load();
  });
}

/* ----------------- DROPDOWNS ----------------- */

document.querySelectorAll(".custom-dropdown").forEach(dropdown => {
  const selected = dropdown.querySelector(".dropdown-selected");
  const items = dropdown.querySelectorAll(".dropdown-item");
  const inputId = dropdown.dataset.input;
  const hiddenInput = document.getElementById(inputId);

  selected.addEventListener("click", () => {
    dropdown.classList.toggle("open");
  });

  items.forEach(item => {
    item.addEventListener("click", () => {
      selected.textContent = item.textContent;
      hiddenInput.value = item.dataset.value;
      dropdown.classList.remove("open");
    });
  });
});

document.addEventListener("click", e => {
  document.querySelectorAll(".custom-dropdown").forEach(d => {
    if (!d.contains(e.target)) d.classList.remove("open");
  });
});

/* ----------------- INIT ----------------- */

load();

/* ----------------- CLEAR ALL (ADDED) ----------------- */

const clearAllBtn = document.getElementById("clearAllBtn");

if (clearAllBtn) {
  clearAllBtn.addEventListener("click", async () => {
    if (!confirm("Clear all transactions?")) return;

    await fetch(api + "/transactions", { method: "DELETE" });
    load();
  });
}

/* ----------------- QUICK TIPS ----------------- */

const tips = [
  ["Track every expense to understand your spending patterns", "Review subscriptions monthly to cut unnecessary costs"],
  ["Aim for a 20% savings rate for long-term financial health", "Set a monthly budget and stick to it"],
  ["Create an emergency fund with 3–6 months of expenses", "Automate your savings so you don’t forget"],
  ["Avoid impulse purchases — wait 24 hours before buying", "Separate needs from wants when spending"],
  ["Pay off high-interest debt as a priority", "Avoid minimum payments on credit cards"],
  ["Invest early to benefit from compounding", "Diversify your investments to reduce risk"],
  ["Use cash-back wisely — not as an excuse to spend", "Compare prices before large purchases"],
  ["Track net worth quarterly to see long-term progress", "Rebalance your portfolio once a year"],
  ["Save first, spend later — pay yourself before anything else", "Increase savings when income increases"],
  ["Have a clear financial goal: home, travel, retirement", "Review your goals every 6 months"]
];

let tipIndex = 0;
const tipsList = document.getElementById("tipsList");
const tipsCard = document.getElementById("tipsCard");

function renderTip() {
  if (!tipsList) return;

  tipsList.style.opacity = 0;

  setTimeout(() => {
    tipsList.innerHTML = tips[tipIndex]
      .map(t => `<li>${t}</li>`)
      .join("");

    tipsList.style.opacity = 1;
    tipIndex = (tipIndex + 1) % tips.length;
  }, 300);
}

if (tipsList && tipsCard) {
  renderTip();
  let tipInterval = setInterval(renderTip, 10000);

  function resetTipInterval() {
    clearInterval(tipInterval);
    tipInterval = setInterval(renderTip, 10000);
  }

  let startX = 0;
  let isSwiping = false;

  tipsCard.addEventListener("touchstart", e => {
    startX = e.touches[0].clientX;
    isSwiping = true;
  });

  tipsCard.addEventListener("touchend", e => {
    if (!isSwiping) return;
    handleSwipe(e.changedTouches[0].clientX - startX);
    isSwiping = false;
  });

  tipsCard.addEventListener("mousedown", e => {
    startX = e.clientX;
    isSwiping = true;
  });

  tipsCard.addEventListener("mouseup", e => {
    if (!isSwiping) return;
    handleSwipe(e.clientX - startX);
    isSwiping = false;
  });

  function handleSwipe(deltaX) {
    if (Math.abs(deltaX) < 50) return;

    if (deltaX < 0) {
      tipIndex = (tipIndex + 1) % tips.length;
    } else {
      tipIndex = (tipIndex - 1 + tips.length) % tips.length;
    }

    renderTip();
    resetTipInterval();
  }
}
