import {
    depositInAccount, emailTransaction,
    getTransactionHistory,
    transferFromAccount,
    withdrawFromAccount
} from "../../services/transactionService.js";
import {updatePaginationInfo, renderPagination} from "../../../../utils/pagination.js";
import {verifyAmount, titleCase} from "../../../../utils/utils.js";

const MESSAGE_SHOW_TIME = 5000;

const depositBtn = document.getElementById('deposit');
const withdrawBtn = document.getElementById('withdraw');
const transferBtn = document.getElementById('transfer');

depositBtn.disabled = true;
withdrawBtn.disabled = true;
transferBtn.disabled = true;

const deposit_amount = document.getElementById('deposit-amount');
const withdraw_amount = document.getElementById('withdraw-amount');
const transfer_amount = document.getElementById('transfer-amount');

deposit_amount.addEventListener('input', () => {
    depositBtn.disabled = deposit_amount.value === '';
});

withdraw_amount.addEventListener('input', () => {
    withdrawBtn.disabled = withdraw_amount.value === '';
});

transfer_amount.addEventListener('input', () => {
    transferBtn.disabled = transfer_amount.value === '';
});


// Transactions
depositBtn.addEventListener('click', async function deposit(e) {
    e.preventDefault();

    const amount = deposit_amount.value;
    const accountId = document.getElementById('select-deposit-to').value;
    const message = document.getElementById('deposit-message');

    if (!await verifyAmount(amount, message, accountId, 'deposit')) {
        return;
    }

    try {
        const data = await depositInAccount(accountId, amount);

        message.classList.remove("alert", "alert-danger");
        message.classList.add("alert", "alert-success");
        deposit_amount.value = "";
        depositBtn.disabled = true;


        fetchTransactionHistory();
        message.textContent = data.message;
        message.style.display = "block";
        setTimeout(() => {
            message.style.display = "none";
        }, MESSAGE_SHOW_TIME);
    } catch (error) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = error.message;
        console.log("Error:", error);
    }
});

withdrawBtn.addEventListener('click', async function withdraw(e) {
    e.preventDefault();

    const amount = withdraw_amount.value;
    const accountId = document.getElementById('select-withdraw-from').value;
    const message = document.getElementById('withdraw-message');

    if (!await verifyAmount(amount, message, accountId)) {
        return;
    }

    try {
        const data = await withdrawFromAccount(accountId, amount);


        message.classList.remove("alert", "alert-danger");
        message.classList.add("alert", "alert-success");
        withdraw_amount.value = "";
        withdrawBtn.disabled = true;

        fetchTransactionHistory();
        message.textContent = data.message;
        message.style.display = "block";
        setTimeout(() => {
            message.style.display = "none";
        }, MESSAGE_SHOW_TIME);
    } catch (error) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = error.message;
        console.log("Error:", error);
    }
});

transferBtn.addEventListener('click', async function transfer(e) {
    e.preventDefault();

    const amount = transfer_amount.value;
    const fromAccountId = document.getElementById('select-transfer-from').value;
    const toAccountId = document.getElementById('select-transfer-to').value;
    const message = document.getElementById('transfer-message');

    if (!await verifyAmount(amount, message, fromAccountId)) {
        return;
    }

    try {
        const data = await transferFromAccount(fromAccountId, toAccountId, amount);

        message.classList.remove("alert", "alert-danger");
        message.classList.add("alert", "alert-success");
        transfer_amount.value = "";
        transferBtn.disabled = true;

        fetchTransactionHistory();
        message.textContent = data.message;
        message.style.display = "block";
        setTimeout(() => {
            message.style.display = "none";
        }, MESSAGE_SHOW_TIME);
    } catch (error) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = error.message;
        console.log("Error:", error);
    }
});

// Transaction History
const transactions = document.getElementById('transactions');
const pagination = document.getElementById('pagination');
const paginationInfo = document.getElementById('paginationInfo');

export let currentPage = 1;
const limit = 10;
let totalPage = 0;

