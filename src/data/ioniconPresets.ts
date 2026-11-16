import type { Icon } from "@phosphor-icons/react";
import {
    ArrowSquareOutIcon,
    BellIcon,
    BookmarkSimpleIcon,
    BookOpenIcon,
    BriefcaseIcon,
    BuildingsIcon,
    CalendarBlankIcon,
    CameraIcon,
    CarIcon,
    ChartBarIcon,
    ChatCircleIcon,
    CheckCircleIcon,
    ClipboardTextIcon,
    ClockIcon,
    CloudArrowUpIcon,
    CodeIcon,
    CrosshairIcon,
    EyeIcon,
    FingerprintIcon,
    FireIcon,
    FirstAidIcon,
    FloppyDiskIcon,
    FolderOpenIcon,
    FolderSimpleIcon,
    GearSixIcon,
    GavelIcon,
    GridFourIcon,
    HandFistIcon,
    HouseIcon,
    ImagesIcon,
    KeyIcon,
    LinkIcon,
    ListBulletsIcon,
    LockIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    MapTrifoldIcon,
    MoneyIcon,
    NewspaperIcon,
    NotepadIcon,
    PhoneIcon,
    RadioIcon,
    ReceiptIcon,
    ScalesIcon,
    ShareNetworkIcon,
    ShieldCheckIcon,
    SirenIcon,
    StackIcon,
    TagIcon,
    TerminalIcon,
    TrashIcon,
    UserIcon,
    UsersIcon,
    WarningIcon,
    WarningCircleIcon,
    WrenchIcon,
} from "@phosphor-icons/react";

export interface IoniconPreset {
    name: string;
    label: string;
    group: "Navigation" | "Records" | "People" | "Communication" | "Objects" | "Status" | "Media";
    icon: Icon;
}

