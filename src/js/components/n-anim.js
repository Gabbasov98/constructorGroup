let animatedElements = document.querySelectorAll('.anim-newSing');

let Visible = function(target) {
    // Все позиции элемента
    let targetPosition = {
            top: window.pageYOffset + target.getBoundingClientRect().top,
            left: window.pageXOffset + target.getBoundingClientRect().left,
            right: window.pageXOffset + target.getBoundingClientRect().right,
            bottom: window.pageYOffset + target.getBoundingClientRect().bottom
        },
        // Получаем позиции окна
        windowPosition = {
            top: window.pageYOffset,
            left: window.pageXOffset,
            right: window.pageXOffset + document.documentElement.clientWidth,
            bottom: window.pageYOffset + document.documentElement.clientHeight
        };
    if (targetPosition.bottom - 20 > windowPosition.top &&
        targetPosition.top - 40 < windowPosition.bottom) {
        target.classList.add("in-view")
    }
};

initAnimElements()

window.addEventListener('scroll', function() {
    initAnimElements()
});

function initAnimElements() {
    animatedElements.forEach(el => {
        Visible(el)
    })
}

const odometers = document.querySelectorAll("._number-animation");

// "37,550" → "37.550"
const getEnd = el => (el.getAttribute("data-end") || "0").trim().replace(",", ".");

// хвост, который Odometer «съест»: "37.550" → "0", "37.00" → ",00", "37.5" → ""
const getTail = endStr => {
    const decimals = (endStr.split(".")[1] || "").length;
    if (!decimals) return "";
    const shown = (String(parseFloat(endStr)).split(".")[1] || "").length;
    const missing = decimals - shown;
    if (!missing) return "";
    return (shown ? "" : ",") + "0".repeat(missing);
};

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const endStr = getEnd(el);

            el.style.setProperty("--odometer-tail", `"${getTail(endStr)}"`);
            el.odometer.update(parseFloat(endStr));

            observer.unobserve(el);
        }
    });
}, {
    threshold: 0.5
});

odometers.forEach(el => {
    const decimals = (getEnd(el).split(".")[1] || "").length;

    let format = el.hasAttribute("data-thousands-separate") ? "( ddd)" : "(d)";
    if (decimals) {
        format += "." + "d".repeat(decimals);
    }

    el.odometer = new Odometer({
        el: el,
        value: 0,
        format,
        theme: "default"
    });

    observer.observe(el);
});