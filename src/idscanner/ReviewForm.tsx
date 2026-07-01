import { useState } from 'react';
import { IdData } from '../types/idData';

const FIELDS: { key: keyof IdData; label: string }[] = [
  { key: 'cccdNumber', label: 'Số CCCD' },
  { key: 'oldIdNumber', label: 'Số CMND cũ' },
  { key: 'fullName', label: 'Họ và tên' },
  { key: 'dateOfBirth', label: 'Ngày sinh' },
  { key: 'gender', label: 'Giới tính' },
  { key: 'permanentAddress', label: 'Nơi thường trú' },
  { key: 'issueDate', label: 'Ngày cấp' },
  { key: 'hometown', label: 'Quê quán' },
];

export function ReviewForm({
  value,
  onConfirm,
}: {
  value: IdData;
  onConfirm: (data: IdData) => void;
}) {
  const [data, setData] = useState<IdData>(value);

  function set(key: keyof IdData, v: string) {
    setData((d) => ({ ...d, [key]: v }));
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onConfirm(data);
      }}
      style={{ maxWidth: 480, margin: '0 auto', padding: 16 }}
    >
      <h2 style={{ fontSize: 22 }}>Kiểm tra thông tin</h2>
      {FIELDS.map(({ key, label }) => (
        <div key={key} style={{ marginTop: 12 }}>
          <label htmlFor={key} style={{ display: 'block', fontSize: 16 }}>
            {label}
          </label>
          <input
            id={key}
            value={String(data[key] ?? '')}
            onChange={(e) => set(key, e.target.value)}
            style={{ width: '100%', fontSize: 18, padding: 10 }}
          />
        </div>
      ))}
      <button type="submit" style={{ width: '100%', fontSize: 20, padding: 14, marginTop: 16 }}>
        Lưu
      </button>
    </form>
  );
}
