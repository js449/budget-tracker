// ===================
// 1. INITIALIZE STATE
// ===================
let transactions = [];
let balance = 0;

// Load saved data from localStorage on page load
loadData();

// =========================
// 2. SET UP MAIN CONTAINER
// =========================
//const app = document.getElementById("app");
const app = document.querySelector("app");

// =======
// Title
// =======
const title = document.createElement("h1");
title.textContent = "💰 Budget Tracker";
title.style.textAlign = "center";
app.appendChild(title);

// ================
// Balance Display
// ================
const balanceDisplay = document.createElement("h2");
balanceDisplay.id = "balance";
balanceDisplay.style.textAlign = "center";
app.appendChild(balanceDisplay);
updateBalance(); // Initial display

// ============
// Form Section
// ============
const form = document.createElement("form");
form.id = "transaction-form";
form.style.cssText = `
  margin: 20px auto;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

// Create input fields inside form
const descInput = document.createElement("input");
descInput.type = "text";
descInput.placeholder = "Description";
descInput.required = true;

const amountInput = document.createElement("input");
amountInput.type = "number";
amountInput.placeholder = "Amount";
amountInput.required = true;

const moneyType = ["income", "expense"];
const typeSelect = document.createElement("select");
moneyType.forEach((type) => {
  const option = document.createElement("option");
  option.value = type;
  option.textContent = type.charAt(0).toUpperCase() + type.slice(1);
  typeSelect.appendChild(option);
});

// Submit Button
const submitBtn = document.createElement("button");
submitBtn.type = "submit";
submitBtn.textContent = "Add Transaction";

// Append all elements to form and app
form.appendChild(descInput);
form.appendChild(amountInput);
form.appendChild(typeSelect);
form.appendChild(submitBtn);
app.appendChild(form);

// ==========================
// Transaction List Section
// ==========================
const transactionList = document.createElement("ul");
transactionList.id = "transaction-list";
transactionList.style.cssText = `
  max-width: 400px;
  margin: 20px auto;
  list-style: none;
  padding: 0;
`;
app.appendChild(transactionList);

// ===================
// 3. FORM SUBMISSION
// ===================
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const description = descInput.value.trim();
  const amount = parseFloat(amountInput.value);
  const type = typeSelect.value;

  if (!description || isNaN(amount)) {
    alert("Please enter valid description and amount.");
    return;
  }

  const transaction = {
    id: Date.now(), // unique ID
    description,
    amount: type === "income" ? amount : -amount,
    type,
  };

  // Update data
  transactions.push(transaction);
  balance += transaction.amount;

  // Update UI & storage
  updateBalance();
  renderTransactions();
  saveData();

  form.reset(); // Clear the form
});

// ======================
// 4. BALANCE UPDATER
// ======================
function updateBalance() {
  balanceDisplay.textContent = `Balance: $${balance.toFixed(2)}`;
  balanceDisplay.style.color = balance >= 0 ? "green" : "red";
}

// ==========================
// 5. RENDER TRANSACTIONS
// ==========================
function renderTransactions() {
  transactionList.innerHTML = ""; // Clear list before rendering

  transactions.forEach((t) => {
    const li = document.createElement("li");
    li.innerHTML = `
      ${t.description} - $${Math.abs(t.amount).toFixed(2)} (${t.type})
      <button data-id="${
        t.id
      }" style="margin-left:10px; background:red; color:white; border:none; padding:2px 6px; cursor:pointer;">
        Delete
      </button>
    `;
    li.style.color = t.type === "income" ? "green" : "red";
    li.style.padding = "5px 0";
    li.style.borderBottom = "1px solid #ddd";
    transactionList.appendChild(li);
  });

  // Add delete functionality
  transactionList.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-id"));
      deleteTransaction(id);
    });
  });
}

// ======================
// 6. DELETE TRANSACTION
// ======================
function deleteTransaction(id) {
  const t = transactions.find((t) => t.id === id);
  if (!t) return;

  // Update state
  balance -= t.amount;
  transactions = transactions.filter((t) => t.id !== id);

  // Refresh
  updateBalance();
  renderTransactions();
  saveData();
}

// ==================
// 7. STORAGE HELPERS
// ==================
function saveData() {
  localStorage.setItem(
    "budgetTrackerData",
    JSON.stringify({ transactions, balance })
  );
}

function loadData() {
  const data = JSON.parse(localStorage.getItem("budgetTrackerData"));
  if (data) {
    transactions = data.transactions;
    balance = data.balance;
  }
}

// =============
// 8. INIT RENDER
// =============
renderTransactions();
