
import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

const App = () => {
    return (
        <>
            <NavBar />

            <Routes>
                <Route path="/" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/book"
                        element={<BookParcelPage />}
                    />

                    <Route
                        path="/my-parcels"
                        element={<MyParcelsPage />}
                    />
                </Route>

                <Route element={<ProtectedRoute allowedRole="agent" />}>
                    <Route
                        path="/agent"
                        element={
                            <Suspense fallback={<h3>Loading agent tools...</h3>}>
                                <AgentPanel />
                            </Suspense>
                        }
                    />
                </Route>
            </Routes>
        </>
    );
};

export default App;
