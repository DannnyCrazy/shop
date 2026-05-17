import { BrowserRouter, Routes, Route } from 'react-router-dom';

function DashboardPage() {
  return <div className="p-8 text-center text-xl">管理后台</div>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
