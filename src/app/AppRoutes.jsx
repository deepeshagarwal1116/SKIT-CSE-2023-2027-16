import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./AppLayout";
import DashboardPage from "../features/dashboard/DashboardPage";
import TopicPage from "../features/topics/TopicPage";
import AlgorithmPage from "../features/topics/AlgorithmPage";
import ProgressPage from "../features/progress/ProgressPage";

// Every page of the signed-in app. Each feature owns its page component.
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="topics/:topicId" element={<TopicPage />} />
        {/* ?tab=visualize | quiz | practice */}
        <Route path="topics/:topicId/:algorithmId" element={<AlgorithmPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
