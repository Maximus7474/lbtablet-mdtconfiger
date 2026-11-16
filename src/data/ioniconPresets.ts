import type { Icon } from "@phosphor-icons/react";
import {
    ArrowSquareOut,
    Bell,
    BookmarkSimple,
    BookOpen,
    Briefcase,
    Buildings,
    CalendarBlank,
    Camera,
    Car,
    ChartBar,
    ChatCircle,
    CheckCircle,
    ClipboardText,
    Clock,
    CloudArrowUp,
    Code,
    Crosshair,
    Eye,
    Fingerprint,
    Fire,
    FirstAid,
    FloppyDisk,
    FolderOpen,
    FolderSimple,
    GearSix,
    Gavel,
    GridFour,
    HandFist,
    House,
    Images,
    Key,
    Link,
    ListBullets,
    Lock,
    MagnifyingGlass,
    MapPin,
    MapTrifold,
    Money,
    Newspaper,
    Notepad,
    Phone,
    Radio,
    Receipt,
    Scales,
    ShareNetwork,
    ShieldCheck,
    Siren,
    Stack,
    Tag,
    Terminal,
    Trash,
    User,
    Users,
    Warning,
    WarningCircle,
    Wrench,
} from "@phosphor-icons/react";

export interface IoniconPreset {
    name: string;
    label: string;
    group: "Navigation" | "Records" | "People" | "Communication" | "Objects" | "Status" | "Media";
    icon: Icon;
}

export const IONICON_PRESETS: IoniconPreset[] = [
    { name: "IoHome", label: "Home", group: "Navigation", icon: House },
    { name: "IoGrid", label: "Grid", group: "Navigation", icon: GridFour },
    { name: "IoList", label: "List", group: "Navigation", icon: ListBullets },
    { name: "IoSearch", label: "Search", group: "Navigation", icon: MagnifyingGlass },
    { name: "IoMap", label: "Map", group: "Navigation", icon: MapTrifold },
    { name: "IoLocate", label: "Locate", group: "Navigation", icon: Crosshair },
    { name: "IoMapPin", label: "Map pin", group: "Navigation", icon: MapPin },

    { name: "IoFolder", label: "Folder", group: "Records", icon: FolderSimple },
    { name: "IoFolderOpen", label: "Folder open", group: "Records", icon: FolderOpen },
    { name: "IoDocumentAttach", label: "Warrant", group: "Records", icon: ClipboardText },
    { name: "IoDocumentText", label: "Document", group: "Records", icon: Notepad },
    { name: "IoReceipt", label: "Receipt", group: "Records", icon: Receipt },
    { name: "IoBook", label: "Catalog", group: "Records", icon: BookOpen },
    { name: "IoBookmark", label: "Bookmark", group: "Records", icon: BookmarkSimple },
    { name: "IoNewspaper", label: "Bulletin", group: "Records", icon: Newspaper },
    { name: "IoLayers", label: "Layers", group: "Records", icon: Stack },
    { name: "IoScale", label: "Justice", group: "Records", icon: Scales },
    { name: "IoGavel", label: "Gavel", group: "Records", icon: Gavel },

    { name: "IoPerson", label: "Person", group: "People", icon: User },
    { name: "IoPeople", label: "People", group: "People", icon: Users },
    { name: "IoFingerPrint", label: "Fingerprint", group: "People", icon: Fingerprint },
    { name: "IoShieldCheckmark", label: "Shield", group: "People", icon: ShieldCheck },
    { name: "IoHandcuffs", label: "Handcuffs", group: "People", icon: HandFist },
    { name: "IoBriefcase", label: "Briefcase", group: "People", icon: Briefcase },
    { name: "IoBadge", label: "Badge", group: "People", icon: ShieldCheck },

    { name: "IoRadio", label: "Dispatch", group: "Communication", icon: Radio },
    { name: "IoChatbubbles", label: "Chat", group: "Communication", icon: ChatCircle },
    { name: "IoCall", label: "Phone", group: "Communication", icon: Phone },
    { name: "IoNotifications", label: "Notifications", group: "Communication", icon: Bell },
    { name: "IoShareSocial", label: "Share", group: "Communication", icon: ShareNetwork },

    { name: "IoCarSport", label: "Vehicle", group: "Objects", icon: Car },
    { name: "IoBusiness", label: "Property", group: "Objects", icon: Buildings },
    { name: "IoPricetag", label: "Tag", group: "Objects", icon: Tag },
    { name: "IoCash", label: "Fine", group: "Objects", icon: Money },
    { name: "IoKey", label: "Key", group: "Objects", icon: Key },
    { name: "IoLockClosed", label: "Locked", group: "Objects", icon: Lock },
    { name: "IoLink", label: "Link", group: "Objects", icon: Link },
    { name: "IoTrash", label: "Trash", group: "Objects", icon: Trash },
    { name: "IoWrench", label: "Mechanic", group: "Objects", icon: Wrench },
    { name: "IoMedkit", label: "Medical", group: "Objects", icon: FirstAid },
    { name: "IoFlame", label: "Fire", group: "Objects", icon: Fire },
    { name: "IoSiren", label: "Siren", group: "Objects", icon: Siren },

    { name: "IoTime", label: "Time", group: "Status", icon: Clock },
    { name: "IoCalendar", label: "Calendar", group: "Status", icon: CalendarBlank },
    { name: "IoStatsChart", label: "Chart", group: "Status", icon: ChartBar },
    { name: "IoAlertCircle", label: "Alert", group: "Status", icon: WarningCircle },
    { name: "IoCheckmarkCircle", label: "Check", group: "Status", icon: CheckCircle },
    { name: "IoWarning", label: "Warning", group: "Status", icon: Warning },
    { name: "IoEye", label: "Visible", group: "Status", icon: Eye },

    { name: "IoCamera", label: "Camera", group: "Media", icon: Camera },
    { name: "IoImages", label: "Gallery", group: "Media", icon: Images },
    { name: "IoTerminal", label: "Terminal", group: "Media", icon: Terminal },
    { name: "IoCodeSlash", label: "Embed", group: "Media", icon: Code },
    { name: "IoSave", label: "Save", group: "Media", icon: FloppyDisk },
    { name: "IoCloudUpload", label: "Upload", group: "Media", icon: CloudArrowUp },
    { name: "IoArrowForward", label: "External", group: "Media", icon: ArrowSquareOut },
    { name: "IoSettings", label: "Settings", group: "Media", icon: GearSix },
];

const presetIndex = new Map(IONICON_PRESETS.map((preset) => [preset.name.toLowerCase(), preset]));

/** Returns the Phosphor icon used to preview an Ionicon name, with a safe fallback. */
export function getIoniconPreview(name: string | undefined): Icon {
    return presetIndex.get((name ?? "").toLowerCase())?.icon ?? GridFour;
}

export const IONICON_GROUPS = ["Navigation", "Records", "People", "Communication", "Objects", "Status", "Media"] as const;