export const IONICON_PRESETS: IoniconPreset[] = [
    { name: "IoHome", label: "Home", group: "Navigation", icon: HouseIcon },
    { name: "IoGrid", label: "Grid", group: "Navigation", icon: GridFourIcon },
    { name: "IoList", label: "List", group: "Navigation", icon: ListBulletsIcon },
    { name: "IoSearch", label: "Search", group: "Navigation", icon: MagnifyingGlassIcon },
    { name: "IoMap", label: "Map", group: "Navigation", icon: MapTrifoldIcon },
    { name: "IoLocate", label: "Locate", group: "Navigation", icon: CrosshairIcon },
    { name: "IoMapPin", label: "Map pin", group: "Navigation", icon: MapPinIcon },

    { name: "IoFolder", label: "Folder", group: "Records", icon: FolderSimpleIcon },
    { name: "IoFolderOpen", label: "Folder open", group: "Records", icon: FolderOpenIcon },
    { name: "IoDocumentAttach", label: "Warrant", group: "Records", icon: ClipboardTextIcon },
    { name: "IoDocumentText", label: "Document", group: "Records", icon: NotepadIcon },
    { name: "IoReceipt", label: "Receipt", group: "Records", icon: ReceiptIcon },
    { name: "IoBook", label: "Catalog", group: "Records", icon: BookOpenIcon },
    { name: "IoBookmark", label: "Bookmark", group: "Records", icon: BookmarkSimpleIcon },
    { name: "IoNewspaper", label: "Bulletin", group: "Records", icon: NewspaperIcon },
    { name: "IoLayers", label: "Layers", group: "Records", icon: StackIcon },
    { name: "IoScale", label: "Justice", group: "Records", icon: ScalesIcon },
    { name: "IoGavel", label: "Gavel", group: "Records", icon: GavelIcon },

    { name: "IoPerson", label: "Person", group: "People", icon: UserIcon },
    { name: "IoPeople", label: "People", group: "People", icon: UsersIcon },
    { name: "IoFingerPrint", label: "Fingerprint", group: "People", icon: FingerprintIcon },
    { name: "IoShieldCheckmark", label: "Shield", group: "People", icon: ShieldCheckIcon },
    { name: "IoHandcuffs", label: "Handcuffs", group: "People", icon: HandFistIcon },
    { name: "IoBriefcase", label: "Briefcase", group: "People", icon: BriefcaseIcon },
    { name: "IoBadge", label: "Badge", group: "People", icon: ShieldCheckIcon },

    { name: "IoRadio", label: "Dispatch", group: "Communication", icon: RadioIcon },
    { name: "IoChatbubbles", label: "Chat", group: "Communication", icon: ChatCircleIcon },
    { name: "IoCall", label: "Phone", group: "Communication", icon: PhoneIcon },
    { name: "IoNotifications", label: "Notifications", group: "Communication", icon: BellIcon },
    { name: "IoShareSocial", label: "Share", group: "Communication", icon: ShareNetworkIcon },

    { name: "IoCarSport", label: "Vehicle", group: "Objects", icon: CarIcon },
    { name: "IoBusiness", label: "Property", group: "Objects", icon: BuildingsIcon },
    { name: "IoPricetag", label: "Tag", group: "Objects", icon: TagIcon },
    { name: "IoCash", label: "Fine", group: "Objects", icon: MoneyIcon },
    { name: "IoKey", label: "Key", group: "Objects", icon: KeyIcon },
    { name: "IoLockClosed", label: "Locked", group: "Objects", icon: LockIcon },
    { name: "IoLink", label: "Link", group: "Objects", icon: LinkIcon },
    { name: "IoTrash", label: "Trash", group: "Objects", icon: TrashIcon },
    { name: "IoWrench", label: "Mechanic", group: "Objects", icon: WrenchIcon },
    { name: "IoMedkit", label: "Medical", group: "Objects", icon: FirstAidIcon },
    { name: "IoFlame", label: "Fire", group: "Objects", icon: FireIcon },
    { name: "IoSiren", label: "Siren", group: "Objects", icon: SirenIcon },

    { name: "IoTime", label: "Time", group: "Status", icon: ClockIcon },
    { name: "IoCalendar", label: "Calendar", group: "Status", icon: CalendarBlankIcon },
    { name: "IoStatsChart", label: "Chart", group: "Status", icon: ChartBarIcon },
    { name: "IoAlertCircle", label: "Alert", group: "Status", icon: WarningCircleIcon },
    { name: "IoCheckmarkCircle", label: "Check", group: "Status", icon: CheckCircleIcon },
    { name: "IoWarning", label: "Warning", group: "Status", icon: WarningIcon },
    { name: "IoEye", label: "Visible", group: "Status", icon: EyeIcon },

    { name: "IoCamera", label: "Camera", group: "Media", icon: CameraIcon },
    { name: "IoImages", label: "Gallery", group: "Media", icon: ImagesIcon },
    { name: "IoTerminal", label: "Terminal", group: "Media", icon: TerminalIcon },
    { name: "IoCodeSlash", label: "Embed", group: "Media", icon: CodeIcon },
    { name: "IoSave", label: "Save", group: "Media", icon: FloppyDiskIcon },
    { name: "IoCloudUpload", label: "Upload", group: "Media", icon: CloudArrowUpIcon },
    { name: "IoArrowForward", label: "External", group: "Media", icon: ArrowSquareOutIcon },
    { name: "IoSettings", label: "Settings", group: "Media", icon: GearSixIcon },
];

const presetIndex = new Map(IONICON_PRESETS.map((preset) => [preset.name.toLowerCase(), preset]));

/** Returns the Phosphor icon used to preview an Ionicon name, with a safe fallback. */
export function getIoniconPreview(name: string | undefined): Icon {
    return presetIndex.get((name ?? "").toLowerCase())?.icon ?? GridFourIcon;
}

export const IONICON_GROUPS = ["Navigation", "Records", "People", "Communication", "Objects", "Status", "Media"] as const;
