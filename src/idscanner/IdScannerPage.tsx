import { useEffect, useState } from 'react';
import { Capture } from './Capture';
import { ReviewForm } from './ReviewForm';
import { submitToSheet } from './services/sheetSubmitter';
import { enqueue, queueCount, flushQueue } from './services/offlineQueue';
import { APPS_SCRIPT_URL, SHARED_SECRET } from '../config';
import type { IdData } from '../types/idData';

type Stage = 'capture' | 'review' | 'done';

export function IdScannerPage() {
  const [stage, setStage] = useState<Stage>('capture');
  const [draft, setDraft] = useState<IdData | null>(null);
  const [heading, setHeading] = useState('');
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(queueCount);

  async function doFlush() {
    const remaining = await flushQueue((item) =>
      submitToSheet(item, APPS_SCRIPT_URL, SHARED_SECRET),
    );
    setPending(remaining);
  }

  useEffect(() => {
    void doFlush();
  }, []);

  function reset() {
    setStage('capture');
    setDraft(null);
    setHeading('');
    setMessage('');
  }

  async function handleConfirm(data: IdData) {
    const withDate: IdData = { ...data, scanDate: new Date().toISOString() };
    try {
      const r = await submitToSheet(withDate, APPS_SCRIPT_URL, SHARED_SECRET);
      if (r.status === 'ok') {
        setHeading('Đã lưu');
        setMessage('');
      } else if (r.status === 'duplicate') {
        setHeading('Đã có sẵn');
        setMessage('Người này đã được lưu ngày ' + r.firstScanDate);
      } else if (r.status === 'offline') {
        let count = 0;
        try {
          enqueue(withDate);
          count = queueCount();
        } catch {
          // storage full — count stays 0
        }
        setPending(queueCount());
        setHeading('Đã lưu');
        setMessage('Mất mạng — đã lưu tạm (' + count + ' chờ gửi).');
      } else {
        // server-error — do NOT enqueue
        setHeading('Chưa lưu');
        setMessage('Lỗi máy chủ: ' + r.message + '. Vui lòng thử lại.');
      }
    } catch {
      setHeading('Đã lưu');
      setMessage('Không lưu được lên máy chủ. Vui lòng thử lại.');
    } finally {
      setStage('done');
      setPending(queueCount());
    }
  }

  if (stage === 'capture') {
    return (
      <div>
        <Capture
          onResult={(data) => {
            setDraft(data);
            setStage('review');
          }}
        />
        {pending > 0 && (
          <div style={{ maxWidth: 480, margin: '0 auto', padding: '0 16px' }}>
            <button
              onClick={() => void doFlush()}
              style={{ width: '100%', fontSize: 18, padding: 14, marginTop: 8 }}
            >
              {'Gửi lại (' + pending + ')'}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (stage === 'review' && draft) {
    return <ReviewForm value={draft} onConfirm={handleConfirm} />;
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <h2 style={{ fontSize: 22 }}>{heading}</h2>
      {message && <p style={{ fontSize: 18 }}>{message}</p>}
      <button
        onClick={reset}
        style={{ width: '100%', fontSize: 20, padding: 16, marginTop: 12 }}
      >
        Quét tiếp
      </button>
    </div>
  );
}
