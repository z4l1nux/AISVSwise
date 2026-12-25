import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Archive } from 'lucide-react';
import { clearLegacyArchive, ensureCurrentStandard, readLegacyArchive } from './standardVersion';

/**
 * Tells the user that targets and action plans saved with the pre-1.0 AISVS
 * draft were archived, and lets them download or permanently delete the archive.
 */
export default function LegacyDataNotice() {
    const t = useTranslations('maturity');
    const [hasArchive, setHasArchive] = useState(false);

    useEffect(() => {
        ensureCurrentStandard();
        setHasArchive(readLegacyArchive() !== null);
    }, []);

    if (!hasArchive) return null;

    const download = () => {
        const archive = readLegacyArchive();
        if (!archive) return;
        const payload = { source: 'AISVSwise targets and action plans saved with the pre-1.0 AISVS draft', ...archive };
        const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = 'AISVSwise-legacy-targets-and-plans.json';
        link.click();
        URL.revokeObjectURL(url);
    };

    const dismiss = () => {
        if (!window.confirm(t('legacyNoticeDismissConfirm'))) return;
        clearLegacyArchive();
        setHasArchive(false);
    };

    return (
        <div role="status" className="mb-8 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-100">
            <div className="mb-1 flex items-center gap-2 font-semibold">
                <Archive className="h-4 w-4" aria-hidden="true" />
                {t('legacyNoticeTitle')}
            </div>
            <p className="mb-3 text-amber-100/90">{t('legacyNoticeBody')}</p>
            <div className="flex flex-wrap gap-3">
                <button type="button" className="btn" onClick={download}>{t('legacyNoticeDownload')}</button>
                <button type="button" className="btn" onClick={dismiss}>{t('legacyNoticeDismiss')}</button>
            </div>
        </div>
    );
}
