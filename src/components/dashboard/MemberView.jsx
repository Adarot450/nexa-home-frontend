import { allDevices, energyToday, switchableOnCount } from '../../lib/dashboard.js'
import HomeOverview from './HomeOverview.jsx'
import KpiCards from './KpiCards.jsx'
import SidePanel from './SidePanel.jsx'

// Owner/member dashboard body below the page head: stat tiles, then the house overview
// beside Good Night, quick scenes and open alerts (one column below 1100px).

export default function MemberView({ householdName, data, openAlerts, houseWatts, live, actions, busy }) {
  const { floors, scenes, policy, energyDays } = data
  return (
    <>
      <KpiCards
        houseWatts={houseWatts}
        live={live}
        openAlerts={openAlerts}
        policy={policy}
        energy={energyToday(energyDays)}
      />
      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1fr)_360px]">
        <HomeOverview
          name={householdName}
          floors={floors}
          houseWatts={houseWatts}
          onTurnOff={actions.turnOffArea}
          onTurnOn={actions.turnOnArea}
          busy={busy}
        />
        <SidePanel
          goodNightCount={switchableOnCount(allDevices(floors))}
          scenes={scenes}
          openAlerts={openAlerts}
          onGoodNight={actions.goodNight}
          onRunScene={actions.runScene}
          busy={busy}
        />
      </div>
    </>
  )
}
