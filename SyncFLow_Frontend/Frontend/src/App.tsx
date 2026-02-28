import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/context/AppContext";
import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import ToastStack from "@/components/ToastStack";
import Dashboard from "@/pages/Dashboard";
import Summarizer from "@/pages/Summarizer";
import TaskExtractor from "@/pages/TaskExtractor";
import Scheduler from "@/pages/Scheduler";
import ResearchCopilot from "@/pages/ResearchCopilot";
import DeepWork from "@/pages/DeepWork";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AppProvider>
        <BrowserRouter>
          <div className="flex h-screen w-full overflow-hidden bg-background">
            <Sidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              <Topbar />
              <main className="flex-1 overflow-y-auto">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/summarizer" element={<Summarizer />} />
                  <Route path="/tasks" element={<TaskExtractor />} />
                  <Route path="/scheduler" element={<Scheduler />} />
                  <Route path="/research" element={<ResearchCopilot />} />
                  <Route path="/deep-work" element={<DeepWork />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </main>
            </div>
            <ToastStack />
          </div>
          <Toaster />
        </BrowserRouter>
      </AppProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
