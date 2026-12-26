import { CanvasRace } from './demos/advanced/canvas.race';
import canvasRaceSource from './demos/advanced/canvas.race.tsx?highlight';
import { CrewList } from './demos/advanced/crew.list';
import crewListSource from './demos/advanced/crew.list.tsx?highlight';
import { Hud } from './demos/advanced/hud';
import hudSource from './demos/advanced/hud.tsx?highlight';
import { Leak } from './demos/advanced/leak';
import leakSource from './demos/advanced/leak.tsx?highlight';
import { PauseMenu } from './demos/advanced/pause.menu';
import pauseMenuSource from './demos/advanced/pause.menu.tsx?highlight';
import { RideRating } from './demos/advanced/star.rating';
import starRatingSource from './demos/advanced/star.rating.tsx?highlight';
import { Live } from './docs.live';

/** The live demos the advanced topic places between its paragraphs. */
export interface AdvancedExamples {
  hud: Node;
  leak: Node;
  pauseMenu: Node;
  canvasRace: Node;
  starRating: Node;
  crewList: Node;
}

export const advancedExamples = (): AdvancedExamples => ({
  hud: <Live Demo={Hud} caption='hud.tsx' source={hudSource} />,
  leak: <Live Demo={Leak} caption='leak.tsx' source={leakSource} />,
  pauseMenu: <Live Demo={PauseMenu} caption='pause.menu.tsx' source={pauseMenuSource} />,
  canvasRace: <Live Demo={CanvasRace} caption='canvas.race.tsx' source={canvasRaceSource} />,
  starRating: <Live Demo={RideRating} caption='star.rating.tsx' source={starRatingSource} />,
  crewList: <Live Demo={CrewList} caption='crew.list.tsx' source={crewListSource} />,
});
