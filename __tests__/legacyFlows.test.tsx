import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import InputFile from '../src/components/inputfile';
import LegacyDataNotice from '../src/features/maturity/LegacyDataNotice';
import { ACTION_PLANS_STORAGE_KEY } from '../src/features/maturity/actionPlans';
import { TARGETS_STORAGE_KEY } from '../src/features/maturity/targets';
import { LEGACY_ARCHIVE_SUFFIX } from '../src/features/maturity/standardVersion';

const en = require('../src/messages/en.json');
const pt = require('../src/messages/pt.json');

// next-intl ships ESM only, which this Jest setup does not transform. Resolve
// translations from the real message files instead.
let mockMessages: any = en;
jest.mock('next-intl', () => ({
    useTranslations: (namespace: string) => (key: string) => {
        const scope = namespace.split('.').reduce((node: any, part: string) => node?.[part], mockMessages);
        return scope?.[key] ?? `${namespace}.${key}`;
    },
}));

function withIntl(ui: React.ReactElement, messages: any = en) {
    mockMessages = messages;
    return ui;
}

function uploadJson(content: string, name = 'report.json') {
    const input = document.querySelector('input[type="file"]') as HTMLInputElement;
    const file = new File([content], name, { type: 'application/json' });
    fireEvent.change(input, { target: { files: [file] } });
}

describe('InputFile report import', () => {
    beforeEach(() => sessionStorage.clear());

    it('refuses a report saved with the pre-1.0 draft and explains why', async () => {
        render(withIntl(<InputFile fileName="loadedResults" />));
        uploadJson(JSON.stringify({ q_c01_1_1_1: 1, 'Company Name': 'ACME' }));

        expect(await screen.findByText(en.upload.errorLegacyDraft)).toBeInTheDocument();
        expect(sessionStorage.getItem('loadedResults')).toBeNull();
    });

    it('shows the legacy message in Portuguese', async () => {
        render(withIntl(<InputFile fileName="loadedResults" />, pt));
        uploadJson(JSON.stringify({ q_c02_2_1_1: 0.5 }));

        expect(await screen.findByText(pt.upload.errorLegacyDraft)).toBeInTheDocument();
        expect(pt.upload.errorLegacyDraft).not.toBe(en.upload.errorLegacyDraft);
    });

    describe('accepting a current report', () => {
        // jsdom does not implement navigation; the component reloads the page after storing the file.
        let consoleError: jest.SpyInstance;
        beforeEach(() => {
            consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        });
        afterEach(() => consoleError.mockRestore());

        it('stores a valid report', async () => {
            render(withIntl(<InputFile fileName="loadedResults" />));
            const report = { req_1_1_1: 1, req_2_1_1: 0.25, req_12_5_3: null, 'Company Name': 'ACME', 'AISVS Version': '1.01' };
            uploadJson(JSON.stringify(report));

            await waitFor(() => expect(sessionStorage.getItem('loadedResults')).not.toBeNull());
            expect(JSON.parse(sessionStorage.getItem('loadedResults')!)).toEqual(report);
        });

        it('keeps only valid answers and known fields from an untrusted file', async () => {
            render(withIntl(<InputFile fileName="loadedResults" />));
            uploadJson(JSON.stringify({
                req_1_1_1: 1,
                req_1_1_2: 'abc',
                req_1_1_3: 99,
                'Company Name': 'ACME',
                injected: '<img src=x onerror=alert(1)>',
            }));

            await waitFor(() => expect(sessionStorage.getItem('loadedResults')).not.toBeNull());
            expect(JSON.parse(sessionStorage.getItem('loadedResults')!)).toEqual({ req_1_1_1: 1, 'Company Name': 'ACME' });
        });
    });

    it('refuses a report saved for another AISVS version', async () => {
        render(withIntl(<InputFile fileName="loadedResults" />));
        uploadJson(JSON.stringify({ req_1_1_1: 1, 'AISVS Version': '1.02' }));

        expect(await screen.findByText(en.upload.errorOtherVersion)).toBeInTheDocument();
        expect(sessionStorage.getItem('loadedResults')).toBeNull();
    });

    it('refuses a file over the size limit without reading it', async () => {
        render(withIntl(<InputFile fileName="loadedResults" />));
        uploadJson('x'.repeat(1024 * 1024 + 1));

        expect(await screen.findByText(en.upload.errorTooLarge)).toBeInTheDocument();
        expect(sessionStorage.getItem('loadedResults')).toBeNull();
    });

    it('reports a full browser storage instead of failing silently', async () => {
        const consoleError = jest.spyOn(console, 'error').mockImplementation(() => undefined);
        const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError');
        });
        try {
            render(withIntl(<InputFile fileName="loadedResults" />));
            uploadJson(JSON.stringify({ req_1_1_1: 1 }));
            expect(await screen.findByText(en.upload.errorTooLarge)).toBeInTheDocument();
        } finally {
            setItem.mockRestore();
            consoleError.mockRestore();
        }
    });

    it('has the new upload messages in both languages', () => {
        for (const key of ['errorOtherVersion', 'errorTooLarge']) {
            expect(en.upload[key]).toBeTruthy();
            expect(pt.upload[key]).toBeTruthy();
            expect(pt.upload[key]).not.toBe(en.upload[key]);
        }
    });

    it('still rejects JSON that is not an assessment', async () => {
        render(withIntl(<InputFile fileName="loadedResults" />));
        uploadJson(JSON.stringify({ hello: 'world' }));

        expect(await screen.findByText(en.upload.errorFormat)).toBeInTheDocument();
        expect(sessionStorage.getItem('loadedResults')).toBeNull();
    });
});

describe('LegacyDataNotice', () => {
    beforeEach(() => localStorage.clear());

    it('renders nothing when there is no archived data', () => {
        const { container } = render(withIntl(<LegacyDataNotice />));
        expect(container).toBeEmptyDOMElement();
    });

    it('announces archived targets and plans from the draft and lets the user delete them', async () => {
        localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify({ 'C1.1': { target: 2 } }));
        localStorage.setItem(ACTION_PLANS_STORAGE_KEY, JSON.stringify([]));
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(true);

        render(withIntl(<LegacyDataNotice />));

        expect(await screen.findByRole('status')).toHaveTextContent(en.maturity.legacyNoticeTitle);
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).not.toBeNull();

        fireEvent.click(screen.getByRole('button', { name: en.maturity.legacyNoticeDismiss }));

        await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).toBeNull();
        confirm.mockRestore();
    });

    it('keeps the archive when the user cancels the deletion', async () => {
        localStorage.setItem(TARGETS_STORAGE_KEY, JSON.stringify({ 'C1.1': { target: 2 } }));
        const confirm = jest.spyOn(window, 'confirm').mockReturnValue(false);

        render(withIntl(<LegacyDataNotice />, pt));
        fireEvent.click(await screen.findByRole('button', { name: pt.maturity.legacyNoticeDismiss }));

        expect(screen.getByRole('status')).toBeInTheDocument();
        expect(localStorage.getItem(TARGETS_STORAGE_KEY + LEGACY_ARCHIVE_SUFFIX)).not.toBeNull();
        confirm.mockRestore();
    });
});
