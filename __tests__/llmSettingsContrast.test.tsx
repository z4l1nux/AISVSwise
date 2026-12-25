import React from 'react';
import { render, screen } from '@testing-library/react';
import LLMSettings from '../src/features/ai-analysis/LLMSettings';

const en = require('../src/messages/en.json');

// next-intl ships ESM only, which this Jest setup does not transform. Resolve
// translations from the real message files instead.
jest.mock('next-intl', () => ({
    useTranslations: (namespace: string) => (key: string) => {
        const scope = namespace.split('.').reduce((node: any, part: string) => node?.[part], en);
        return scope?.[key] ?? `${namespace}.${key}`;
    },
}));

// The AI settings card is `bg-white/5` (5% white) over the page background #0f111a.
const PAGE_BACKGROUND = [0x0f, 0x11, 0x1a];
const CARD_OVERLAY = [255, 255, 255];
const CARD_OVERLAY_ALPHA = 0.05;
const WCAG_AA_NORMAL_TEXT = 4.5;

function cardBackground(): number[] {
    return PAGE_BACKGROUND.map((channel, i) => channel * (1 - CARD_OVERLAY_ALPHA) + CARD_OVERLAY[i] * CARD_OVERLAY_ALPHA);
}

function channelLuminance(value: number): number {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]: number[]): number {
    return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b);
}

function contrastRatio(foreground: number[], background: number[]): number {
    const [lighter, darker] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (lighter + 0.05) / (darker + 0.05);
}

function parseRgb(color: string): number[] {
    const match = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!match) throw new Error(`Expected an rgb() color, got "${color}"`);
    return [Number(match[1]), Number(match[2]), Number(match[3])];
}

describe('AI settings form labels', () => {
    beforeEach(() => localStorage.clear());

    it.each([
        ['provider', en.llm.provider],
        ['API key', en.llm.apiKey],
        ['model', en.llm.model],
    ])('keeps the %s label readable on the dark card (WCAG AA)', (_name, text) => {
        render(<LLMSettings />);

        const label = screen.getByText(text as string, { selector: 'label' });
        const ratio = contrastRatio(parseRgb(getComputedStyle(label).color), cardBackground());

        expect(ratio).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
    });

    it('measures contrast the way the page paints it (guards the test itself)', () => {
        // The previous label color, #4a5568, was about 2.2:1 and unreadable on the dark card.
        expect(contrastRatio([0x4a, 0x55, 0x68], cardBackground())).toBeLessThan(WCAG_AA_NORMAL_TEXT);
        expect(contrastRatio([0xa0, 0xae, 0xc0], cardBackground())).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
    });
});
