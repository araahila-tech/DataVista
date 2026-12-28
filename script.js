// DataVista - Main JavaScript

document.addEventListener("DOMContentLoaded", function () {

    // SIGNUP
    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const user = {
                name: document.getElementById("name").value.trim(),
                email: document.getElementById("email").value.trim(),
                password: document.getElementById("password").value
            };

            localStorage.setItem("datavistaUser", JSON.stringify(user));

            alert("Account created successfully!");
            window.location.href = "login.html";
        });
    }

    // LOGIN
    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const savedUser = JSON.parse(localStorage.getItem("datavistaUser"));

            if (!savedUser) {
                alert("Please create an account first!");
                window.location.href = "signup.html";
                return;
            }

            if (email === savedUser.email && password === savedUser.password) {
                alert("Login successful!");
                window.location.href = "index.html";
            } else {
                alert("Invalid email or password!");
            }
        });
    }

    // LOGOUT
    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            window.location.href = "login.html";
        });
    }

    // DISPLAY USER NAME
    const dashboardUser = document.getElementById("dashboardUser");
    const savedUser = JSON.parse(localStorage.getItem("datavistaUser"));

    if (dashboardUser && savedUser) {
        dashboardUser.textContent = savedUser.name;
    }
// SETTINGS PAGE

const settingsName = document.getElementById("settingsName");
const settingsEmail = document.getElementById("settingsEmail");
const settingsUser = document.getElementById("settingsUser");
const saveSettings = document.getElementById("saveSettings");

if (settingsName && settingsEmail && savedUser) {

    settingsName.value = savedUser.name;
    settingsEmail.value = savedUser.email;

    if (settingsUser) {
        settingsUser.textContent = savedUser.name;
    }
}

if (saveSettings) {

    saveSettings.addEventListener("click", function () {

        const updatedName = settingsName.value.trim();

        if (updatedName === "") {
            alert("Please enter your name!");
            return;
        }

        const updatedUser = {
            ...savedUser,
            name: updatedName
        };

        localStorage.setItem(
            "datavistaUser",
            JSON.stringify(updatedUser)
        );

        alert("Settings saved successfully!");

        if (settingsUser) {
            settingsUser.textContent = updatedName;
        }

        const dashboardUser = document.getElementById("dashboardUser");

        if (dashboardUser) {
            dashboardUser.textContent = updatedName;
        }
    });
}
// THEME SETTINGS

const themeSelect = document.getElementById("themeSelect");

const savedTheme = localStorage.getItem("datavistaTheme") || "light";

function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }
}

// Apply saved theme on every page
applyTheme(savedTheme);

