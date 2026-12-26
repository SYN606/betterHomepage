// SolidJS Icons Module powered by lucide-solid & solid-icons
// Fully tree-shaken, CSP compliant, zero dynamic innerHTML title injection

import { splitProps } from "solid-js";
import {
  Sparkles,
  Sprout,
  Image as LucideImage,
  RotateCw,
  Upload,
  House,
  Check,
  Copy,
  ExternalLink,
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
export const PlantIcon = createLucideIcon(Sprout, "w-4 h-4");
export const ImageIcon = createLucideIcon(LucideImage, "w-4 h-4");
export const RefreshIcon = createLucideIcon(RotateCw, "w-4 h-4");
export const UploadIcon = createLucideIcon(Upload, "w-4 h-4");
export const HomeIcon = createLucideIcon(House, "w-5 h-5");
export const CheckIcon = createLucideIcon(Check, "w-4 h-4");
export const CopyIcon = createLucideIcon(Copy, "w-4 h-4");
export const ExternalLinkIcon = createLucideIcon(ExternalLink, "w-4 h-4");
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

// 4-Color Google Brandmark for Google Services trigger
export function GoogleColorIcon(props = {}) {
  return (
    <svg
      viewBox="0 0 24 24"
      class={props.class || "w-4.5 h-4.5"}
      style={props.style}
      aria-hidden="true"
    >
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  );
}
