import {renderPagination, updatePaginationInfo} from "../../../../utils/pagination.js";
import {debounce, titleCase} from "../../../../utils/utils.js";
import {
    getAllUsers,
    deactivateUser as deactivateUserAPI
} from "../../services/userService.js";

const users = document.getElementById('users');
const pagination = document.getElementById('pagination');
const paginationInfo = document.getElementById('paginationInfo');
const message = document.getElementById("usersMessage");
const searchInput = document.getElementById('searchInput');

let currentPage = 1;
const limit = 10;
let totalPage = 0;

async function fetchUsers(page = 1) {
    try {
        const query = searchInput.value.toLowerCase().trim();
        const result = await getAllUsers(page, limit, query);

        if (result.status !== 'success') {
            throw new Error(result.message || "Failed to fetch users");
        }

        renderTable(result);
    } catch (error) {
        message.textContent = error.message;
        message.classList.add('alert', 'alert-danger');
        console.log(error);
    }
}

users.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-user-id]");

    if(!button){
        return;
    }

    const selectedUserId = button.dataset.userId;
    const result = await deactivateUserAPI(selectedUserId);

    if(result.status === "success"){
        await fetchUsers();
    }
});


function renderTable(result){
    pagination.innerHTML = '';

    currentPage = result.pagination.page;
    totalPage = result.pagination.totalPages;

    if (result.users.length === 0) {
        users.innerHTML = `
                    <tr>
                        <td colspan="4" class="text-center text-muted py-4">
                            No Users found.
                        </td>
                    </tr>
                `;
    } else {
        users.innerHTML = result.users.map(item => `
                    <tr>
                        <td>${item.name}</td>
                        <td>${item.email}</td>
                        <td>${titleCase(item.role)}</td>
                        <td>
                            <button class="btn ${item.is_active? "btn-outline-danger": "btn-outline-success"} btn-sm" data-user-id="${item.id}">${item.is_active? "Deactivate": "Activate"}</button>
                        </td>
                    </tr>
                `).join('');

        renderPagination({
            container: pagination,
            currentPage,
            totalPage: totalPage,
            onPageChange: fetchUsers
        });
    }

    updatePaginationInfo({
        element: paginationInfo,
        currentPage,
        limit: limit,
        total: result.pagination.total || 0,
        currentCount: result.users.length
    });
}

window.addEventListener('DOMContentLoaded', () => {
    fetchUsers(1);
});

const debouncedSearch = debounce(() => {
    fetchUsers(1);
}, 400);

searchInput.addEventListener('input', debouncedSearch);
