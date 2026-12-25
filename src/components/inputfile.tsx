import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { isRequirementKey } from '../features/assessment/surveys/aisvs/keys';
import { MAX_REPORT_BYTES, classifyReport, sanitizeReport } from '../features/assessment/surveys/aisvs/compat';

interface InputFileProps {
  fileName: string;
  pageName?: string;
}

const InputFile = (props: InputFileProps) => {
    const t = useTranslations('upload');
    const tA11y = useTranslations('a11y');
    const [uploadState,   setUploadState]   = useState(false);
    const [uploadMessage, setUploadMessage] = useState('');
    const [uploadColour,  setUploadColour]  = useState<'default' | 'red'>('default');
    const uploadPageState = props.pageName === 'assesment';

    const onDrop = useCallback((acceptedFiles: File[]) => {
        acceptedFiles.forEach(file => {
            const reader = new FileReader();

            if ((file as any).path?.split('.').pop() === 'json' || file.name.endsWith('.json')) {
                const fail = (messageKey: string) => {
                    setUploadMessage(t(messageKey));
                    setUploadColour('red');
                };
                if (file.size > MAX_REPORT_BYTES) {
                    fail('errorTooLarge');
                    return;
                }
                reader.onabort = () => console.warn('File Reading was aborted');
                reader.onerror = () => console.warn('file reading has failed');
                reader.onload = () => {
                    let clean: Record<string, unknown>;
                    try {
                        const parsed = JSON.parse(reader.result as string);
                        const kind = classifyReport(parsed);
                        if (kind === 'legacy-draft') return fail('errorLegacyDraft');
                        if (kind === 'other-version') return fail('errorOtherVersion');
                        // Imported files are untrusted: keep only known keys with valid values.
                        clean = sanitizeReport(parsed);
                    } catch {
                        return fail('errorFormat');
                    }
                    const hasQuestions = Object.keys(clean).some(isRequirementKey);
                    const hasMetadata  = 'Company Name' in clean || 'llmAnalysis' in clean;
                    if (!hasQuestions && !hasMetadata) return fail('errorFormat');

                    try {
                        sessionStorage.setItem(props.fileName, JSON.stringify(clean));
                    } catch {
                        return fail('errorTooLarge');
                    }
                    location.reload();
                    setUploadState(true);
                };
                reader.readAsText(file);
            } else {
                console.warn("File wasn't a JSON");
                setUploadMessage(t('errorFormat'));
                setUploadColour('red');
            }
        });
    }, [t, props.fileName]);

    const { getRootProps, getInputProps } = useDropzone({ onDrop });

    const rootProps = getRootProps();

    return (
        <>
            <motion.div
                whileHover={uploadPageState ? undefined : { scale: 1.01 }}
                transition={{ duration: 0.15 }}
                className={
                    uploadPageState
                        ? 'flex justify-around items-center py-3 px-[10%] bg-white/5 border-b border-cyan-400/30'
                        : 'border-2 border-dashed border-white/20 rounded-xl p-6 text-center cursor-pointer bg-white/5 backdrop-blur-sm transition-all duration-200 hover:border-cyan-400/50'
                }
            >
                <div {...rootProps} style={{ width: '100%' }}>
                    <input {...getInputProps()} />
                    <p className={`text-lg ${uploadColour === 'red' ? 'text-red-400' : 'text-slate-300'}`}>
                        {uploadMessage || t('dropzone')}
                    </p>
                    <div className="flex justify-center">
                        <Image
                            src={uploadState ? '/uploadSuccessful.png' : '/dragndrop.png'}
                            width={75}
                            height={75}
                            alt={uploadState ? tA11y('uploadSuccess') : tA11y('dragAndDrop')}
                        />
                    </div>
                </div>
            </motion.div>
        </>
    );
};

export default InputFile;
