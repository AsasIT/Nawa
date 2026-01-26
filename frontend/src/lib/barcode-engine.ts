/**
 * Nawa Barcode Engine - Code 128 Type B
 * 
 * Implements Code 128 barcode encoding with:
 * - Modulo-103 checksum for 100% scan accuracy
 * - SVG rendering for printer-ready output
 * - Auto-scaling for various label sizes
 */

// Code 128 Type B character set (ASCII 32-127 mapped to values 0-95)
const CODE128B_CHARS = ' !"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~';

// Code 128 patterns (11 modules each, expressed as binary strings)
const CODE128_PATTERNS: string[] = [
    '11011001100', '11001101100', '11001100110', '10010011000', '10010001100', // 0-4
    '10001001100', '10011001000', '10011000100', '10001100100', '11001001000', // 5-9
    '11001000100', '11000100100', '10110011100', '10011011100', '10011001110', // 10-14
    '10111001100', '10011101100', '10011100110', '11001110010', '11001011100', // 15-19
    '11001001110', '11011100100', '11001110100', '11101101110', '11101001100', // 20-24
    '11100101100', '11100100110', '11101100100', '11100110100', '11100110010', // 25-29
    '11011011000', '11011000110', '11000110110', '10100011000', '10001011000', // 30-34
    '10001000110', '10110001000', '10001101000', '10001100010', '11010001000', // 35-39
    '11000101000', '11000100010', '10110111000', '10110001110', '10001101110', // 40-44
    '10111011000', '10111000110', '10001110110', '11101110110', '11010001110', // 45-49
    '11000101110', '11011101000', '11011100010', '11011101110', '11101011000', // 50-54
    '11101000110', '11100010110', '11101101000', '11101100010', '11100011010', // 55-59
    '11101111010', '11001000010', '11110001010', '10100110000', '10100001100', // 60-64
    '10010110000', '10010000110', '10000101100', '10000100110', '10110010000', // 65-69
    '10110000100', '10011010000', '10011000010', '10000110100', '10000110010', // 70-74
    '11000010010', '11001010000', '11110111010', '11000010100', '10001111010', // 75-79
    '10100111100', '10010111100', '10010011110', '10111100100', '10011110100', // 80-84
    '10011110010', '11110100100', '11110010100', '11110010010', '11011011110', // 85-89
    '11011110110', '11110110110', '10101111000', '10100011110', '10001011110', // 90-94
    '10111101000', '10111100010', '11110101000', '11110100010', '10111011110', // 95-99
    '10111101110', '11101011110', '11110101110', '11010000100', '11010010000', // 100-104 (START B = 104)
    '11010011100', // 105 (START A)
];

const START_B = 104;
const STOP = '1100011101011'; // Stop pattern (13 modules)

export interface BarcodeOptions {
    moduleWidth?: number;      // Width of single bar (px)
    height?: number;           // Barcode height (px)
    quietZone?: number;        // Quiet zone width (multiples of moduleWidth)
    includeText?: boolean;     // Show human-readable text
    fontSize?: number;         // Text font size
    fontFamily?: string;       // Text font family
    backgroundColor?: string;  // Background color
    barColor?: string;         // Bar color
}

const DEFAULT_OPTIONS: Required<BarcodeOptions> = {
    moduleWidth: 2,
    height: 50,
    quietZone: 10,
    includeText: true,
    fontSize: 12,
    fontFamily: 'JetBrains Mono, monospace',
    backgroundColor: '#ffffff',
    barColor: '#000000',
};

/**
 * Convert a character to its Code 128 Type B value
 */
function charToValue(char: string): number {
    const index = CODE128B_CHARS.indexOf(char);
    if (index === -1) {
        throw new Error(`Character '${char}' not supported in Code 128B`);
    }
    return index;
}

/**
 * Calculate Modulo-103 checksum
 */
export function calculateChecksum(values: number[]): number {
    let sum = START_B; // Start with START B value

    for (let i = 0; i < values.length; i++) {
        sum += values[i] * (i + 1);
    }

    return sum % 103;
}

