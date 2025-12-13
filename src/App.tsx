import { ThemeProvider } from "@/components/theme-provider"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { LandingPage } from "@/pages/landing"
import { PitchMeasurePage } from "@/pages/pitch-measure"
import { VideosPage } from "@/pages/videos"
import { MobilityPage } from "@/pages/mobility"
import AnatomyPage from "@/pages/anatomy"
import MuscleExercisesPage from "@/pages/muscle-exercises"

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pitch-measure" element={<PitchMeasurePage />} />
          <Route path="/videos" element={<VideosPage />} />
          <Route path="/mobility" element={<MobilityPage />} />
          <Route path="/anatomy" element={<AnatomyPage />} />
          <Route path="/exercises/:muscleId" element={<MuscleExercisesPage />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App