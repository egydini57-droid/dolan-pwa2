import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SplashScreen from "../components/SplashScreen";

const SPLASH_DURATION = 2800;
const FADE_DURATION = 500;

export default function StartupPage() {
  const navigate = useNavigate();
  const [hiding, setHiding] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setHiding(true), SPLASH_DURATION);
    const routeTimer = window.setTimeout(() => {
      navigate(localStorage.getItem("dolan-token") ? "/guru" : "/login", { replace: true });
    }, SPLASH_DURATION + FADE_DURATION);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(routeTimer);
    };
  }, [navigate]);

  return <SplashScreen duration={SPLASH_DURATION} hiding={hiding} />;
}
