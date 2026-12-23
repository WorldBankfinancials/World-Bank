import { useLocation } from "wouter";
import MePage from "@/pages/me";
import ProfileDetailsPage from "@/pages/profile-details";

export default function ProfilePage() {
  const [location] = useLocation();
  const cleanPath = location.split('?')[0].replace(/\/$/, '') || '/';

  // If path is specifically the Profile page or Profile Settings, render the dedicated Profile Details Page
  if (cleanPath === '/profile' || cleanPath === '/profile-settings' || cleanPath === '/profile-details') {
    return <ProfileDetailsPage />;
  }

  // Otherwise, render the Me dashboard page (/me)
  return <MePage />;
}