/**
 * Encode a string to Code 128 Type B pattern
 */
export function encodeCode128(data: string): { pattern: string; checksum: number; values: number[] } {
    const values: number[] = [];

    // Convert each character to its value
    for (const char of data) {
        values.push(charToValue(char));
    }

    // Calculate checksum
    const checksum = calculateChecksum(values);

    // Build pattern: START B + data patterns + checksum + STOP
    let pattern = CODE128_PATTERNS[START_B];

    for (const value of values) {
        pattern += CODE128_PATTERNS[value];
    }

    pattern += CODE128_PATTERNS[checksum];
    pattern += STOP;

    return { pattern, checksum, values };
}

/**
 * Render barcode as SVG string
 */
export function renderBarcodeSVG(data: string, options: BarcodeOptions = {}): string {
    const opts = { ...DEFAULT_OPTIONS, ...options };
    const { pattern } = encodeCode128(data);

    // Calculate dimensions
    const barcodeWidth = pattern.length * opts.moduleWidth;
    const totalWidth = barcodeWidth + (opts.quietZone * opts.moduleWidth * 2);
    const totalHeight = opts.includeText ? opts.height + opts.fontSize + 8 : opts.height;

    // Start SVG
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalWidth} ${totalHeight}" width="${totalWidth}" height="${totalHeight}">`;

    // Background
    svg += `<rect width="100%" height="100%" fill="${opts.backgroundColor}"/>`;

    // Draw bars
    const startX = opts.quietZone * opts.moduleWidth;
    let x = startX;

    for (const bit of pattern) {
        if (bit === '1') {
            svg += `<rect x="${x}" y="0" width="${opts.moduleWidth}" height="${opts.height}" fill="${opts.barColor}"/>`;
        }
        x += opts.moduleWidth;
    }

    // Add text if requested
    if (opts.includeText) {
        const textY = opts.height + opts.fontSize;
        svg += `<text x="${totalWidth / 2}" y="${textY}" text-anchor="middle" font-family="${opts.fontFamily}" font-size="${opts.fontSize}" fill="${opts.barColor}">${data}</text>`;
    }

    svg += '</svg>';

    return svg;
}

/**
 * Calculate optimal module width for a target label width
 */
export function calculateModuleWidth(data: string, targetWidth: number, quietZoneMultiplier: number = 10): number {
    const { pattern } = encodeCode128(data);
    const totalModules = pattern.length + (quietZoneMultiplier * 2);
    return Math.floor(targetWidth / totalModules);
}

/**
 * Generate barcode for 50x30mm label (standard retail label)
 * Assumes 300 DPI: 50mm = ~590px, 30mm = ~354px
 */
export function renderLabelBarcode(data: string, options: Partial<BarcodeOptions> = {}): string {
    const labelWidth = 590; // 50mm at 300 DPI
    const labelHeight = 354; // 30mm at 300 DPI
    const barcodeHeight = Math.floor(labelHeight * 0.4); // 40% of label height

    const moduleWidth = calculateModuleWidth(data, labelWidth * 0.9, 10);

    return renderBarcodeSVG(data, {
        moduleWidth: Math.max(moduleWidth, 1),
        height: barcodeHeight,
        quietZone: 10,
        includeText: true,
        fontSize: 24,
        fontFamily: 'JetBrains Mono, monospace',
        ...options,
    });
}

/**
 * Validate that a string can be encoded in Code 128B
 */
export function validateCode128Input(data: string): { valid: boolean; invalidChars: string[] } {
    const invalidChars: string[] = [];

    for (const char of data) {
        if (CODE128B_CHARS.indexOf(char) === -1) {
            invalidChars.push(char);
        }
    }

    return {
        valid: invalidChars.length === 0,
        invalidChars,
    };
}

/**
 * Get barcode data URL for use in img src
 */
export function getBarcodeDataURL(data: string, options: BarcodeOptions = {}): string {
    const svg = renderBarcodeSVG(data, options);
    const base64 = btoa(unescape(encodeURIComponent(svg)));
    return `data:image/svg+xml;base64,${base64}`;
}
