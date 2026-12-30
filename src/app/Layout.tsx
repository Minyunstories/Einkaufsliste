import { useEffect, type ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { openCount } from '../model/views'
import { SyncBadge } from '../sync/SyncBadge'
import { Icon } from '../ui/Icon'
import { startList } from './lastList'
import type { ShoppingSnapshot } from './useShopping'
import './layout.css'
import '../items/items.css'

export function Layout({ data, children }: { data: ShoppingSnapshot; children: ReactNode }) {
  const start = startList(data.lists)
  const { pathname } = useLocation()
  // Every page starts at its top. In braces: newer browsers return a promise here, which React would take for a clean-up.
  useEffect(() => {
    void window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="layout">
      <nav className="nav" aria-label="Bereiche">
        <span className="brand">Einkauf</span>
        <NavLink to={start ? `/liste/${start.id}` : '/listen'} className="nav-entry">
          <Icon name="cart" size={22} />
          <span>Einkauf</span>
        </NavLink>
        <div className="nav-categories">
          <span className="nav-heading">Listen</span>
          {data.lists.map((list) => (
            <NavLink key={list.id} to={`/liste/${list.id}`}>
              <span className="cat-dot" style={{ background: list.color }} />
              <span className="nav-name">{list.name}</span>
              <span className="count">{openCount(data.items, list.id) || ''}</span>
            </NavLink>
          ))}
        </div>
        <NavLink to="/listen">
          <Icon name="lists" size={22} />
          <span>
            Listen<span className="nav-wide"> verwalten</span>
          </span>
        </NavLink>
        <NavLink to="/abteilungen">
          <Icon name="aisles" size={22} />
          <span>Abteilungen</span>
        </NavLink>
        <NavLink to="/einstellungen">
          <Icon name="settings" size={22} />
          <span>Einstellungen</span>
        </NavLink>
        <div className="nav-status">
          <SyncBadge />
        </div>
      </nav>
      <main className="main">
        {/* Phone: scrolls away with the page, so it never covers the add button. */}
        <div className="phone-status">
          <SyncBadge />
        </div>
        {children}
      </main>
    </div>
  )
}
