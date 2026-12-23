import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import { NewBook, EditBook } from './pages/BookEditor';
import About from './pages/About';
import NotFound from './pages/NotFound';

export default function App() {
  return <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="books" element={<Books />} />
      <Route path="books/new" element={<NewBook />} />
      <Route path="books/:id" element={<BookDetail />} />
      <Route path="books/:id/edit" element={<EditBook />} />
      <Route path="about" element={<About />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>;
}
