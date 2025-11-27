import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layouts/MainLayout'
import Dashboard from './pages/Dashboard'
import EventList from './pages/EventList'
import EventDetail from './pages/EventDetail'
import HistoryEvents from './pages/HistoryEvents'
import SearchResults from './pages/SearchResults'

function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="events" element={<EventList />} />
          <Route path="events/:id" element={<EventDetail />} />
          <Route path="history" element={<HistoryEvents />} />
          <Route path="search" element={<SearchResults />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}

export default App

