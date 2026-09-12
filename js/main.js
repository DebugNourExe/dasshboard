const mobileBtn = document.getElementById("mobile-btn");
const navBar = document.getElementById("nav-bar");
mobileBtn.addEventListener("click", () => {
    navBar.classList.toggle("nav-open");
    mobileBtn.querySelector("i").classList.toggle("fa-bars");
    mobileBtn.querySelector("i").classList.toggle("fa-xmark");  
    
});
function createDiagonalPattern(backgroundColor, lineColor) {
    const dpr = window.devicePixelRatio || 1;
    const width = 10;
    const height = 12;
    const patternCanvas = document.createElement("canvas");
    const patternCtx = patternCanvas.getContext("2d");
    patternCanvas.width = width * dpr;
    patternCanvas.height = height * dpr;
    patternCtx.scale(dpr, dpr);
    patternCtx.fillStyle = backgroundColor;
    patternCtx.fillRect(0, 0, width, height);
    patternCtx.strokeStyle = lineColor;
    patternCtx.lineWidth = 2;
    patternCtx.beginPath();
    patternCtx.moveTo(0, height);
    patternCtx.lineTo(width, 0);
    patternCtx.stroke();
    const pattern = patternCtx.createPattern(
        patternCanvas,
        "repeat"
    );
    if (pattern.setTransform) {
        pattern.setTransform(
            new DOMMatrix().scale(1 / dpr)
        );
    }
    return backgroundColor;
}
const lightPattern = createDiagonalPattern(
    "#c1f1d7",
    "#a8dfc1"
);
const darkPattern = createDiagonalPattern(
    "#33b470",
    "#66c994"
);
// Monthly data
const monthlyLabels = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN'];
const monthlyData = [
    1800,
    3700,
    2800,
    4650,
    3500,
    4150
];
const monthlyValues = [
    "+5.2%",
    "+12%",
    "+8%",
    "+17.8%",
    "+10.4%",
    "+14%"
];
// Annually data
const annualLabels = [
    '2021',
    '2022',
    '2023',
    '2024',
    '2025',
    '2026'
];
const annualData = [
    2400,
    4100,
    3650,
    4600,
    2500,
    4400
];
const annualValues = [
    "+6.3%",
    "+14.9%",
    "+11.5%",
    "+18.6%",
    "+7.2%",
    "+16.4%"
];
// Values currently shown in the top label
let values = monthlyValues;
// Draw diagonal lines directly on the bars
const barHatchPlugin = {
    id: "barHatch",
    afterDatasetsDraw(chart) {
        const { ctx } = chart;
        const meta = chart.getDatasetMeta(0);
        const colors = chart.data.datasets[0].backgroundColor;
        meta.data.forEach((bar, index) => {
            const {
                x,
                y,
                base,
                width
            } = bar.getProps(
                ["x", "y", "base", "width"],
                false
            );
            const left = x - width / 2;
            const height = base - y;
            const radius = width / 2;
            ctx.save();
            // Clip the lines inside the bar
            ctx.beginPath();
            ctx.moveTo(left, base);
            ctx.lineTo(left, y + radius);
            ctx.quadraticCurveTo(
                left,
                y,
                left + radius,
                y
            );
            ctx.lineTo(
                left + width - radius,
                y
            );
            ctx.quadraticCurveTo(
                left + width,
                y,
                left + width,
                y + radius
            );
            ctx.lineTo(
                left + width,
                base
            );
            ctx.closePath();
            ctx.clip();
            const barColor = Array.isArray(colors)
                ? colors[index]
                : colors;
            ctx.strokeStyle =
                barColor === darkPattern
                    ? "#66c994"
                    : "#a8dfc1";

            ctx.lineWidth = 2;
            // Draw diagonal lines
            for (
                let lineX = left - height;
                lineX < left + width;
                lineX += 10
            ) {
                ctx.beginPath();
                ctx.moveTo(
                    lineX,
                    base
                );
                ctx.lineTo(
                    lineX + height,
                    y
                );
                ctx.stroke();
            }
            ctx.restore();
        });
    }
};
// create a plugin to draw the label on top of the active bar
const topLabelPlugin = {
    id: "topLabel",
    afterDraw(chart){
        const active = chart.getActiveElements();
        // APR is the default active bar
        let index = 3;
        // If another bar is hovered, use that bar temporarily
        if (active.length > 0) {
            index = active[0].index;
        }
        const bar = chart.getDatasetMeta(0).data[index];
        const {ctx} = chart;
        const x = bar.x;
        const y = bar.y;
        ctx.save();
        //  draw the rounded rectangle
        ctx.fillStyle = "#33b470";
        ctx.beginPath();
        ctx.roundRect(
            x - 35,
            y - 30,
            70,
            28,
            14
        );
        ctx.fill();
        // number
        ctx.fillStyle = "white";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            values[index],
            x,
            y - 11
        );
        ctx.restore();
    }
};
// create the chart engagement
const ctx = document.getElementById('engagementChart');
const engagementChart = new Chart(ctx, {
    plugins: [barHatchPlugin,topLabelPlugin],
    type: 'bar',
    data: {
        labels: monthlyLabels,
        datasets: [{
            data: monthlyData,
            backgroundColor: [
                lightPattern,
                lightPattern,
                lightPattern,
                darkPattern,
                lightPattern,
                lightPattern
            ],
            hoverBackgroundColor: darkPattern,
            borderRadius: 50,
            barThickness: 45
        }]
    },
    options: {
        responsive:true,
        maintainAspectRatio:false,
        onHover: (event, activeElements, chart) => {
            const colors = [
                lightPattern,
                lightPattern,
                lightPattern,
                darkPattern,
                lightPattern,
                lightPattern
            ];
            if (activeElements.length > 0) {
                const hoveredIndex = activeElements[0].index;
                // APR becomes light when another bar is hovered
                if (hoveredIndex !== 3) {
                    colors[3] = lightPattern;
                    colors[hoveredIndex] = darkPattern;
                }
            }
            chart.data.datasets[0].backgroundColor = colors;
            chart.update("none");
        },
        plugins:{
            tooltip:{
                enabled:false
            },
            legend:{
                display:false
            }
        },
        scales:{
            y:{
                beginAtZero:true,
                ticks:{
                    callback:function(value){
                        return value/1000 + 'k';
                    }
                }
            },
            x:{
                grid:{
                    display:false
                }
            }
        }
    }
});
ctx.addEventListener("mouseleave", () => {
    engagementChart.data.datasets[0].backgroundColor = [
        lightPattern,
        lightPattern,
        lightPattern,
        darkPattern,
        lightPattern,
        lightPattern
    ];
    engagementChart.setActiveElements([]);
    engagementChart.update("none");
});
// create the chart balance
const balanceCanvas = document.getElementById('balanceChart');
// create a gradient for the balance chart
const balanceCtx = balanceCanvas.getContext('2d');
const gradient = balanceCtx.createLinearGradient(0,0,0,150);
gradient.addColorStop(0, 'rgba(51,180,112,0.25)');
gradient.addColorStop(1, 'rgba(51,180,112,0)');
// the balanceChart
new Chart(balanceCtx, {
    type: 'line',
    data: {
        labels:[
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            '',
            ''
        ],
        datasets:[{
            data:[
                20000,
                25000,
                31000,
                25000,
                29000,
                32678,
                30000,
                27000,
                24000,
                26000,
                22000,
                27000
            ],
            borderColor:'#33b470',
            borderWidth:3,
            tension:0.5,
            pointRadius:0,
            pointHoverRadius:6,
            pointHoverBackgroundColor:"#33b470",
            pointHoverBorderColor:"#ffffff",
            pointHoverBorderWidth:2,
            fill:true,
            backgroundColor:gradient
        }]
    },
    options:{
        responsive:true,
        maintainAspectRatio:false,
        animation:{
    duration:2000,
    x:{
        type:'number',
        easing:'linear',
        duration:2000
    },
    y:{
        type:'number',
        easing:'easeOutQuart',
        duration:2000
    }
},
        interaction:{
            mode:'nearest',
            intersect:false
        },
        plugins:{
            legend:{
                display:false
            },
            tooltip:{
                enabled:true,
                backgroundColor:"#33b470",
                titleColor:"#fff",
                bodyColor:"#fff",
                displayColors:false,
                callbacks:{
                    label:function(context){
                        return "$" + context.raw.toLocaleString();
                    }
                }
            },
        },
        scales:{
            x:{
                display:false
            },

            y:{
                display:false
            }
        }
    }
});
// button dark mode
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    themeIcon.classList.toggle('fa-moon');
    themeIcon.classList.toggle('fa-sun');
});
// button dark mode in button Settings
const lightMode = document.getElementById("light-mode");
const darkMode = document.getElementById("dark-mode");
lightMode.addEventListener("click", () => {
    document.documentElement.classList.remove("dark");
    themeIcon.classList.remove("fa-sun");
    themeIcon.classList.add("fa-moon");
});
darkMode.addEventListener("click", () => {
    document.documentElement.classList.add("dark");
    themeIcon.classList.remove("fa-moon");
    themeIcon.classList.add("fa-sun");
});
// active navbar
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navLinks.forEach((item) => item.classList.remove('bg-white', 'text-black'));
        link.classList.add('bg-white', 'text-black');
    });
});
// button search in header
const searchToggle = document.getElementById("search-toggle");
const searchBox = document.getElementById("search-box");
searchToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    searchBox.classList.toggle("hidden");
});
document.addEventListener("click", () => {
    searchBox.classList.add("hidden");
});
searchBox.addEventListener("click", (e) => {
    e.stopPropagation();
});
const searchInput = document.getElementById('search-input');
const searchItems = document.querySelectorAll('[data-search]');
searchInput.addEventListener('input', () => {
    const searchValue = searchInput.value.toLowerCase().trim();
    searchItems.forEach((item) => {
        const itemName = item.dataset.search.toLowerCase();
        if (itemName.includes(searchValue)) {
            item.classList.remove("hidden");
        } else {
            item.classList.add("hidden");
        }
    });
});
// button bell in header
const notificationToggle = document.getElementById("notification-toggle");
const notificationBox = document.getElementById("notification-box");
const notificationCount = document.getElementById("notification-count");
notificationToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    notificationBox.classList.toggle("hidden");
    notificationCount.classList.add("hidden");
});
notificationBox.addEventListener("click", (e) => {
    e.stopPropagation();
});
document.addEventListener("click", () => {
    notificationBox.classList.add("hidden");
});
// button profile in header
const profileToggle = document.getElementById("profile-toggle");
const profileBox = document.getElementById("profile-box");
const profileArrow = document.getElementById("profile-arrow");
profileToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    profileBox.classList.toggle("hidden");
    profileArrow.classList.toggle("rotate-180");
});
profileBox.addEventListener("click", (e) => {
    e.stopPropagation();
});
document.addEventListener("click", () => {
    profileBox.classList.add("hidden");
    profileArrow.classList.remove("rotate-180");
});
// active sidebar
const sidebarItems = document.querySelectorAll(".sidebar-item");
sidebarItems.forEach((item) => {
    item.addEventListener("click", (e) => {
        e.preventDefault();
        sidebarItems.forEach((item) => {
            const icon = item.querySelector("i");
            icon.classList.remove("bg-co-500", "text-white");
            icon.classList.add("text-[#6F6F6F]", "dark:text-white");
        });
        const activeIcon = item.querySelector("i");
        activeIcon.classList.add("bg-co-500", "text-white");
        activeIcon.classList.remove("text-[#6F6F6F]", "dark:text-white");
    });
});
// log out sidebar
const logoutToggle = document.getElementById("logout-toggle");
const logoutModal = document.getElementById("logout-modal");
const logoutCancel = document.getElementById("logout-cancel");
const logoutConfirm = document.getElementById("logout-confirm");
const logoutToast = document.getElementById("logout-toast");
logoutToggle.addEventListener("click", (e) => {
    e.preventDefault();
    logoutModal.classList.remove("hidden");
});
logoutCancel.addEventListener("click", () => {
    logoutModal.classList.add("hidden");
});
logoutConfirm.addEventListener("click", () => {
    logoutModal.classList.add("hidden");
    logoutToast.classList.remove("translate-x-[150%]");
    setTimeout(() => {
        logoutToast.classList.add("translate-x-[150%]");
    }, 2500);
});
logoutModal.addEventListener("click", (e) => {
    if (e.target === logoutModal) {
        logoutModal.classList.add("hidden");
    }
});
// Settings sidebar
const settingsToggle = document.getElementById("settings-toggle");
const settingsPanel = document.getElementById("settings-panel");
const settingsClose = document.getElementById("settings-close");
settingsToggle.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    settingsPanel.classList.remove("translate-x-full");
});
settingsClose.addEventListener("click", () => {
    settingsPanel.classList.add("translate-x-full");
});
settingsPanel.addEventListener("click", (e) => {
    e.stopPropagation();
});
document.addEventListener("click", () => {
    settingsPanel.classList.add("translate-x-full");
});
// Settings sidebar
// chekbox  remove & add the button bell in header
const notificationsSetting = document.getElementById("notifications-setting");
notificationsSetting.addEventListener("change", () => {
    if (notificationsSetting.checked) {
        notificationToggle.classList.remove("hidden");
    } else {
        notificationToggle.classList.add("hidden");
        notificationBox.classList.add("hidden");
    }
});
// profile settings & log out buttons
const profileSettings = document.getElementById("profile-settings");
const profileLogout = document.getElementById("profile-logout");
profileSettings.addEventListener("click", () => {
    profileBox.classList.add("hidden");
    profileArrow.classList.remove("rotate-180");
    settingsPanel.classList.remove("translate-x-full");
});
profileLogout.addEventListener("click", () => {
    profileBox.classList.add("hidden");
    profileArrow.classList.remove("rotate-180");
    logoutModal.classList.remove("hidden");
});
// ////////////////////////The Dashbord
// Date Range
const dateToggle = document.getElementById("date-toggle");
const dateBox = document.getElementById("date-box");
const dateFrom = document.getElementById("date-from");
const dateTo = document.getElementById("date-to");
const dateApply = document.getElementById("date-apply");
const dateText = document.getElementById("date-text");
dateToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    dateBox.classList.toggle("hidden");
});
dateBox.addEventListener("click", (e) => {
    e.stopPropagation();
});
document.addEventListener("click", () => {
    dateBox.classList.add("hidden");
});
dateApply.addEventListener("click", () => {
    if (dateFrom.value && dateTo.value) {
        const from = new Date(dateFrom.value);
        const to = new Date(dateTo.value);
        const options = {
            day: "numeric",
            month: "short",
            year: "numeric"
        };
        const fromText = from.toLocaleDateString("en-GB", options);
        const toText = to.toLocaleDateString("en-GB", options);
        dateText.textContent = `${fromText} - ${toText}`;
        dateBox.classList.add("hidden");
    }
});
// Add New Wallet Modal
const addWalletToggle = document.getElementById("add-wallet-toggle");
const walletModal = document.getElementById("wallet-modal");
const walletClose = document.getElementById("wallet-close");
const walletCancel = document.getElementById("wallet-cancel");
addWalletToggle.addEventListener("click", () => {
    walletModal.classList.remove("hidden");
});
walletClose.addEventListener("click", () => {
    walletModal.classList.add("hidden");
});
walletCancel.addEventListener("click", () => {
    walletModal.classList.add("hidden");
});
walletModal.addEventListener("click", (e) => {
    if (e.target === walletModal) {
        walletModal.classList.add("hidden");
    }
});
const walletName = document.getElementById("wallet-name");
const walletType = document.getElementById("wallet-type");
const walletBalance = document.getElementById("wallet-balance");
const walletAdd = document.getElementById("wallet-add");
const walletContainer = document.getElementById("wallet-container");
walletAdd.addEventListener("click", () => {
    const name = walletName.value.trim();
    const type = walletType.value;
    const balance = walletBalance.value;
    if (name === "" || balance === "") {
        return;
    }
const newWallet = document.createElement("div");
newWallet.className =
    "flex flex-col gap-[2rem] bg-co-500 rounded-[2rem] p-[1rem]";
newWallet.innerHTML = `
    <div class="flex flex-col">
        <div class="flex justify-between items-center">
            <h2 class="text-white text-lg font-bold">${name}</h2>
            <button type="button">
                <i class="fas fa-wifi text-co-100"></i>
            </button>
        </div>
        <p class="text-[13px] font-normal text-co-100">
            ${type}
        </p>
    </div>
    <div>
        <p class="wallet-balance text-3xl font-semibold text-white">
            $ 0.00
        </p>
    </div>`;
walletContainer.replaceChildren(newWallet);
const newBalance = newWallet.querySelector(".wallet-balance");
countUp(newBalance, Number(balance));
walletName.value = "";
walletBalance.value = "";
walletType.value = "personal";
walletModal.classList.add("hidden");
});
// Expand dashboard cards
const expandButtons = document.querySelectorAll(".expand-card");
function resetExpandedCard(card) {
    card.classList.remove(
        "fixed",
        "z-[100]",
        "shadow-2xl",
        "overflow-auto"
    );
    card.style.width = "";
    card.style.height = "";
    card.style.inset = "";
    card.style.margin = "";
    card.style.left = "";
    card.style.top = "";
    card.style.transform = "";
    card.style.overflow = "";
}
expandButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const card = button.closest("[data-search]");
        const isExpanded = card.classList.contains("fixed");
        if (isExpanded) {
           resetExpandedCard(card);
        } 
        else {
            card.classList.add(
                "fixed",
                "z-[100]",
                "shadow-2xl",
                "overflow-auto"
            );
            if(window.innerWidth <= 975){
                card.style.width = "95vw";
                card.style.height = "90vh";
            }
            else{
                card.style.width = "80vw";
                card.style.height = "85vh";
            }
            
           card.style.inset = "0";
            card.style.margin = "auto";
        }
    });
});
document.addEventListener("click", (e) => {
const expandedCard = document.querySelector("[data-search].fixed");
    if (
        expandedCard &&
        !expandedCard.contains(e.target) &&
        !e.target.closest(".expand-card")
    ) {
        resetExpandedCard(expandedCard);
    }
});
// Count up animation
function countUp(element, target) {
    let current = 0;
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    const intervalTime = duration / steps;
    const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(counter);
        }
        element.textContent =
            "$ " + current.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
    }, intervalTime);
}
const counter = document.querySelector(".count-up");
const targetNumber = Number(
    counter.textContent
        .replace("$", "")
        .replaceAll(",", "")
        .trim()
);
countUp(counter, targetNumber);
// count-number
const countNumbers = document.querySelectorAll(".count-number");
countNumbers.forEach((number) => {
    const originalText = number.textContent.trim();
    const target = Number(
        originalText.replace(/[^0-9.]/g, "")
    );
    let current = 0;
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    const intervalTime = duration / steps;
    const counter = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(counter);
        }
        // +3,945 USD
        if (originalText.includes("USD")) {
            number.textContent =
                "+" + Math.round(current).toLocaleString("en-US") + " USD";
        // +12.8%
        } else if (originalText.includes("%")) {
            number.textContent =
                "+" + current.toFixed(1) + "%";
        // $8,945.89
        } else if (originalText.includes("$")) {
            number.textContent =
                "$" + current.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                });
        }
    }, intervalTime);
});
// count the Total Balance
const totalBalance = document.getElementById("total-balance");
let totalBalanceValue = Number(
    totalBalance.textContent
        .replace("$", "")
        .replaceAll(",", "")
        .trim()
);
countUp(totalBalance, totalBalanceValue);
// the Engagement Rate chart 
const monthlyBtn = document.getElementById("monthly-btn");
const annuallyBtn = document.getElementById("annually-btn");
const periodIndicator = document.getElementById("period-indicator");
function movePeriodIndicator(button) {
    periodIndicator.style.width = button.offsetWidth + "px";
    periodIndicator.style.height = button.offsetHeight + "px";
    periodIndicator.style.left = button.offsetLeft + "px";
    periodIndicator.style.top = button.offsetTop + "px";
}
movePeriodIndicator(monthlyBtn);
function setActivePeriod(activeButton, inactiveButton) {
    movePeriodIndicator(activeButton);
    activeButton.classList.remove("text-[#6F6F6F]");
    activeButton.classList.add("text-white");
    inactiveButton.classList.remove("text-white");
    inactiveButton.classList.add("text-[#6F6F6F]");
}
setActivePeriod(monthlyBtn, annuallyBtn);
function updateEngagementChart(labels, data, labelValues) {
    // Change the top percentage values
    values = labelValues;
    // Change chart labels
    engagementChart.data.labels = labels;
    // Change chart data
    engagementChart.data.datasets[0].data = data;
    // Return colors to the default state
    engagementChart.data.datasets[0].backgroundColor = [
        lightPattern,
        lightPattern,
        lightPattern,
        darkPattern,
        lightPattern,
        lightPattern
    ];
    // Remove any old hover state
    engagementChart.setActiveElements([]);
    // Update the chart
    engagementChart.update();
}
monthlyBtn.addEventListener("click", () => {
    setActivePeriod(monthlyBtn, annuallyBtn);
    updateEngagementChart(
        monthlyLabels,
        monthlyData,
        monthlyValues
    );
});
annuallyBtn.addEventListener("click", () => {
    setActivePeriod(annuallyBtn, monthlyBtn);
    updateEngagementChart(
        annualLabels,
        annualData,
        annualValues
    );
});
// Send & Receive Button in Chart
// Send
const sendMoney = document.getElementById("send-money");
const sendModal = document.getElementById("send-modal");
const sendCancel = document.getElementById("send-cancel");
const sendAmount = document.getElementById("send-amount");
const sendConfirm = document.getElementById("send-confirm");
sendMoney.addEventListener("click", () => {
    sendModal.classList.remove("hidden");
});
sendCancel.addEventListener("click", () => {
    sendModal.classList.add("hidden");
    sendAmount.value = "";
});
sendModal.addEventListener("click", (e) => {
    if (e.target === sendModal) {
        sendModal.classList.add("hidden");
        sendAmount.value = "";
    }
});
sendConfirm.addEventListener("click", () => {
    const amount = Number(sendAmount.value);
    if (amount <= 0 || sendAmount.value === "") {
        return;
    }
    if (amount > totalBalanceValue) {
        return;
    }
   const oldBalance = totalBalanceValue;
    totalBalanceValue -= amount;
    animateBalance(
        totalBalance,
        oldBalance,
        totalBalanceValue
    );
    sendAmount.value = "";
    sendModal.classList.add("hidden");
});
function animateBalance(element, start, target) {
    let current = start;
    const duration = 800;
    const steps = 60;
    const difference = target - start;
    const increment = difference / steps;
    const intervalTime = duration / steps;
    const counter = setInterval(() => {
        current += increment;
        if (
            (difference < 0 && current <= target) ||
            (difference > 0 && current >= target)
        ) {
            current = target;
            clearInterval(counter);
        }
        element.textContent =
            "$ " + current.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
    }, intervalTime);
}
// Receive
const receiveMoney = document.getElementById("receive-money");
const receiveModal = document.getElementById("receive-modal");
const receiveCancel = document.getElementById("receive-cancel");
const receiveAmount = document.getElementById("receive-amount");
const receiveConfirm = document.getElementById("receive-confirm");
receiveMoney.addEventListener("click", () => {
    receiveModal.classList.remove("hidden");
});
receiveCancel.addEventListener("click", () => {
    receiveModal.classList.add("hidden");
    receiveAmount.value = "";
});
receiveModal.addEventListener("click", (e) => {
    if (e.target === receiveModal) {
        receiveModal.classList.add("hidden");
        receiveAmount.value = "";
    }
});
receiveConfirm.addEventListener("click", () => {
    const amount = Number(receiveAmount.value);
    if (amount <= 0 || receiveAmount.value === "") {
        return;
    }
    const oldBalance = totalBalanceValue;
    totalBalanceValue += amount;
    animateBalance(
        totalBalance,
        oldBalance,
        totalBalanceValue
    );
    receiveAmount.value = "";
    receiveModal.classList.add("hidden");
});
// +2 customer
const morePaymentsBtn = document.getElementById("more-payments-btn");
const morePaymentsPopup = document.getElementById("more-payments-popup");
morePaymentsBtn.addEventListener("click", (e) => {
    e.stopPropagation();

    morePaymentsPopup.classList.toggle("hidden");
});
morePaymentsPopup.addEventListener("click", (e) => {
    e.stopPropagation();
});
document.addEventListener("click", () => {
    morePaymentsPopup.classList.add("hidden");
});