import { useState, useEffect } from 'react'
import { sidebarZones, SidebarItem } from '../data/mockData'

interface SidebarProps {
  isOpen: boolean
  activeItem: string
  onSelect: (id: string) => void
}

// Tìm đường dẫn các node cha chứa activeItem để tự động mở rộng cây menu
function findParentIds(items: SidebarItem[], targetId: string, trail: string[] = []): string[] | null {
  for (const item of items) {
    if (item.id === targetId) {
      return trail
    }
    if (item.children?.length) {
      const found = findParentIds(item.children, targetId, [...trail, item.id])
      if (found) return found
    }
  }
  return null
}

export default function Sidebar({ isOpen, activeItem, onSelect }: SidebarProps) {
  // Các item đang mở (tree node bất kỳ)
  const [expanded, setExpanded] = useState<string[]>([
    'danh-muc-goc',
    'tap-doc',
    'tap-doc-phan2',
    'nnn-bang-sql',
  ])
  // Các zone đang collapsed
  const [collapsedZones, setCollapsedZones] = useState<string[]>([])

  // Tự động mở rộng node cha khi chuyển route/tab
  useEffect(() => {
    for (const zone of sidebarZones) {
      const parents = findParentIds(zone.items, activeItem)
      if (parents && parents.length > 0) {
        setExpanded(prev => Array.from(new Set([...prev, ...parents])))
        setCollapsedZones(prev => prev.filter(z => z !== zone.zoneId))
        break
      }
    }
  }, [activeItem])

  const toggleExpand = (id: string) =>
    setExpanded(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))

  const toggleZone = (zoneId: string) =>
    setCollapsedZones(prev =>
      prev.includes(zoneId) ? prev.filter(x => x !== zoneId) : [...prev, zoneId]
    )

  // Render đệ quy – depth 0 = top-level, 1 = con, 2 = cháu
  const renderItem = (item: SidebarItem, depth = 0): React.ReactNode => {
    const hasChildren = !!item.children?.length
    const isExpanded = expanded.includes(item.id)
    const isActive = activeItem === item.id

    if (depth === 0) {
      return (
        <div key={item.id}>
          <div
            id={`sidebar-item-${item.id}`}
            className={`sidebar-item ${isActive ? 'active' : ''}`}
            title={item.label}
            onClick={() => (hasChildren ? toggleExpand(item.id) : onSelect(item.id))}
          >
            <span className="sidebar-item-icon">{item.icon}</span>
            <span className="sidebar-item-label">{item.label}</span>
            {hasChildren && (
              <span className={`sidebar-chevron ${isExpanded ? 'open' : ''}`}>◀</span>
            )}
          </div>

          {hasChildren && (
            <div
              className="sidebar-submenu"
              style={{ maxHeight: isExpanded ? '3500px' : '0' }}
            >
              {item.children!.map(child => renderItem(child, 1))}
            </div>
          )}
        </div>
      )
    }

    if (depth === 1) {
      return (
        <div key={item.id}>
          <div
            id={`sidebar-item-${item.id}`}
            className={`sidebar-subitem ${isActive ? 'active' : ''} ${hasChildren ? 'has-children' : ''}`}
            title={item.label}
            onClick={() => (hasChildren ? toggleExpand(item.id) : onSelect(item.id))}
          >
            <span>{item.icon}</span>
            <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {item.label}
            </span>
            {hasChildren && (
              <span className={`sidebar-chevron sidebar-chevron-sm ${expanded.includes(item.id) ? 'open' : ''}`}>
                ◀
              </span>
            )}
          </div>

          {hasChildren && (
            <div
              className="sidebar-submenu sidebar-submenu-l2"
              style={{ maxHeight: expanded.includes(item.id) ? '3500px' : '0' }}
            >
              {item.children!.map(child => renderItem(child, 2))}
            </div>
          )}
        </div>
      )
    }

    // depth === 2: leaf
    return (
      <div
        key={item.id}
        id={`sidebar-item-${item.id}`}
        className={`sidebar-subitem sidebar-subitem-l2 ${isActive ? 'active' : ''}`}
        title={item.label}
        onClick={() => onSelect(item.id)}
      >
        <span>{item.icon}</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {item.label}
        </span>
      </div>
    )
  }

  return (
    <aside className={`sidebar ${isOpen ? '' : 'collapsed'}`} style={{ width: isOpen ? 295 : 0, minWidth: isOpen ? 295 : 0 }}>
      <div className="sidebar-header">📌 Hệ thống quản lý ứng dụng Tiếng Việt</div>

      {sidebarZones.map((zone, zi) => {
        const isZoneCollapsed = collapsedZones.includes(zone.zoneId)
        return (
          <div key={zone.zoneId} className="sidebar-zone">
            {/* Zone header */}
            <div
              className="sidebar-zone-header"
              onClick={() => toggleZone(zone.zoneId)}
              title={isZoneCollapsed ? 'Mở rộng' : 'Thu gọn'}
            >
              <span className="sidebar-zone-icon">{zone.zoneIcon}</span>
              <span className="sidebar-zone-label">{zone.zoneLabel}</span>
              <span className={`sidebar-chevron ${isZoneCollapsed ? '' : 'open'}`}>◀</span>
            </div>

            {/* Zone items */}
            <div
              className="sidebar-zone-body"
              style={{
                maxHeight: isZoneCollapsed ? '0' : '12000px',
                overflow: 'hidden',
                transition: 'max-height 0.35s ease',
              }}
            >
              <div className="sidebar-section">
                {zone.items.map(item => renderItem(item, 0))}
              </div>
            </div>

            {/* Divider giữa các zone (trừ zone cuối) */}
            {zi < sidebarZones.length - 1 && <div className="sidebar-divider" />}
          </div>
        )
      })}
    </aside>
  )
}