// Theme dropdown only on Settings page
if (themeSelect) {

    themeSelect.value = savedTheme;

    themeSelect.addEventListener("change", function () {

        const selectedTheme = themeSelect.value;

        localStorage.setItem("datavistaTheme", selectedTheme);

        applyTheme(selectedTheme);

    });
}
    // CSV UPLOAD AND DATA ANALYSIS
    const fileUpload = document.getElementById("fileUpload");
    const fileName = document.getElementById("fileName");
    const dataPreview = document.getElementById("dataPreview");

    const categoryFilter = document.getElementById("categoryFilter");
    const dateFilter = document.getElementById("dateFilter");
    const resetFilters = document.getElementById("resetFilters");

    let allData = [];
    let revenueChart = null;
    let categoryChart = null;

    if (fileUpload) {

        fileUpload.addEventListener("change", function () {

            const file = fileUpload.files[0];

            if (!file) return;

            if (!file.name.toLowerCase().endsWith(".csv")) {
                alert("Please upload a CSV file.");
                fileUpload.value = "";
                return;
            }

            fileName.textContent = "Selected File: " + file.name;

            const reader = new FileReader();

            reader.onload = function (event) {

                const rows = event.target.result
                    .split(/\r?\n/)
                    .filter(row => row.trim() !== "");

                if (rows.length < 2) {
                    alert("CSV file has no data.");
                    return;
                }

                const headers = rows[0].split(",").map(header =>
                    header.trim().toLowerCase()
                );

                const dateIndex = headers.indexOf("date");
                const productIndex = headers.indexOf("product");
                const categoryIndex = headers.indexOf("category");
                const revenueIndex = headers.indexOf("revenue");
                const expensesIndex = headers.indexOf("expenses");

                if (
                    dateIndex === -1 ||
                    categoryIndex === -1 ||
                    revenueIndex === -1 ||
                    expensesIndex === -1
                ) {
                    alert("CSV must contain Date, Category, Revenue and Expenses columns.");
                    return;
                }

                allData = rows.slice(1).map(row => {

                    const values = row.split(",");

                    return {
                        date: values[dateIndex]?.trim() || "",
                        product: values[productIndex]?.trim() || "Record",
                        category: values[categoryIndex]?.trim() || "Other",
                        revenue: Number(values[revenueIndex]) || 0,
                        expenses: Number(values[expensesIndex]) || 0
                    };

                });

                // POPULATE CATEGORY FILTER
                const categories = [...new Set(
                    allData.map(item => item.category)
                )];

                categoryFilter.innerHTML =
                    '<option value="all">All Categories</option>';

                categories.forEach(category => {
                    const option = document.createElement("option");
                    option.value = category;
                    option.textContent = category;
                    categoryFilter.appendChild(option);
                });

                dateFilter.value = "";

                updateDashboard();

            };

            reader.readAsText(file);

        });

    }

    // FILTER EVENTS
    if (categoryFilter) {
        categoryFilter.addEventListener("change", updateDashboard);
    }

    if (dateFilter) {
        dateFilter.addEventListener("change", updateDashboard);
    }

    if (resetFilters) {
        resetFilters.addEventListener("click", function () {
            categoryFilter.value = "all";
            dateFilter.value = "";
            updateDashboard();
        });
    }

    // UPDATE DASHBOARD
    function updateDashboard() {

        const selectedCategory = categoryFilter.value;
        const selectedDate = dateFilter.value;

        const filteredData = allData.filter(item => {

            const categoryMatch =
                selectedCategory === "all" ||
                item.category === selectedCategory;

            const dateMatch =
                selectedDate === "" ||
                item.date === selectedDate;

            return categoryMatch && dateMatch;

        });

        // CALCULATE TOTALS
        const totalRevenue = filteredData.reduce(
            (sum, item) => sum + item.revenue, 0
        );

        const totalExpenses = filteredData.reduce(
            (sum, item) => sum + item.expenses, 0
        );

        const totalProfit = totalRevenue - totalExpenses;
        // ADVANCED ANALYTICS

// Total Records
document.getElementById("totalRecords").textContent =
    filteredData.length;

// Highest Revenue Product
const highestProduct = filteredData.reduce(
    (highest, item) =>
        item.revenue > (highest?.revenue ?? -Infinity)
            ? item
            : highest,
    null
);

document.getElementById("topProduct").textContent =
    highestProduct ? highestProduct.product : "-";

// Best Performing Category
const categoryPerformance = {};

filteredData.forEach(item => {
    categoryPerformance[item.category] =
        (categoryPerformance[item.category] || 0) + item.revenue;
});

const bestCategory = Object.entries(categoryPerformance)
    .sort((a, b) => b[1] - a[1])[0];

document.getElementById("topCategory").textContent =
    bestCategory ? bestCategory[0] : "-";

// Average Revenue
const averageRevenue = filteredData.length
    ? totalRevenue / filteredData.length
    : 0;

document.getElementById("averageRevenue").textContent =
    "₹" + averageRevenue.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

// Profit Percentage
const profitPercentage = totalRevenue > 0
    ? (totalProfit / totalRevenue) * 100
    : 0;

document.getElementById("profitPercentage").textContent =
    profitPercentage.toFixed(2) + "%";

        document.getElementById("totalRevenue").textContent =
            "₹" + totalRevenue.toLocaleString("en-IN");

        document.getElementById("totalExpenses").textContent =
            "₹" + totalExpenses.toLocaleString("en-IN");

        document.getElementById("totalProfit").textContent =
            "₹" + totalProfit.toLocaleString("en-IN");

        // UPDATE DATA PREVIEW
        if (dataPreview) {

            dataPreview.innerHTML = "";

            const count = document.createElement("p");
            count.textContent = "Filtered Records: " + filteredData.length;
            dataPreview.appendChild(count);

            const table = document.createElement("table");

            const headerRow = document.createElement("tr");

            ["Date", "Product", "Category", "Revenue", "Expenses"]
                .forEach(header => {
                    const th = document.createElement("th");
                    th.textContent = header;
                    headerRow.appendChild(th);
                });

            table.appendChild(headerRow);

            filteredData.slice(0, 10).forEach(item => {

                const tr = document.createElement("tr");

                [
                    item.date,
                    item.product,
                    item.category,
                    item.revenue,
                    item.expenses
                ].forEach(value => {
                    const td = document.createElement("td");
                    td.textContent = value;
                    tr.appendChild(td);
                });

                table.appendChild(tr);

            });

            dataPreview.appendChild(table);

        }

        // PREPARE CHART DATA
        const products = filteredData.map(item => item.product);
        const revenues = filteredData.map(item => item.revenue);
        const expenses = filteredData.map(item => item.expenses);

        const categoryTotals = {};

        filteredData.forEach(item => {
            categoryTotals[item.category] =
                (categoryTotals[item.category] || 0) + item.revenue;
        });

        // UPDATE BAR CHART
        const revenueCanvas = document.getElementById("revenueChart");

        if (revenueCanvas && typeof Chart !== "undefined") {

            if (revenueChart) revenueChart.destroy();

            revenueChart = new Chart(revenueCanvas, {
                type: "bar",

                data: {
                    labels: products,
                    datasets: [
                        {
                            label: "Revenue",
                            data: revenues,
                            backgroundColor: "#4267a9"
                        },
                        {
                            label: "Expenses",
                            data: expenses,
                            backgroundColor: "#e69b65"
                        }
                    ]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });

        }

        // UPDATE DOUGHNUT CHART
        const categoryCanvas = document.getElementById("categoryChart");

        if (categoryCanvas && typeof Chart !== "undefined") {

            if (categoryChart) categoryChart.destroy();

            categoryChart = new Chart(categoryCanvas, {
                type: "doughnut",

                data: {
                    labels: Object.keys(categoryTotals),
                    datasets: [{
                        label: "Revenue",
                        data: Object.values(categoryTotals),
                        backgroundColor: [
                            "#4267a9",
                            "#e69b65",
                            "#62a58a",
                            "#9275b5"
                        ]
                    }]
                },

                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });

        }

    }
        // EXPORT FILTERED REPORT

    const exportReport = document.getElementById("exportReport");

    if (exportReport) {
        exportReport.addEventListener("click", function () {

            if (allData.length === 0) {
                alert("Please upload a CSV file first!");
                return;
            }

            const selectedCategory = categoryFilter.value;
            const selectedDate = dateFilter.value;

            const filteredData = allData.filter(item =>
                (selectedCategory === "all" || item.category === selectedCategory) &&
                (selectedDate === "" || item.date === selectedDate)
            );

            const csvContent = [
                ["Date", "Product", "Category", "Revenue", "Expenses"],
                ...filteredData.map(item => [
                    item.date,
                    item.product,
                    item.category,
                    item.revenue,
                    item.expenses
                ])
            ].map(row => row.join(",")).join("\n");

            const blob = new Blob([csvContent], {
                type: "text/csv;charset=utf-8;"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "DataVista_Report.csv";
            document.body.appendChild(link);
            link.click();
            link.remove();

            URL.revokeObjectURL(url);

            alert("Report downloaded successfully!");

        });
    }
});
