import { Link } from 'react-router-dom';

export function ToolLauncher() {
  return (
    <div>
      <h1>Công cụ nội bộ</h1>
      <div className="tool-grid">
        <Link to="/id-scanner" className="tool-card">
          Quét CCCD
        </Link>
        <div className="tool-card tool-card--disabled" aria-disabled="true">
          (Công cụ khác — sắp có)
        </div>
      </div>
    </div>
  );
}
