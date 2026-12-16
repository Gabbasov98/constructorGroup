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

// "18,5" → "18.5"
const getEnd = el => (el.getAttribute("data-end") || "0").trim().replace(",", ".");

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const targetValue = parseFloat(getEnd(el)); // было parseInt
            el.odometer.update(targetValue);
            observer.unobserve(el);
        }
    });
}, {
    threshold: 0.5
});

odometers.forEach(el => {
    // сколько знаков после запятой в data-end
    const decimals = (getEnd(el).split(".")[1] || "").length;

    // целая часть: с пробелом между тысячами или без
    let format = el.hasAttribute("data-thousands-separate") ? "( ddd)" : "(d)";

    // дробная часть: ",d", ",dd" и т.д.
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

