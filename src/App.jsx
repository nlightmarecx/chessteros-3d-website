import { Route, BrowserRouter as Router, Routes } from "react-router-dom";

import { Footer, Navbar } from "./components";
import { About, Contact, Cosmos, Home, Projects } from "./pages";

const App = () => {
  return (
    <main className="bg-slate-300/20">
      <Router basename={import.meta.env.BASE_URL}>
        <Routes>
          {/* New: the DIYB cosmic intro is the landing page. */}
          <Route path="/" element={<Cosmos />} />

          {/* Adrian Hajdin's portfolio, unchanged; his Home is now /island. */}
          <Route
            path="/*"
            element={
              <>
                <Navbar />
                <Routes>
                  <Route path="/island" element={<Home />} />
                  <Route
                    path="/*"
                    element={
                      <>
                        <Routes>
                          <Route path="/about" element={<About />} />
                          <Route path="/projects" element={<Projects />} />
                          <Route path="/contact" element={<Contact />} />
                        </Routes>
                        <Footer />
                      </>
                    }
                  />
                </Routes>
              </>
            }
          />
        </Routes>
      </Router>
    </main>
  );
};

export default App;
