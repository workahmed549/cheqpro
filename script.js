
// =====================================
// CHEQUEPRO - CHEQUE MANAGEMENT SYSTEM
// =====================================

const STORAGE_KEY = "chequeProRecords";


// 1. GET HTML ELEMENTS

const payeeInput = document.getElementById("payee");
const dateInput = document.getElementById("cheque-date");
const amountInput = document.getElementById("amount");
const wordsInput = document.getElementById("amount-words");

const printButton = document.getElementById("print-btn");


// 2. GET CURRENT DATE

const today = new Date();

document.getElementById("today").textContent =
    today.toLocaleDateString("en-PK", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");


// 3. LOCAL STORAGE FUNCTIONS

function getRecords() {

    try {
        const records = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(records) ? records : [];

    } catch (error) {
        console.error("Unable to read records:", error);
        return [];
    }
}


function saveRecords(records) {

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(records)
        );

        return true;

    } catch (error) {
        alert("Unable to save records. Browser storage may be full.");
        console.error(error);
        return false;
    }
}


// 4. KEEP ONLY LAST FIVE YEARS OF PRINT RECORDS

function getRecentRecords() {

    const fiveYearsAgo = new Date();

    fiveYearsAgo.setFullYear(
        fiveYearsAgo.getFullYear() - 5
    );

    return getRecords().filter(record => {

        const printTime = new Date(record.printedAt);

        return !isNaN(printTime) && printTime >= fiveYearsAgo;
    });
}


function cleanOldRecords() {

    const recentRecords = getRecentRecords();

    saveRecords(recentRecords);
}


// 5. NUMBER TO WORDS CONVERSION

