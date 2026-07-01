import { useRef, useState } from 'react';
import { IdData, createEmptyIdData } from '../types/idData';
import { parseQrFront } from './core/qrParser';
import { decodeQrFromImageElement } from './core/qrDecoder';
import { preprocessForOcr } from './core/imagePreprocess';
import { TesseractProvider } from './core/tesseractProvider';

const ocr = new TesseractProvider();

async function imageFromFile(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    await new Promise((res, rej) => {
      img.onload = res;
      img.onerror = rej;
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
  return img;
}

export function Capture({ onResult }: { onResult: (data: IdData) => void }) {
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  async function handleImage(img: HTMLImageElement) {
    setBusy(true);
    try {
      setStatus('Đang tìm mã QR…');
      const qr = await decodeQrFromImageElement(img);
      const parsed = qr ? parseQrFront(qr) : null;
      if (parsed) {
        onResult(parsed);
        return;
      }
      setStatus('Không có QR. Đang đọc chữ (OCR)…');
      const canvas = preprocessForOcr(img, img.naturalWidth, img.naturalHeight);
      const fields = await ocr.extract(canvas);
      onResult({ ...createEmptyIdData('ocr'), ...fields });
    } finally {
      setBusy(false);
      setStatus('');
    }
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (busy) return;
    const file = e.target.files?.[0];
    if (!file) return;
    await handleImage(await imageFromFile(file));
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}>
      <h2 style={{ fontSize: 22 }}>Quét CCCD</h2>
      {busy && <p style={{ fontSize: 18 }}>{status}</p>}

      <button
        onClick={() => cameraRef.current?.click()}
        disabled={busy}
        style={{ width: '100%', fontSize: 20, padding: 16, marginTop: 12 }}
      >
        📷 Chụp ảnh
      </button>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={onFile}
        style={{ display: 'none' }}
      />

      <button
        onClick={() => galleryRef.current?.click()}
        disabled={busy}
        style={{ width: '100%', fontSize: 20, padding: 16, marginTop: 12 }}
      >
        🖼️ Chọn ảnh có sẵn
      </button>
      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        onChange={onFile}
        style={{ display: 'none' }}
      />

      <button
        onClick={() => onResult(createEmptyIdData('manual'))}
        disabled={busy}
        style={{ width: '100%', fontSize: 18, padding: 14, marginTop: 12 }}
      >
        ✍️ Nhập tay
      </button>

      <p style={{ fontSize: 14, color: '#6b7280', marginTop: 12 }}>
        Mẹo: chụp rõ, đủ sáng, lấy hết thẻ trong khung. Nếu sai, bạn vẫn sửa
        được ở bước sau.
      </p>
    </div>
  );
}
