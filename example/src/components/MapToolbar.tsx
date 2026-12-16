import { TOOLS } from '../constants'
import type { MapTheme, ToolType } from '../constants'
import { ToolIcon } from './Icons'

type MapToolbarProps = {
  activeTool: ToolType
  canDrawAnother: boolean
  hudStat: string
  mapTheme: MapTheme
  onSelectTool: (tool: ToolType) => void
  onDrawAnother: () => void
  onThemeChange: (theme: MapTheme) => void
}

export function MapToolbar({
  activeTool,
  canDrawAnother,
  hudStat,
  mapTheme,
  onSelectTool,
  onDrawAnother,
  onThemeChange,
}: MapToolbarProps) {
  const activeMeta = TOOLS.find((t) => t.id === activeTool)

  return (
    <>
      <div className="map-toolbar-wrap">
        <div className="map-toolbar" role="toolbar" aria-label="Drawing tools">
          <button
            className={`toolbar-btn ${activeTool === 'none' ? 'active' : ''}`}
            onClick={() => onSelectTool('none')}
            title="Select / Pan"
          >
            <ToolIcon tool="none" />
            <span>Pan</span>
          </button>

          <span className="toolbar-sep" />

          {TOOLS.map((tool) => (
            <button
              key={tool.id}
              className={`toolbar-btn ${activeTool === tool.id ? 'active' : ''}`}
              onClick={() => onSelectTool(tool.id)}
              title={tool.name}
            >
              <ToolIcon tool={tool.id} />
              <span>{tool.name}</span>
            </button>
          ))}

          {canDrawAnother && (
            <>
              <span className="toolbar-sep" />
              <button
                className="toolbar-btn toolbar-btn-accent"
                onClick={onDrawAnother}
                title="Keep shape and draw another"
              >
                + New
              </button>
            </>
          )}
        </div>

        {(activeMeta || hudStat) && (
          <div className="toolbar-hint">
            {hudStat && <span className="toolbar-stat">{hudStat}</span>}
            {activeMeta && <span>{activeMeta.hint}</span>}
          </div>
        )}
      </div>

      <div className="map-style-control" role="group" aria-label="Map style">
        {(['light', 'dark', 'satellite'] as MapTheme[]).map((theme) => (
          <button
            key={theme}
            className={`style-btn ${mapTheme === theme ? 'active' : ''}`}
            onClick={() => onThemeChange(theme)}
          >
            {theme === 'light' ? 'Map' : theme === 'dark' ? 'Dark' : 'Satellite'}
          </button>
        ))}
      </div>
    </>
  )
}
