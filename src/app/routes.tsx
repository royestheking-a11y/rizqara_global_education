import { useAuth } from "./hooks/useAuth";
import { createBrowserRouter, Navigate, Outlet } from "react-router";
import { Header } from "./components/layout/Header";
import { Footer } from "./components/layout/Footer";
import { WhatsAppButton } from "./components/layout/WhatsAppButton";
import { ScrollToTop } from "./components/layout/ScrollToTop";
import Home from "./pages/Home";
import { lazy, Suspense } from "react";
import { NotFoundPage, RouteErrorPage } from "./pages/NotFound";

// Home loads with the first bundle; every other page is fetched when it is first opened.
const page = <T extends Record<string, any>>(load: () => Promise<T>, name: keyof T = "default") =>
  lazy(() => load().then(m => ({ default: m[name] })));

const Scholarships = page(() => import("./pages/Scholarships"));
const ScholarshipDetails = page(() => import("./pages/ScholarshipDetails"));
const StudentDashboard = page(() => import("./pages/StudentDashboard"));
const AdminDashboard = page(() => import("./pages/AdminDashboard"));
const Login = page(() => import("./pages/Login"));
const Register = page(() => import("./pages/Register"));
const Contact = page(() => import("./pages/Contact"));
const other = () => import("./pages/OtherPages");
const CountriesPage = page(other, "CountriesPage");
const CountryDetailsPage = page(other, "CountryDetailsPage");
const ServicesPage = page(other, "ServicesPage");
const ServiceDetailsPage = page(other, "ServiceDetailsPage");
const BlogPage = page(other, "BlogPage");
const BlogDetailsPage = page(other, "BlogDetailsPage");
const NoticePage = page(other, "NoticePage");
const SuccessGalleryPage = page(other, "SuccessGalleryPage");
const AboutPage = page(other, "AboutPage");
const FAQPage = page(other, "FAQPage");
const NoIELTSPage = page(other, "NoIELTSPage");
const legal = () => import("./pages/LegalPages");
const PrivacyPolicyPage = page(legal, "PrivacyPolicyPage");
const TermsConditionsPage = page(legal, "TermsConditionsPage");
const RefundPolicyPage = page(legal, "RefundPolicyPage");
const AIGuidePage = page(() => import("./pages/AIGuide"), "AIGuidePage");
const DeadlineCalendarPage = page(() => import("./pages/DeadlineCalendar"), "DeadlineCalendarPage");
const PhotoCreditsPage = page(() => import("./pages/PhotoCredits"), "PhotoCreditsPage");
const passwords = () => import("./pages/PasswordReset");
const ForgotPasswordPage = page(passwords, "ForgotPasswordPage");
const ResetPasswordPage = page(passwords, "ResetPasswordPage");

function PageLoading() {
  return (
    <div role="status" aria-label="Loading page" className="min-h-[60vh] grid place-items-center">
      <span className="w-9 h-9 rounded-full border-[3px] border-[#500000]/15 border-t-[#500000] animate-spin" />
    </div>
  );
}

function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}

function AuthLayout() {
  return (
    <div>
      <ScrollToTop />
      <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
      <WhatsAppButton />
    </div>
  );
}

function DashboardLayout() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageLoading />}><Outlet /></Suspense>
      <div className="hidden lg:block"><WhatsAppButton /></div>
    </>
  );
}

function AppLaunch() {
  const { loading, isLoggedIn, isAdmin } = useAuth();

  if (loading) {
    return <main role="status" className="grid min-h-dvh place-items-center bg-background text-sm text-primary">Opening RizQara…</main>;
  }

  const destination = isLoggedIn ? (isAdmin ? "/admin" : "/dashboard") : "/login";
  return <Navigate to={destination} replace />;
}

export const router = createBrowserRouter([
  { path: "/app", Component: AppLaunch },
  {
    path: "/",
    Component: RootLayout,
    ErrorBoundary: RouteErrorPage,
    children: [
      { index: true, Component: Home },
      { path: "scholarships", Component: Scholarships },
      { path: "scholarships/:id", Component: ScholarshipDetails },
      { path: "countries", Component: CountriesPage },
      { path: "countries/:id", Component: CountryDetailsPage },
      { path: "services", Component: ServicesPage },
      { path: "services/:id", Component: ServiceDetailsPage },
      { path: "blog", Component: BlogPage },
      { path: "blog/:slug", Component: BlogDetailsPage },
      { path: "notice", Component: NoticePage },
      { path: "success-gallery", Component: SuccessGalleryPage },
      { path: "about", Component: AboutPage },
      { path: "contact", Component: Contact },
      { path: "faq", Component: FAQPage },
      { path: "ai-guide", Component: AIGuidePage },
      { path: "no-ielts-scholarships-for-international-students", Component: NoIELTSPage },
      { path: "privacy-policy", Component: PrivacyPolicyPage },
      { path: "terms-conditions", Component: TermsConditionsPage },
      { path: "refund-policy", Component: RefundPolicyPage },
      { path: "photo-credits", Component: PhotoCreditsPage },
      { path: "deadlines", Component: DeadlineCalendarPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
  {
    Component: AuthLayout,
    children: [
      { path: "/login", Component: Login },
      { path: "/register", Component: Register },
      { path: "/forgot-password", Component: ForgotPasswordPage },
      { path: "/reset-password", Component: ResetPasswordPage },
    ],
  },
  {
    Component: DashboardLayout,
    children: [
      { path: "/dashboard", Component: StudentDashboard },
      { path: "/dashboard/:tab", Component: StudentDashboard },
      { path: "/admin", Component: AdminDashboard },
      { path: "/admin/:tab", Component: AdminDashboard },
    ],
  },
]);