export async function fetchTransactionHistory(page = 1) {
    const message = document.getElementById("transactionHistoryMessage");
    try {
        pagination.innerHTML = '';
        const result = await getTransactionHistory(page, limit);

        currentPage = result.pagination.page;
        totalPage = result.pagination.totalPages;
        const options = {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }


        if (result.status !== 'success') {
            throw new Error(result.message || "Failed to fetch Transactions");
        }

        if (result.transactions.length === 0) {
            transactions.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        No transactions found.
                    </td>
                </tr>
            `;
        } else {
            transactions.innerHTML = result.transactions.map(item => `
                    <tr>
                        <td>${titleCase(item.type)}</td>
                        <td>
                            <span data-bs-toggle="tooltip"
                               data-bs-placement="top"
                               data-bs-custom-class="account-tooltip"
                               title="${item.from_account_number}"
                               style="cursor: pointer;">${item.sender || "-"}</span>
                        </td>
                        <td>
                            <span data-bs-toggle="tooltip"
                               data-bs-placement="top"
                               data-bs-custom-class="account-tooltip"
                               title="${item.to_account_number}"
                               style="cursor: pointer;">${item.receiver || "-"}</span>
                        </td>
                        <td class="">${item.amount}</td>
                        <td>${new Date(item.created_at).toLocaleString('en-US', options)}
                        </td>
                        <td><span class="badge center rounded-pill ${item.status === 'completed' ? 'bg-success' : (item.status === 'failed' ? 'bg-danger' : 'bg-warning')}">${item.status}</span></td>
                    </tr>
                `).join('');


            document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(element => {
                new bootstrap.Tooltip(element);
            });

            renderPagination({
                container: pagination,
                currentPage,
                totalPage: totalPage,
                onPageChange: fetchTransactionHistory
            });
        }

        updatePaginationInfo({
            element: paginationInfo,
            currentPage,
            limit: limit,
            total: result.pagination.total || 0,
            currentCount: result.transactions.length
        });
    } catch (error) {
        message.classList.add("alert", "alert-danger");
        message.innerText = error.message;
        console.log(error);
    }
}

// Email the Transactions
export async function showFilterButton(user_data) {
    const filterForm = document.querySelector('.transaction-email-section');
    const balance_container = document.getElementById('balance-container');
    const account_number = document.getElementById('account_number_label');
    const account_balance = document.getElementById('account_balance_label');
    const request_label = document.getElementById('request_label');

    if (user_data.role === 'manager') {
        filterForm.classList.add('hidden');
        balance_container.innerHTML = '';
        account_balance.innerHTML = '';
        account_number.innerHTML = '';
        request_label.innerHTML = `
            <h4 class="pt-2">Pending Account Requests</h4>
        `;
    }
}

const email = document.getElementById('emailHistoryButton');
email.addEventListener("click", async function email() {
    const message = document.getElementById('emailHistoryMessage');
    const button = document.getElementById('emailHistoryButton');

    const recordsElement = document.getElementById('emailRecordLimit');
    const typeElement = document.getElementById('emailTransactionType');
    const fromDateElement = document.getElementById('emailFromDate');
    const toDateElement = document.getElementById('emailToDate');

    const records = recordsElement.value;
    const type = typeElement.value;
    const fromDate = fromDateElement.value;
    const toDate = toDateElement.value;

    if (records === "" || Number(records) <= 0) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = "Please enter how many transaction you need, Empty or negative value not allowed";
        return;
    }

    if (fromDate && toDate && fromDate > toDate) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = "From date can not be after to date";
        return;
    }

    button.disabled = true;
    message.textContent = "Sending transaction history...";

    try {
        const result = await emailTransaction(records, type, fromDate, toDate);
        recordsElement.value = "";
        typeElement.value = "all";
        fromDateElement.value = null;
        toDateElement.value = null;

        message.classList.remove("alert", "alert-danger");
        message.classList.add("alert", "alert-success");
        message.textContent = `${result.message}`;
        message.style.display = "block";
        setTimeout(() => {
            message.style.display = "none";
        }, MESSAGE_SHOW_TIME);

    } catch (e) {
        message.classList.remove("alert", "alert-success");
        message.classList.add("alert", "alert-danger");
        message.textContent = e.message;
    } finally {
        button.disabled = false;
    }
});