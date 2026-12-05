import springScene from '../assets/scenery/spring.webp'
import springDepth from '../assets/scenery/spring-depth.webp'
import summerScene from '../assets/scenery/summer.webp'
import summerDepth from '../assets/scenery/summer-depth.webp'
import autumnScene from '../assets/scenery/autumn.webp'
import autumnDepth from '../assets/scenery/autumn-depth.webp'
import winterScene from '../assets/scenery/winter.jpg'
import winterDepth from '../assets/scenery/winter-depth.webp'

export const SEASON_ASSETS = {
  spring: {
    scene: springScene,
    depth: springDepth,
  },
  summer: {
    scene: summerScene,
    depth: summerDepth,
  },
  autumn: {
    scene: autumnScene,
    depth: autumnDepth,
  },
  winter: {
    scene: winterScene,
    depth: winterDepth,
  },
}

export function getLocalTimePhase(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 5 && hour < 11) return 'morning'
  if (hour >= 11 && hour < 16) return 'day'
  if (hour >= 16 && hour < 19) return 'dusk'
  return 'night'
}

export function getLocalSeason(date = new Date()) {
  const month = date.getMonth() // 0 = Jan .. 11 = Dec
  if (month >= 2 && month <= 4) return 'spring'
  if (month >= 5 && month <= 7) return 'summer'
  if (month >= 8 && month <= 10) return 'autumn'
  return 'winter'
}
