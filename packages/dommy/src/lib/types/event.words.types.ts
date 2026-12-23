/**
 * Checks the spelling of a word table. That every key is a DOM event type is checked by the spec: in the
 * emitted types it would fail a consumer whose DOM lib is older and lacks some of the events.
 */
type EventWordTable<T extends { [K in keyof T]: Lowercase<T[K] & string> extends K ? string : never }> = T;

/** The words of the DOM event types that have more than one; the others take a capital letter. */
export type EventTypeWords = EventWordTable<{
  animationcancel: 'AnimationCancel';
  animationend: 'AnimationEnd';
  animationiteration: 'AnimationIteration';
  animationstart: 'AnimationStart';
  auxclick: 'AuxClick';
  beforeinput: 'BeforeInput';
  beforematch: 'BeforeMatch';
  beforetoggle: 'BeforeToggle';
  canplay: 'CanPlay';
  canplaythrough: 'CanPlayThrough';
  contextlost: 'ContextLost';
  contextmenu: 'ContextMenu';
  contextrestored: 'ContextRestored';
  cuechange: 'CueChange';
  dblclick: 'DblClick';
  dragend: 'DragEnd';
  dragenter: 'DragEnter';
  dragleave: 'DragLeave';
  dragover: 'DragOver';
  dragstart: 'DragStart';
  durationchange: 'DurationChange';
  formdata: 'FormData';
  gotpointercapture: 'GotPointerCapture';
  keydown: 'KeyDown';
  keypress: 'KeyPress';
  keyup: 'KeyUp';
  loadeddata: 'LoadedData';
  loadedmetadata: 'LoadedMetadata';
  loadstart: 'LoadStart';
  lostpointercapture: 'LostPointerCapture';
  mousedown: 'MouseDown';
  mouseenter: 'MouseEnter';
  mouseleave: 'MouseLeave';
  mousemove: 'MouseMove';
  mouseout: 'MouseOut';
  mouseover: 'MouseOver';
  mouseup: 'MouseUp';
  pointercancel: 'PointerCancel';
  pointerdown: 'PointerDown';
  pointerenter: 'PointerEnter';
  pointerleave: 'PointerLeave';
  pointermove: 'PointerMove';
  pointerout: 'PointerOut';
  pointerover: 'PointerOver';
  pointerrawupdate: 'PointerRawUpdate';
  pointerup: 'PointerUp';
  ratechange: 'RateChange';
  scrollend: 'ScrollEnd';
  securitypolicyviolation: 'SecurityPolicyViolation';
  selectionchange: 'SelectionChange';
  selectstart: 'SelectStart';
  slotchange: 'SlotChange';
  timeupdate: 'TimeUpdate';
  touchcancel: 'TouchCancel';
  touchend: 'TouchEnd';
  touchmove: 'TouchMove';
  touchstart: 'TouchStart';
  transitioncancel: 'TransitionCancel';
  transitionend: 'TransitionEnd';
  transitionrun: 'TransitionRun';
  transitionstart: 'TransitionStart';
  volumechange: 'VolumeChange';
}>;
