import { CatalogueDemo } from './demos/catalogue.live';
import catalogueSource from './demos/catalogue.tsx?highlight';
import { Live } from './docs.live';

/** The live demo the routing topic places between its paragraphs. */
export interface RoutingExamples {
  catalogue: Node;
}

export const routingExamples = (): RoutingExamples => ({
  catalogue: <Live Demo={CatalogueDemo} caption='catalogue.tsx' source={catalogueSource} />,
});
