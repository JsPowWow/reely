import { PipelineRuns } from './demos/pipeline.runs';
import pipelineRunsSource from './demos/pipeline.runs.tsx?highlight';
import { Live } from './docs.live';

/** The live demo the keyed lists topic places between its paragraphs. */
export interface ListsExamples {
  pipelineRuns: Node;
}

export const listsExamples = (): ListsExamples => ({
  pipelineRuns: <Live Demo={PipelineRuns} caption='pipeline.runs.tsx' source={pipelineRunsSource} />,
});
