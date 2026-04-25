{
    const formatValue = (value, shouldFormat = false) => {
        const numValue = value.toString();

        if (!shouldFormat) {
            return numValue;
        }

        return numValue.replace(/(\d)(?=(\d{3})+(\D|$))/g, '$1 ');
    };

    const getStep = (diff) => {
        switch (diff.toString().length) {
            case 1:
            case 2:
                return 1;
            case 3:
                return 11;
            case 4:
                return 111;
            case 5:
                return 1111;
            case 6:
                return 11111;
            case 7:
                return 111111;
            case 8:
                return 1111111;
            case 9:
                return 11111111;
            default:
                return 111111111;
        }
    };

    const normalizeInteger = (value) => {
        if (typeof value === 'number') {
            return Math.trunc(value);
        }

        if (typeof value === 'string') {
            return parseInt(value, 10);
        }

        return NaN;
    };

    const normalizeElements = (target, root = document) => {
        if (typeof target === 'string') {
            return Array.from(root.querySelectorAll(target));
        }

        if (target instanceof Element) {
            return [target];
        }

        return Array.from(target);
    };

    class SlowNumber {
        constructor(element, options = {}) {
            this.element = element;
            this.timer = undefined;
            this.value = normalizeInteger(options.start);
            this.format = options.format ?? false;

            if (Number.isNaN(this.value)) {
                this.value = 0;
            }

            this.render();
        }

        update(options) {
            const end = normalizeInteger(options.end);

            this.stop();

            if (Number.isNaN(end)) {
                throw new TypeError('SlowNumbers: end must be a number or numeric string.');
            }

            const slowSpeed = parseFloat(options.slowSpeed?.toString() ?? '') / 100 || 0.1;
            let start = normalizeInteger(options.start);
            let time = 0;

            if (Number.isNaN(start)) {
                start = this.value;
            }

            this.value = start;
            this.format = options.format ?? this.format;

            const insertValue = () => {
                this.value = start;
                this.render();

                this.timer = setTimeout(() => {
                    const diff = Math.abs(end - start);

                    if (diff === 0) {
                        this.stop();
                        return;
                    }

                    const step = Math.min(getStep(diff), diff);

                    if (end > start) {
                        start += step;
                    } else {
                        start -= step;
                    }

                    const timeDelta = Math.floor(1000 / diff - time);
                    time += Math.floor(timeDelta * slowSpeed);

                    insertValue();
                }, Math.max(0, time));
            };

            insertValue();
            return this;
        }

        stop() {
            if (this.timer) {
                clearTimeout(this.timer);
                this.timer = undefined;
            }

            return this;
        }

        getValue() {
            return this.value;
        }

        render() {
            this.element.textContent = formatValue(this.value, this.format);
        }
    }

    class SlowNumbers {
        constructor(target, options = {}, root = document) {
            this.items = normalizeElements(target, root).map((element) => new SlowNumber(element, options));
        }

        update(options) {
            this.items.forEach((item) => item.update(options));
            return this;
        }

        stop() {
            this.items.forEach((item) => item.stop());
            return this;
        }
    }

    const slowNumbers = (target, options = {}, root = document) => new SlowNumbers(target, options, root);

    globalThis.slowNumbers = slowNumbers;
    globalThis.SlowNumber = SlowNumber;
    globalThis.SlowNumbers = SlowNumbers;
}
