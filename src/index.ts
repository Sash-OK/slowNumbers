export interface SlowNumbersInitOptions {
  start?: number | string;
  format?: boolean;
}

export interface SlowNumbersUpdateOptions extends SlowNumbersInitOptions {
  end: number | string;
  slowSpeed?: number | string;
}

export type SlowNumbersTarget = string | Element | Iterable<Element> | NodeListOf<Element>;

type SlowNumbersTimer = ReturnType<typeof setTimeout>;

const formatValue = (value: number | string, shouldFormat?: boolean): string => {
  const numValue = value.toString();

  if (!shouldFormat) {
    return numValue;
  }

  return numValue.replace(/(\d)(?=(\d{3})+(\D|$))/g, '$1 ');
};

const getStep = (diff: number): number => {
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

const normalizeInteger = (value: unknown): number => {
  if (typeof value === 'number') {
    return Math.trunc(value);
  }

  if (typeof value === 'string') {
    return parseInt(value, 10);
  }

  return NaN;
};

const normalizeElements = (target: SlowNumbersTarget, root: ParentNode = document): Element[] => {
  if (typeof target === 'string') {
    return Array.from(root.querySelectorAll(target));
  }

  if (target instanceof Element) {
    return [target];
  }

  return Array.from(target);
};

export class SlowNumber {
  private timer?: SlowNumbersTimer;
  private value: number;
  private format: boolean;

  constructor(
    private readonly element: Element,
    options: SlowNumbersInitOptions = {},
  ) {
    this.value = normalizeInteger(options.start);
    this.format = options.format ?? false;

    if (Number.isNaN(this.value)) {
      this.value = 0;
    }

    this.render();
  }

  update(options: SlowNumbersUpdateOptions): this {
    const end = normalizeInteger(options.end);

    this.stop();

    if (Number.isNaN(end)) {
      throw new TypeError('SlowNumbers: end must be a number or numeric string.');
    }

    const nextFormat = options.format ?? this.format;
    const slowSpeed = parseFloat(options.slowSpeed?.toString() ?? '') / 100 || 0.1;
    let start = normalizeInteger(options.start);
    let time = 0;

    if (Number.isNaN(start)) {
      start = this.value;
    }

    this.value = start;
    this.format = nextFormat;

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

  stop(): this {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }

    return this;
  }

  getValue(): number {
    return this.value;
  }

  private render(): void {
    this.element.textContent = formatValue(this.value, this.format);
  }
}

export class SlowNumbers {
  readonly items: SlowNumber[];

  constructor(target: SlowNumbersTarget, options: SlowNumbersInitOptions = {}, root?: ParentNode) {
    this.items = normalizeElements(target, root).map((element) => new SlowNumber(element, options));
  }

  update(options: SlowNumbersUpdateOptions): this {
    this.items.forEach((item) => item.update(options));
    return this;
  }

  stop(): this {
    this.items.forEach((item) => item.stop());
    return this;
  }
}

export const slowNumbers = (
  target: SlowNumbersTarget,
  options: SlowNumbersInitOptions = {},
  root?: ParentNode,
): SlowNumbers => new SlowNumbers(target, options, root);

export default slowNumbers;

declare const window:
  | undefined
  | (Window & {
      slowNumbers?: typeof slowNumbers;
      SlowNumber?: typeof SlowNumber;
      SlowNumbers?: typeof SlowNumbers;
    });

if (typeof window !== 'undefined') {
  window.slowNumbers = slowNumbers;
  window.SlowNumber = SlowNumber;
  window.SlowNumbers = SlowNumbers;
}