function numberToWords(number) {

    const ones = [
        "Zero", "One", "Two", "Three", "Four",
        "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen",
        "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty",
        "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];


    function convertUnderThousand(num) {

        let result = "";

        if (num >= 100) {

            result += ones[Math.floor(num / 100)] + " Hundred ";

            num %= 100;
        }

        if (num >= 20) {

            result += tens[Math.floor(num / 10)];

            if (num % 10 !== 0) {
                result += " " + ones[num % 10];
            }

        } else if (num > 0) {

            result += ones[num];
        }

        return result.trim();
    }


    function convertInteger(num) {

        if (num === 0) {
            return "Zero";
        }

        const labels = [
            "",
            "Thousand",
            "Lakh",
            "Crore",
            "Arab",
            "Kharab"
        ];

        let parts = [];

        // Last three digits
        let group = num % 1000;

        if (group > 0) {
            parts.unshift(convertUnderThousand(group));
        }

        num = Math.floor(num / 1000);

        let index = 1;

        // Remaining groups of two digits
        while (num > 0) {

            group = num % 100;

            if (group > 0) {

                let word = convertUnderThousand(group);

                if (labels[index]) {
                    word += " " + labels[index];
                }

                parts.unshift(word);
            }

            num = Math.floor(num / 100);
            index++;
        }

        return parts.join(" ");
    }


    const rupees = Math.floor(number);
    const paisa = Math.round((number - rupees) * 100);

    let result = convertInteger(rupees) + " Rupees";

    if (paisa > 0) {

        result += " And " +
            convertInteger(paisa) +
            " Paisa";
    }

    return result + " Only";
}


// 6. AUTOMATIC AMOUNT WORDS

amountInput.addEventListener("input", function () {

    const amount = Number(amountInput.value);

    if (
        amountInput.value !== "" &&
        Number.isFinite(amount) &&
        amount > 0 &&
        amount <= 999999999999.99
    ) {

        wordsInput.value = numberToWords(amount);

    } else {

        wordsInput.value = "";
    }

});


// 7. NAVIGATION SYSTEM

const navButtons = document.querySelectorAll(".nav-item");

const sections = document.querySelectorAll(".section");

const pageTitle = document.getElementById("page-title");


function showSection(sectionName) {

    sections.forEach(section => {

        section.classList.remove("active");

    });

    navButtons.forEach(button => {

        button.classList.remove("active");

    });


    document.getElementById(sectionName).classList.add("active");


    document.querySelector(
        `[data-section="${sectionName}"]`
    ).classList.add("active");


    const titles = {
        dashboard: "Dashboard",
        create: "Print Cheque",
        history: "Cheque History"
    };

    pageTitle.textContent = titles[sectionName];

    if (sectionName === "dashboard") {
        updateDashboard();
    }

    if (sectionName === "history") {
        displayHistory();
    }
}


navButtons.forEach(button => {

    button.addEventListener("click", function () {

        showSection(this.dataset.section);

    });

});


document.getElementById("dashboard-print")
    .addEventListener("click", () => {

        showSection("create");

    });


document.getElementById("view-history")
    .addEventListener("click", () => {

        showSection("history");

    });


// 8. DATE FORMATTING

function formatDate(dateString) {

    if (!dateString) return "-";

    const date = new Date(dateString + "T00:00:00");

    if (isNaN(date)) return "-";

    return date.toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


function formatAmount(amount) {

    return "₨ " + Number(amount).toLocaleString("en-PK", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, char => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[char];
    });
}


// 9. DASHBOARD STATISTICS

function updateDashboard() {

    const records = getRecentRecords();

    document.getElementById("total-count").textContent =
        records.length;

    document.getElementById("five-year-count").textContent =
        records.length;

    const totalAmount = records.reduce(
        (total, record) => total + Number(record.amount),
        0
    );

    document.getElementById("total-amount").textContent =
        formatAmount(totalAmount);


    const recentRecords = [...records]
        .sort((a, b) =>
            new Date(b.printedAt) - new Date(a.printedAt)
        )
        .slice(0, 5);


    const table = document.getElementById("recent-table");

    if (recentRecords.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="4">No cheque records available.</td>
            </tr>
        `;

        return;
    }


    table.innerHTML = recentRecords.map(record => `

        <tr>
            <td>${escapeHTML(record.payee)}</td>
            <td>${formatDate(record.date)}</td>
            <td class="amount-cell">${formatAmount(record.amount)}</td>
            <td>${formatDate(record.printedAt.slice(0, 10))}</td>
        </tr>

    `).join("");

}


// 10. DISPLAY HISTORY

function displayHistory(searchText = "") {

    const records = getRecentRecords();

    const table = document.getElementById("history-table");

    const emptyState = document.getElementById("empty-state");

    const filteredRecords = records
        .filter(record =>
            record.payee.toLowerCase().includes(searchText.toLowerCase())
        )
        .sort((a, b) =>
            new Date(b.printedAt) - new Date(a.printedAt)
        );


    if (filteredRecords.length === 0) {

        table.innerHTML = "";

        emptyState.style.display = "block";

        return;
    }

    emptyState.style.display = "none";


    table.innerHTML = filteredRecords.map(record => `

        <tr>
            <td>${escapeHTML(record.payee)}</td>
            <td>${formatDate(record.date)}</td>
            <td class="amount-cell">${formatAmount(record.amount)}</td>
            <td>${formatDate(record.printedAt.slice(0, 10))}</td>
            <td>
                <button
                    class="delete-btn"
                    data-id="${escapeHTML(record.id)}"
                >
                    Delete
                </button>
            </td>
        </tr>

    `).join("");

}


// 11. SEARCH HISTORY

document.getElementById("search-history")
    .addEventListener("input", function () {

        displayHistory(this.value);

    });


// 12. DELETE RECORD

document.getElementById("history-table")
    .addEventListener("click", function (event) {

        const button = event.target.closest(".delete-btn");

        if (!button) return;

        const recordId = button.dataset.id;

        if (!confirm("Are you sure you want to delete this record?")) {
            return;
        }

        const records = getRecords().filter(
            record => record.id !== recordId
        );

        if (saveRecords(records)) {

            displayHistory(
                document.getElementById("search-history").value
            );

            updateDashboard();
        }

    });


// 13. CLEAR FORM

document.getElementById("cheque-form")
    .addEventListener("reset", function () {

        setTimeout(() => {

            dateInput.value = [
                today.getFullYear(),
                String(today.getMonth() + 1).padStart(2, "0"),
                String(today.getDate()).padStart(2, "0")
            ].join("-");

        }, 0);

    });


// 14. PRINT CHEQUE

printButton.addEventListener("click", function () {

    const payee = payeeInput.value.trim();

    const date = dateInput.value;

    const amount = Number(amountInput.value);

    const words = wordsInput.value.trim();


    // Validation

    if (!payee || !date || !amountInput.value || !words) {

        alert("Please fill in all four cheque fields.");

        return;
    }


    if (!Number.isFinite(amount) || amount <= 0 ||
        amount > 999999999999.99) {

        alert("Please enter a valid cheque amount.");

        return;
    }


    if (new Date(date + "T00:00:00") < new Date("2000-01-01")) {

        alert("Please enter a valid cheque date.");

        return;
    }


    if (words.length > 250) {

        alert("Amount in words is too long.");

        return;
    }


    // Prepare Print Layout

    document.getElementById("print-date").textContent =
        formatDate(date);

    document.getElementById("print-payee").textContent =
        payee;

    document.getElementById("print-words").textContent =
        words;

    document.getElementById("print-amount").textContent =
        formatAmount(amount);


    // Save Record

    const newRecord = {

        id: crypto.randomUUID(),

        payee: payee,

        date: date,

        amount: amount,

        words: words,

        printedAt: new Date().toISOString()

    };


    const records = getRecords();

    records.push(newRecord);


    if (!saveRecords(records)) {
        return;
    }


    updateDashboard();

    // Open Browser Print Dialog

    window.print();

});


// 15. INITIALIZE APPLICATION

cleanOldRecords();

updateDashboard();

displayHistory();

console.log("ChequePro System Successfully Loaded!");
