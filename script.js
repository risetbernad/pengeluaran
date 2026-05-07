const STORAGE_KEY = "rupiah-expenses";

const form = document.querySelector("#expenseForm");
const descriptionInput = document.querySelector("#description");
const amountInput = document.querySelector("#amount");
const dateInput = document.querySelector("#date");
const errorMessage = document.querySelector("#errorMessage");
const expenseList = document.querySelector("#expenseList");
const emptyState = document.querySelector("#emptyState");
const totalAmount = document.querySelector("#totalAmount");
const expenseCount = document.querySelector("#expenseCount");
const formTitle = document.querySelector("#formTitle");
const submitButton = document.querySelector("#submitButton");
const cancelEditButton = document.querySelector("#cancelEditButton");

const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

let expenses = loadExpenses();
let editingExpenseId = null;

dateInput.valueAsDate = new Date();
renderExpenses();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const date = dateInput.value;

  if (!description) {
    showError("Keterangan wajib diisi.");
    descriptionInput.focus();
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    showError("Nominal wajib berupa angka positif.");
    amountInput.focus();
    return;
  }

  if (!date) {
    showError("Tanggal wajib diisi.");
    dateInput.focus();
    return;
  }

  if (editingExpenseId) {
    expenses = expenses.map((expense) => {
      if (expense.id !== editingExpenseId) {
        return expense;
      }

      return {
        ...expense,
        description,
        amount,
        date,
        updatedAt: new Date().toISOString(),
      };
    });
  } else {
    expenses.unshift({
      id: crypto.randomUUID(),
      description,
      amount,
      date,
      createdAt: new Date().toISOString(),
    });
  }

  saveExpenses();
  renderExpenses();
  resetForm();
  descriptionInput.focus();
  showError("");
});

expenseList.addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit-id]");
  const deleteButton = event.target.closest("[data-delete-id]");

  if (editButton) {
    startEditing(editButton.dataset.editId);
    return;
  }

  if (!deleteButton) {
    return;
  }

  const expenseId = deleteButton.dataset.deleteId;
  expenses = expenses.filter((expense) => expense.id !== expenseId);

  if (editingExpenseId === expenseId) {
    resetForm();
  }

  saveExpenses();
  renderExpenses();
});

cancelEditButton.addEventListener("click", () => {
  resetForm();
  showError("");
});

function loadExpenses() {
  const savedExpenses = localStorage.getItem(STORAGE_KEY);

  if (!savedExpenses) {
    return [];
  }

  try {
    const parsedExpenses = JSON.parse(savedExpenses);
    return Array.isArray(parsedExpenses) ? parsedExpenses : [];
  } catch {
    return [];
  }
}

function saveExpenses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}

function renderExpenses() {
  expenseList.innerHTML = "";

  const total = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);
  totalAmount.textContent = rupiahFormatter.format(total);
  expenseCount.textContent = `${expenses.length} item`;
  emptyState.classList.toggle("hidden", expenses.length > 0);

  expenses.forEach((expense) => {
    const item = document.createElement("li");
    item.className = "expense-item";

    const info = document.createElement("div");
    info.className = "expense-info";

    const description = document.createElement("div");
    description.className = "expense-description";
    description.textContent = expense.description;

    const date = document.createElement("div");
    date.className = "expense-date";
    date.textContent = formatDate(expense.date);

    const actions = document.createElement("div");
    actions.className = "expense-actions";

    const amount = document.createElement("div");
    amount.className = "expense-amount";
    amount.textContent = rupiahFormatter.format(expense.amount);

    const actionButtons = document.createElement("div");
    actionButtons.className = "item-buttons";

    const editButton = document.createElement("button");
    editButton.className = "edit-button";
    editButton.type = "button";
    editButton.dataset.editId = expense.id;
    editButton.textContent = "Edit";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.dataset.deleteId = expense.id;
    deleteButton.textContent = "Hapus";

    actionButtons.append(editButton, deleteButton);
    info.append(description, date);
    actions.append(amount, actionButtons);
    item.append(info, actions);
    expenseList.appendChild(item);
  });
}

function startEditing(expenseId) {
  const selectedExpense = expenses.find((expense) => expense.id === expenseId);

  if (!selectedExpense) {
    return;
  }

  editingExpenseId = expenseId;
  descriptionInput.value = selectedExpense.description;
  amountInput.value = selectedExpense.amount;
  dateInput.value = selectedExpense.date;
  formTitle.textContent = "Edit Pengeluaran";
  submitButton.textContent = "Simpan Perubahan";
  cancelEditButton.classList.remove("hidden");
  descriptionInput.focus();
  showError("");
}

function resetForm() {
  editingExpenseId = null;
  form.reset();
  dateInput.valueAsDate = new Date();
  formTitle.textContent = "Tambah Pengeluaran";
  submitButton.textContent = "Tambah";
  cancelEditButton.classList.add("hidden");
}

function formatDate(dateValue) {
  const date = new Date(`${dateValue}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return dateValue;
  }

  return dateFormatter.format(date);
}

function showError(message) {
  errorMessage.textContent = message;
}
