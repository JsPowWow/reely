import { TodoAdd } from './demos/todo/todo.add';
import addSource from './demos/todo/todo.add.tsx?highlight';
import { TodoList } from './demos/todo/todo.list';
import listSource from './demos/todo/todo.list.tsx?highlight';
import { TodoPersist } from './demos/todo/todo.persist';
import persistSource from './demos/todo/todo.persist.tsx?highlight';
import { TodoState } from './demos/todo/todo.state';
import stateSource from './demos/todo/todo.state.tsx?highlight';
import { TodoToggle } from './demos/todo/todo.toggle';
import toggleSource from './demos/todo/todo.toggle.tsx?highlight';
import { Live } from './docs.live';

/** The live demos of the steps one to four and six; step five is the finished app at the top of the page. */
export interface FirstAppExamples {
  state: Node;
  list: Node;
  adding: Node;
  toggling: Node;
  saving: Node;
}

export const firstAppExamples = (): FirstAppExamples => ({
  state: <Live Demo={TodoState} caption='todo.state.tsx' source={stateSource} />,
  list: <Live Demo={TodoList} caption='todo.list.tsx' source={listSource} />,
  adding: <Live Demo={TodoAdd} caption='todo.add.tsx' source={addSource} />,
  toggling: <Live Demo={TodoToggle} caption='todo.toggle.tsx' source={toggleSource} />,
  saving: <Live Demo={TodoPersist} caption='todo.persist.tsx' source={persistSource} />,
});
