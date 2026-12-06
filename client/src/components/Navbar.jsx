import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";
import LanguageSwitcher from "./LanguageSwitcher";

const link = "hover:text-orange-600";

function Dropdown({ label, items, align = "left", children }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} className={`${link} flex items-center gap-1`}>
        {label} <span className="text-xs">▾</span>
      </button>
      {open && (
        <div className={`absolute z-50 mt-2 min-w-52 rounded-lg bg-white py-1 shadow-xl ${align === "right" ? "right-0" : "left-0"}`}>
          {items.map((item) => (
            <Link key={item.to} to={item.to} className="block px-4 py-2 text-sm hover:bg-orange-50">
              {item.label}
            </Link>
          ))}
          {children}
        </div>
      )}
    </div>
  );
}

export default function Navbar() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const role = user?.role;
  const isStaff = role === "shelter_staff" || role === "admin";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const accountItems = user
    ? [
        { to: "/my-applications", label: t("nav.myApplications") },
        { to: "/favorites", label: t("nav.favorites") },
        { to: "/my-donations", label: t("nav.myDonations") },
        { to: "/rescues/mine", label: t("nav.myRescueReports") },
        ...(["volunteer", "shelter_staff", "admin"].includes(role)
          ? [{ to: "/rescues/assigned", label: t("nav.myRescueCases") }]
          : []),
        ...(role === "volunteer"
          ? [{ to: "/volunteer", label: t("nav.volunteerHub") }, { to: "/volunteer/tasks", label: t("nav.myShifts") }]
          : []),
        ...(!["veterinarian", "admin"].includes(role) ? [{ to: "/shelter", label: t("nav.myShelter") }] : []),
      ]
    : [];

  const staffItems = [
    ...(isStaff
      ? [
          { to: "/staff/pets/new", label: t("nav.addPet") },
          { to: "/staff/applications", label: t("nav.reviewApplications") },
          { to: "/rescues", label: t("nav.rescueCases") },
          { to: "/staff/volunteers", label: t("nav.volunteers") },
          { to: "/staff/tasks", label: t("nav.volunteerTasks") },
          { to: "/campaigns/new", label: t("nav.newCampaign") },
        ]
      : []),
    ...(["shelter_staff", "veterinarian", "admin"].includes(role)
      ? [{ to: "/medical", label: t("nav.medicalRecords") }]
      : []),
  ];

  const adminItems =
    role === "admin"
      ? [
          { to: "/admin/dashboard", label: t("nav.dashboard") },
          { to: "/admin/shelters", label: t("nav.manageShelters") },
          { to: "/admin/certificates", label: t("nav.certificates") },
          { to: "/admin/reports", label: t("nav.reportedListings") },
          { to: "/admin/audit", label: t("nav.auditLog") },
        ]
      : [];

  const mainLinks = [
    { to: "/", label: t("nav.findPet") },
    { to: "/match", label: t("nav.findMatch") },
    { to: "/shelters", label: t("nav.shelters") },
    { to: "/lostfound", label: t("nav.lostFound") },
    { to: "/campaigns", label: t("nav.donate") },
  ];

  const groups = [
    { label: role === "veterinarian" ? t("nav.vetTools") : t("nav.staff"), items: staffItems },
    { label: t("nav.admin"), items: adminItems },
  ].filter((g) => g.items.length > 0);

  const roleText = role ? t(`roles.${role}`) : "";

  return (
    <nav className="bg-white shadow print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-orange-600">🐾 PawCare</Link>

        {/* Desktop */}
        <div className="hidden flex-1 items-center justify-between gap-4 text-sm md:flex">
          <div className="flex items-center gap-4">
            {mainLinks.map((l) => <Link key={l.to} to={l.to} className={link}>{l.label}</Link>)}
            {user && (
              <Link to="/rescues/new" className="font-medium text-red-600 hover:text-red-700">{t("nav.reportRescue")}</Link>
            )}
            {groups.map((g) => <Dropdown key={g.items[0].to} label={g.label} items={g.items} />)}
          </div>

          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            {user ? (
              <>
                <NotificationBell />
                <Dropdown label={`${user.name} (${roleText})`} items={accountItems} align="right">
                  <button onClick={handleLogout}
                    className="block w-full border-t px-4 py-2 text-left text-sm text-red-600 hover:bg-orange-50">
                    {t("nav.logout")}
                  </button>
                </Dropdown>
              </>
            ) : (
              <>
                <Link to="/login" className={link}>{t("nav.login")}</Link>
                <Link to="/register" className="rounded bg-orange-600 px-3 py-1 text-white hover:bg-orange-700">
                  {t("nav.register")}
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-3 md:hidden">
          <LanguageSwitcher />
          {user && <NotificationBell />}
          <button onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu" className="text-2xl">
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="space-y-4 border-t px-4 py-4 text-sm md:hidden">
          <div className="flex flex-col gap-2">
            {mainLinks.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            {user && <Link to="/rescues/new" className="font-medium text-red-600">{t("nav.reportRescue")}</Link>}
          </div>
          {user && accountItems.length > 0 && (
            <div className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase text-gray-400">{user.name} ({roleText})</p>
              {accountItems.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            </div>
          )}
          {groups.map((g) => (
            <div key={g.items[0].to} className="flex flex-col gap-2">
              <p className="text-xs font-semibold uppercase text-gray-400">{g.label}</p>
              {g.items.map((l) => <Link key={l.to} to={l.to}>{l.label}</Link>)}
            </div>
          ))}
          {user ? (
            <button onClick={handleLogout} className="text-red-600">{t("nav.logout")}</button>
          ) : (
            <div className="flex gap-4">
              <Link to="/login">{t("nav.login")}</Link>
              <Link to="/register" className="font-medium text-orange-600">{t("nav.register")}</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}