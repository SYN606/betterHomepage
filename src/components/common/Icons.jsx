// SolidJS Icons Module powered by lucide-solid & solid-icons
// Fully tree-shaken, CSP compliant, zero dynamic innerHTML title injection

import { splitProps } from "solid-js";
import {
  Sparkles,
  Image as LucideImage,
  RotateCw,
  Upload,
  House,
  Check,
  Copy,
  X,
  Pencil,
  Plus,
  Trash2,
  Search,
  ChevronDown,
  ChevronRight,
  EllipsisVertical,
  Terminal,
  Settings,
} from "lucide-solid";

import {
  SiGoogle,
  SiGmail,
  SiYoutube,
  SiGoogledrive,
  SiGooglephotos,
  SiGoogledocs,
  SiGooglecalendar,
  SiDuckduckgo,
  SiBrave,
  SiWikipedia,
  SiGithub,
  SiReddit,
  SiStackoverflow,
  SiGooglemaps,
  SiGooglegemini,
  SiPerplexity,
} from "solid-icons/si";

import { TbOutlineBrandBing } from "solid-icons/tb";

function createLucideIcon(Component, defaultClass = "w-4 h-4") {
  return function IconWrapper(props) {
    const [local, rest] = splitProps(props, ["class"]);
    return <Component {...rest} class={local.class || defaultClass} />;
  };
}

// Prevent solid-icons from interpolating dynamic `title` strings into innerHTML
function createBrandIcon(Component, defaultClass = "w-4 h-4") {
  return function BrandIconWrapper(props) {
    const [local, rest] = splitProps(props, ["class", "title"]);
    return (
      <Component
        {...rest}
        title={undefined}
        aria-label={local.title || rest["aria-label"]}
        aria-hidden={local.title || rest["aria-label"] ? undefined : "true"}
        class={local.class || defaultClass}
      />
    );
  };
}

// System & UI Icons (Lucide)
export const SparklesIcon = createLucideIcon(Sparkles, "w-4 h-4");
export const ImageIcon = createLucideIcon(LucideImage, "w-4 h-4");
export const RefreshIcon = createLucideIcon(RotateCw, "w-4 h-4");
export const UploadIcon = createLucideIcon(Upload, "w-4 h-4");
export const HomeIcon = createLucideIcon(House, "w-5 h-5");
export const CheckIcon = createLucideIcon(Check, "w-4 h-4");
export const CopyIcon = createLucideIcon(Copy, "w-4 h-4");
export const XIcon = createLucideIcon(X, "w-4 h-4");
export const EditIcon = createLucideIcon(Pencil, "w-3 h-3");
export const PlusIcon = createLucideIcon(Plus, "w-4 h-4");
export const TrashIcon = createLucideIcon(Trash2, "w-3.5 h-3.5");
export const SearchIcon = createLucideIcon(Search, "w-4 h-4");
export const ChevronDownIcon = createLucideIcon(ChevronDown, "w-3.5 h-3.5");
export const ChevronRightIcon = createLucideIcon(ChevronRight, "w-3 h-3");
export const MoreVerticalIcon = createLucideIcon(EllipsisVertical, "w-3.5 h-3.5");
export const TerminalIcon = createLucideIcon(Terminal, "w-3.5 h-3.5");
export const SettingsIcon = createLucideIcon(Settings, "w-4 h-4");

// Brand & Service Icons (solid-icons)
export const GoogleIcon = createBrandIcon(SiGoogle, "w-4 h-4");
export const GmailIcon = createBrandIcon(SiGmail, "w-5 h-5");
export const YoutubeIcon = createBrandIcon(SiYoutube, "w-5 h-5");
export const DriveIcon = createBrandIcon(SiGoogledrive, "w-5 h-5");
export const PhotosIcon = createBrandIcon(SiGooglephotos, "w-5 h-5");
export const DocsIcon = createBrandIcon(SiGoogledocs, "w-5 h-5");
export const CalendarIcon = createBrandIcon(SiGooglecalendar, "w-5 h-5");
export const DuckduckgoIcon = createBrandIcon(SiDuckduckgo, "w-4 h-4");
export const BraveIcon = createBrandIcon(SiBrave, "w-4 h-4");
export const WikipediaIcon = createBrandIcon(SiWikipedia, "w-4 h-4");
export const GithubIcon = createBrandIcon(SiGithub, "w-4 h-4");
export const RedditIcon = createBrandIcon(SiReddit, "w-4 h-4");
export const StackoverflowIcon = createBrandIcon(SiStackoverflow, "w-4 h-4");
export const BingIcon = createBrandIcon(TbOutlineBrandBing, "w-4 h-4");
export const MapsIcon = createBrandIcon(SiGooglemaps, "w-4 h-4");
export const GeminiIcon = createBrandIcon(SiGooglegemini, "w-4 h-4");
export const PerplexityIcon = createBrandIcon(SiPerplexity, "w-4 h-4");
