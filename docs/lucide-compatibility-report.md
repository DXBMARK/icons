# Lucide compatibility report

Source: the 97 Lucide icons imported by the DXBMARK website (read-only scan of DXBMARK/dxbmarkwebsite at commit a69de69; 98 imported names including the `LucideIcon` type). All 97 are mapped. Each is exported from `@dxbmark/icons/lucide-compat` as `Name` and `NameIcon` (194 names). No lucide-react code is used or installed.

Correction on 10 December 2026: 0.1.0-dev.0 mapped 96 icons because the scan missed the single-letter name `X` (used in 4 files, including the header). `X` now maps exactly to Tabler `x`.

| Match | Count | Meaning |
| --- | --- | --- |
| exact | 76 | Same concept and drawing family |
| semantic | 16 | Same meaning, Tabler draws it differently |
| approximate | 4 | Closest Tabler icon; review before replacing |
| custom | 1 | Mapped to a DXBMARK Core icon |

Tested: `Activity`/`ActivityIcon` and `X`/`XIcon` render identically to their targets, `Globe` renders Tabler `world`, `Workflow` renders `IconDxWorkflowManagement` (react-ssr.mjs). Props `size`, `color`, `strokeWidth`, `absoluteStrokeWidth` and `className` behave as in Lucide, and `variant="duotone"` is available on all mapped icons.

The DXBMARK website was not changed. Migration steps: docs/lucide-migration-guide.md.

| Lucide | @dxbmark/icons | Match | Note |
| --- | --- | --- | --- |
| `Activity` | `IconActivity` | exact |  |
| `AlertCircle` | `IconAlertCircle` | exact |  |
| `AppWindow` | `IconAppWindow` | exact |  |
| `ArrowRight` | `IconArrowRight` | exact |  |
| `ArrowUpRight` | `IconArrowUpRight` | exact |  |
| `BatteryCharging` | `IconBatteryCharging` | exact |  |
| `BookOpen` | `IconBook` | exact |  |
| `Bookmark` | `IconBookmark` | exact |  |
| `Brain` | `IconBrain` | exact |  |
| `BrainCircuit` | `IconBrainCircuit` | semantic |  |
| `BriefcaseBusiness` | `IconBriefcase2` | semantic |  |
| `Building2` | `IconBuilding` | semantic |  |
| `Cable` | `IconPlug` | approximate | No cable icon upstream |
| `CalendarDays` | `IconCalendarMonth` | semantic |  |
| `Camera` | `IconCamera` | exact |  |
| `Check` | `IconCheck` | exact |  |
| `CheckCheck` | `IconChecks` | exact |  |
| `CheckCircle2` | `IconCircleCheck` | exact |  |
| `CheckSquare` | `IconSquareCheck` | exact |  |
| `ChevronDown` | `IconChevronDown` | exact |  |
| `ChevronRight` | `IconChevronRight` | exact |  |
| `CircleDashed` | `IconCircleDashed` | exact |  |
| `CircleDot` | `IconCircleDot` | exact |  |
| `Clock` | `IconClock` | exact |  |
| `CloudSun` | `IconCloud` | approximate | No sun and cloud icon upstream. Candidate for a DXBMARK custom icon |
| `Compass` | `IconCompass` | exact |  |
| `Cookie` | `IconCookie` | exact |  |
| `Copy` | `IconCopy` | exact |  |
| `Copyright` | `IconCopyright` | exact |  |
| `Cpu` | `IconCpu` | exact |  |
| `Database` | `IconDatabase` | exact |  |
| `Download` | `IconDownload` | exact |  |
| `Ear` | `IconEar` | exact |  |
| `ExternalLink` | `IconExternalLink` | exact |  |
| `Eye` | `IconEye` | exact |  |
| `EyeOff` | `IconEyeOff` | exact |  |
| `FileText` | `IconFileText` | exact |  |
| `Gauge` | `IconGauge` | exact |  |
| `GitBranch` | `IconGitBranch` | exact |  |
| `Globe` | `IconWorld` | exact | Tabler "globe" is a desk globe, so "world" is used |
| `Globe2` | `IconWorld` | semantic |  |
| `Hand` | `IconHandStop` | semantic |  |
| `HelpCircle` | `IconHelpCircle` | exact |  |
| `Hourglass` | `IconHourglass` | exact |  |
| `Images` | `IconLibraryPhoto` | semantic |  |
| `Info` | `IconInfoCircle` | exact |  |
| `Layers` | `IconStack2` | semantic |  |
| `LayoutDashboard` | `IconLayoutDashboard` | exact |  |
| `LayoutGrid` | `IconLayoutGrid` | exact |  |
| `LifeBuoy` | `IconLifebuoy` | exact |  |
| `Lightbulb` | `IconBulb` | exact |  |
| `Link2` | `IconLink` | semantic |  |
| `ListChecks` | `IconListCheck` | exact |  |
| `Lock` | `IconLock` | exact |  |
| `Mail` | `IconMail` | exact |  |
| `MapPin` | `IconMapPin` | exact |  |
| `Menu` | `IconMenu2` | exact | Lucide Menu has three lines, like Tabler "menu-2" |
| `MessageSquareText` | `IconMessage` | exact |  |
| `Monitor` | `IconDeviceDesktop` | exact |  |
| `MousePointerClick` | `IconClick` | semantic |  |
| `PackageOpen` | `IconPackage` | approximate | Open box not available upstream |
| `Palette` | `IconPalette` | exact |  |
| `PanelsTopLeft` | `IconLayoutSidebar` | approximate | Header plus sidebar layout not available upstream |
| `Pause` | `IconPlayerPause` | exact |  |
| `PenLine` | `IconPencil` | semantic |  |
| `Phone` | `IconPhone` | exact |  |
| `Play` | `IconPlayerPlay` | exact |  |
| `Plus` | `IconPlus` | exact |  |
| `Power` | `IconPower` | exact |  |
| `Printer` | `IconPrinter` | exact |  |
| `QrCode` | `IconQrcode` | exact |  |
| `Radio` | `IconBroadcast` | semantic | Tabler "radio" is a radio set, so "broadcast" is used |
| `RefreshCcw` | `IconRefresh` | semantic |  |
| `RefreshCw` | `IconRefresh` | exact |  |
| `RotateCcw` | `IconRotate` | exact |  |
| `Send` | `IconSend` | exact |  |
| `Server` | `IconServer` | exact |  |
| `Shield` | `IconShield` | exact |  |
| `ShieldAlert` | `IconShieldExclamation` | semantic |  |
| `ShieldCheck` | `IconShieldCheck` | exact |  |
| `ShoppingCart` | `IconShoppingCart` | exact |  |
| `SlidersHorizontal` | `IconAdjustmentsHorizontal` | exact |  |
| `Smartphone` | `IconDeviceMobile` | exact |  |
| `Smile` | `IconMoodSmile` | exact |  |
| `Sparkles` | `IconSparkles` | exact |  |
| `Star` | `IconStar` | exact |  |
| `Tag` | `IconTag` | exact |  |
| `Timer` | `IconStopwatch` | semantic |  |
| `Truck` | `IconTruck` | exact |  |
| `Unlock` | `IconLockOpen` | exact |  |
| `Users` | `IconUsers` | exact |  |
| `Wand2` | `IconWand` | semantic |  |
| `Wifi` | `IconWifi` | exact |  |
| `Workflow` | `IconDxWorkflowManagement` | custom | Mapped to DXBMARK IconDxWorkflowManagement |
| `Wrench` | `IconTool` | exact |  |
| `X` | `IconX` | exact |  |
| `Zap` | `IconBolt` | exact |  |
