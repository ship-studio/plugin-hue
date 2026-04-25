import { ToolbarButton } from './ToolbarButton';

export const name = 'Hue';

export const slots = {
  toolbar: ToolbarButton,
};

export function onActivate() {
  console.log('[hue] Plugin activated');
}

export function onDeactivate() {
  console.log('[hue] Plugin deactivated');
}
