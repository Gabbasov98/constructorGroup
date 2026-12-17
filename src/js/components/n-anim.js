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

function patchOdometer(Odometer) {
    if (!Odometer || Odometer.__fixedPrecision) return;
    Odometer.__fixedPrecision = true;
    const P = Odometer.prototype;

    const origFrac = P.getFractionalDigitCount;
    P.getFractionalDigitCount = function (...values) {
        return this.format.precision || origFrac.apply(this, values);
    };

    const origCount = P.getDigitCount;
    P.getDigitCount = function (...values) {
        const count = origCount.apply(this, values.map(Math.round));
        return Math.max(count, (this.format.precision || 0) + 1);
    };

    const origSlide = P.animateSlide;
    P.animateSlide = function (newValue) {
        const p = this.format.precision;
        if (!p) return origSlide.call(this, newValue);
        const eps = 0.1 / Math.pow(10, p);
        const nudge = v => v + (v < 0 ? -eps : eps);
        const oldValue = this.value;
        this.value = nudge(oldValue);
        try {
            return origSlide.call(this, nudge(newValue));
        } finally {
            this.value = oldValue;
        }
    };

    // финальная отрисовка: перерисовываем цифры через toFixed
    const origRender = P.render;
    P.render = function (value) {
        const result = origRender.call(this, value);
        const p = this.format && this.format.precision;
        if (!p || this.options.formatFunction) return result;
        if (value == null) value = this.value;

        this.stopWatchingMutations();
        this.inside.innerHTML = '';
        this.resetFormat();
        this.digits = [];
        this.ribbons = {};
        let wholePart = false;
        value.toFixed(p).split('').reverse().forEach(ch => {
            if (ch === '.') wholePart = true;
            this.addDigit(ch, wholePart);
        });
        this.startWatchingMutations();
        return result;
    };
}

patchOdometer(Odometer);


const DECIMAL_MARK = "."; // как показывать дробную часть: "," или "."

const odometers = document.querySelectorAll("._number-animation");

// с сервера приходит через точку: "75.000", "37.550", "39050"
const getEnd = el => (el.getAttribute("data-end") || "0").replace(/\s/g, "");
const getDecimals = str => (str.split(".")[1] || "").length;

const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.odometer.update(parseFloat(getEnd(el)));
        observer.unobserve(el);
    });
}, { threshold: 0.5 });

odometers.forEach(el => {
    const decimals = getDecimals(getEnd(el));

    let format = el.hasAttribute("data-thousands-separate") ? "( ddd)" : "(d)";
    if (decimals) {
        format += DECIMAL_MARK + "d".repeat(decimals);
    }

    el.odometer = new Odometer({
        el,
        value: 0,
        format,
        theme: "default"
    });

    observer.observe(el);
});