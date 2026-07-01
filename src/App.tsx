import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthGate } from './auth/AuthGate';
import { ToolLauncher } from './launcher/ToolLauncher';
import { IdScannerPage } from './idscanner/IdScannerPage';

function App() {
  return (
    <AuthGate>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ToolLauncher />} />
          <Route path="/id-scanner" element={<IdScannerPage />} />
        </Routes>
      </BrowserRouter>
    </AuthGate>
  );
}

export default App;
