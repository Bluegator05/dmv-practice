import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ShieldCheck,
  Home,
  ClipboardCheck,
  Layers,
  BookOpen,
  RotateCcw,
  TrendingUp,
  LogOut,
  Car,
  Users,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useProgressStore } from '../store/progress';
import './Header.css';

const Header: React.FC = () => {
  const { pathname } = useLocation();
  const missedCount = useProgressStore((s) => s.missedQuestions.length);
  const linkedStudents = useProgressStore((s) => s.linkedStudents);
  const isParent = linkedStudents.length > 0;

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    ...(isParent ? [{ to: '/parent', label: 'Parent', icon: Users }] : []),
    { to: '/quiz', label: 'Exam', icon: ClipboardCheck },
    { to: '/flashcards', label: 'Signs', icon: Layers },
    { to: '/review', label: 'Weak Areas', icon: RotateCcw, badge: missedCount },
    { to: '/study', label: 'Study Bank', icon: BookOpen },
    { to: '/driving', label: 'Simulator', icon: Car },
    { to: '/history', label: 'History', icon: TrendingUp },
  ];

  const mobileTabs = isParent
    ? [
        { to: '/', label: 'Home', icon: Home },
        { to: '/parent', label: 'Parent', icon: Users },
        { to: '/quiz', label: 'Exam', icon: ClipboardCheck },
        { to: '/flashcards', label: 'Signs', icon: Layers },
        { to: '/study', label: 'Bank', icon: BookOpen },
      ]
    : [
        { to: '/', label: 'Home', icon: Home },
        { to: '/quiz', label: 'Exam', icon: ClipboardCheck },
        { to: '/flashcards', label: 'Signs', icon: Layers },
        { to: '/review', label: 'Review', icon: RotateCcw, badge: missedCount },
        { to: '/study', label: 'Bank', icon: BookOpen },
      ];

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <>
      <header className="top-header">
        <div className="top-header-inner">
          <Link to="/" className="brand-link">
            <div className="brand-badge">
              <ShieldCheck size={20} />
            </div>
            <div className="brand-copy">
              <span className="brand-title">
                Texas <span className="gradient-text">DPS Prep</span>
              </span>
              <span className="brand-sub">Class C Permit &amp; License</span>
            </div>
          </Link>

          <nav className="desktop-nav" aria-label="Primary">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`nav-pill ${isActive ? 'active' : ''}`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            className="signout-btn"
            title="Sign out"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="mobile-tab-bar" aria-label="Mobile Navigation">
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`mobile-tab ${isActive ? 'active' : ''}`}
            >
              <div className="mobile-tab-icon-wrap">
                <Icon size={20} />
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="mobile-badge">{tab.badge > 99 ? '99+' : tab.badge}</span>
                )}
              </div>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Header;
