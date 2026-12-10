// Lucide -> Tabler / DXBMARK mapping for the 97 Lucide icons found in DXBMARK/dxbmarkwebsite (commit a69de69).
// match: exact = same or near-identical drawing. semantic = same meaning, different drawing.
// approximate = closest available, needs design review. none = no suitable equivalent. custom = DXBMARK icon used.
const m = (lucide, tabler, match, note = '') => ({ lucide, tabler, match, note });
const RAW = [
  m('Activity', 'activity', 'exact'), m('AlertCircle', 'alert-circle', 'exact'), m('AppWindow', 'app-window', 'exact'),
  m('ArrowRight', 'arrow-right', 'exact'), m('ArrowUpRight', 'arrow-up-right', 'exact'), m('BatteryCharging', 'battery-charging', 'exact'),
  m('BookOpen', 'book', 'exact'), m('Bookmark', 'bookmark', 'exact'), m('Brain', 'brain', 'exact'), m('BrainCircuit', 'brain-circuit', 'semantic'),
  m('BriefcaseBusiness', 'briefcase-2', 'semantic'), m('Building2', 'building', 'semantic'), m('Cable', 'plug', 'approximate', 'No cable icon upstream'),
  m('CalendarDays', 'calendar-month', 'semantic'), m('Camera', 'camera', 'exact'), m('Check', 'check', 'exact'), m('CheckCheck', 'checks', 'exact'),
  m('CheckCircle2', 'circle-check', 'exact'), m('CheckSquare', 'square-check', 'exact'), m('ChevronDown', 'chevron-down', 'exact'), m('ChevronRight', 'chevron-right', 'exact'),
  m('CircleDashed', 'circle-dashed', 'exact'), m('CircleDot', 'circle-dot', 'exact'), m('Clock', 'clock', 'exact'), m('CloudSun', 'cloud', 'approximate', 'No sun and cloud icon upstream. Candidate for a DXBMARK custom icon'),
  m('Compass', 'compass', 'exact'), m('Cookie', 'cookie', 'exact'), m('Copy', 'copy', 'exact'), m('Copyright', 'copyright', 'exact'), m('Cpu', 'cpu', 'exact'),
  m('Database', 'database', 'exact'), m('Download', 'download', 'exact'), m('Ear', 'ear', 'exact'), m('ExternalLink', 'external-link', 'exact'),
  m('Eye', 'eye', 'exact'), m('EyeOff', 'eye-off', 'exact'), m('FileText', 'file-text', 'exact'), m('Gauge', 'gauge', 'exact'), m('GitBranch', 'git-branch', 'exact'),
  m('Globe', 'world', 'exact', 'Tabler "globe" is a desk globe, so "world" is used'), m('Globe2', 'world', 'semantic'), m('Hand', 'hand-stop', 'semantic'),
  m('HelpCircle', 'help-circle', 'exact'), m('Hourglass', 'hourglass', 'exact'), m('Images', 'library-photo', 'semantic'), m('Info', 'info-circle', 'exact'),
  m('Layers', 'stack-2', 'semantic'), m('LayoutDashboard', 'layout-dashboard', 'exact'), m('LayoutGrid', 'layout-grid', 'exact'), m('LifeBuoy', 'lifebuoy', 'exact'),
  m('Lightbulb', 'bulb', 'exact'), m('Link2', 'link', 'semantic'), m('ListChecks', 'list-check', 'exact'), m('Lock', 'lock', 'exact'), m('Mail', 'mail', 'exact'),
  m('MapPin', 'map-pin', 'exact'), m('Menu', 'menu-2', 'exact', 'Lucide Menu has three lines, like Tabler "menu-2"'), m('MessageSquareText', 'message', 'exact'),
  m('Monitor', 'device-desktop', 'exact'), m('MousePointerClick', 'click', 'semantic'), m('PackageOpen', 'package', 'approximate', 'Open box not available upstream'),
  m('Palette', 'palette', 'exact'), m('PanelsTopLeft', 'layout-sidebar', 'approximate', 'Header plus sidebar layout not available upstream'),
  m('Pause', 'player-pause', 'exact'), m('PenLine', 'pencil', 'semantic'), m('Phone', 'phone', 'exact'), m('Play', 'player-play', 'exact'), m('Plus', 'plus', 'exact'),
  m('Power', 'power', 'exact'), m('Printer', 'printer', 'exact'), m('QrCode', 'qrcode', 'exact'), m('Radio', 'broadcast', 'semantic', 'Tabler "radio" is a radio set, so "broadcast" is used'),
  m('RefreshCcw', 'refresh', 'semantic'), m('RefreshCw', 'refresh', 'exact'), m('RotateCcw', 'rotate', 'exact'), m('Send', 'send', 'exact'), m('Server', 'server', 'exact'),
  m('Shield', 'shield', 'exact'), m('ShieldAlert', 'shield-exclamation', 'semantic'), m('ShieldCheck', 'shield-check', 'exact'), m('ShoppingCart', 'shopping-cart', 'exact'),
  m('SlidersHorizontal', 'adjustments-horizontal', 'exact'), m('Smartphone', 'device-mobile', 'exact'), m('Smile', 'mood-smile', 'exact'), m('Sparkles', 'sparkles', 'exact'),
  m('Star', 'star', 'exact'), m('Tag', 'tag', 'exact'), m('Timer', 'stopwatch', 'semantic'), m('Truck', 'truck', 'exact'), m('Unlock', 'lock-open', 'exact'),
  m('Users', 'users', 'exact'), m('Wand2', 'wand', 'semantic'), m('Wifi', 'wifi', 'exact'),
  m('Workflow', null, 'custom', 'Mapped to DXBMARK IconDxWorkflowManagement'), m('Wrench', 'tool', 'exact'), m('X', 'x', 'exact'), m('Zap', 'bolt', 'exact'),
];
const pascal = (n) => 'Icon' + n.split('-').map((p) => p[0].toUpperCase() + p.slice(1)).join('');
export const LUCIDE_MAP = RAW.map((r) => ({ ...r, target: r.match === 'custom' ? 'IconDx:WorkflowManagement' : r.tabler ? pascal(r.tabler) : null }));
