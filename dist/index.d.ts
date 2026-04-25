export interface SlowNumbersInitOptions {
    start?: number | string;
    format?: boolean;
}
export interface SlowNumbersUpdateOptions extends SlowNumbersInitOptions {
    end: number | string;
    slowSpeed?: number | string;
}
export type SlowNumbersTarget = string | Element | Iterable<Element> | NodeListOf<Element>;
export declare class SlowNumber {
    private readonly element;
    private timer?;
    private value;
    private format;
    constructor(element: Element, options?: SlowNumbersInitOptions);
    update(options: SlowNumbersUpdateOptions): this;
    stop(): this;
    getValue(): number;
    private render;
}
export declare class SlowNumbers {
    readonly items: SlowNumber[];
    constructor(target: SlowNumbersTarget, options?: SlowNumbersInitOptions, root?: ParentNode);
    update(options: SlowNumbersUpdateOptions): this;
    stop(): this;
}
export declare const slowNumbers: (target: SlowNumbersTarget, options?: SlowNumbersInitOptions, root?: ParentNode) => SlowNumbers;
export default slowNumbers;
