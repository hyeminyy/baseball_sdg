const POSITION_CLASS: Record<string, string> = {
  'top-left':    'object-left-top',
  'top':         'object-top',
  'top-right':   'object-right-top',
  'left':        'object-left',
  'center':      'object-center',
  'right':       'object-right',
  'bottom-left': 'object-left-bottom',
  'bottom':      'object-bottom',
  'bottom-right':'object-right-bottom',
};

export function coverPositionClass(pos?: string): string {
  return POSITION_CLASS[pos ?? ''] ?? 'object-center';
}
