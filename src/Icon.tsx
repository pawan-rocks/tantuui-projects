// Google Material Symbols (outlined, weight 400), self-hosted from @material-symbols/svg-400.
// Only the icons listed here are bundled. Add one: import it with ?raw and add it to ICONS.
import apps from "@material-symbols/svg-400/outlined/apps.svg?raw";
import calendarMonth from "@material-symbols/svg-400/outlined/calendar_month.svg?raw";
import chevronRight from "@material-symbols/svg-400/outlined/chevron_right.svg?raw";
import accessibility from "@material-symbols/svg-400/outlined/accessibility.svg?raw";
import bolt from "@material-symbols/svg-400/outlined/bolt.svg?raw";
import close from "@material-symbols/svg-400/outlined/close.svg?raw";
import code from "@material-symbols/svg-400/outlined/code.svg?raw";
import deployedCode from "@material-symbols/svg-400/outlined/deployed_code.svg?raw";
import extension from "@material-symbols/svg-400/outlined/extension.svg?raw";
import layers from "@material-symbols/svg-400/outlined/layers.svg?raw";
import leftPanelClose from "@material-symbols/svg-400/outlined/left_panel_close.svg?raw";
import leftPanelOpen from "@material-symbols/svg-400/outlined/left_panel_open.svg?raw";
import mail from "@material-symbols/svg-400/outlined/mail.svg?raw";
import menu from "@material-symbols/svg-400/outlined/menu.svg?raw";
import openInNew from "@material-symbols/svg-400/outlined/open_in_new.svg?raw";
import palette from "@material-symbols/svg-400/outlined/palette.svg?raw";
import homeIcon from "@material-symbols/svg-400/outlined/home.svg?raw";
import dashboard from "@material-symbols/svg-400/outlined/dashboard.svg?raw";
import info from "@material-symbols/svg-400/outlined/info.svg?raw";
import designServices from "@material-symbols/svg-400/outlined/design_services.svg?raw";
import article from "@material-symbols/svg-400/outlined/article.svg?raw";
import search from "@material-symbols/svg-400/outlined/search.svg?raw";
import photoLibrary from "@material-symbols/svg-400/outlined/photo_library.svg?raw";
import mapIcon from "@material-symbols/svg-400/outlined/map.svg?raw";
import widgets from "@material-symbols/svg-400/outlined/widgets.svg?raw";

// The SVGs come with width/height 48 and no fill: size them with CSS, color them with currentColor
const prep = (svg: string) => svg.replace(/\swidth="\d+"\s+height="\d+"/, "").replace("<svg ", '<svg fill="currentColor" aria-hidden="true" focusable="false" ');

const ICONS = {
  home: prep(homeIcon),
  grid: prep(apps),
  react: prep(widgets),
  tokens: prep(palette),
  calendar: prep(calendarMonth),
  gallery: prep(photoLibrary),
  map: prep(mapIcon),
  mail: prep(mail),
  info: prep(info),
  template: prep(dashboard),
  services: prep(designServices),
  blog: prep(article),
  search: prep(search),
  chevron: prep(chevronRight),
  menu: prep(menu),
  close: prep(close),
  "panel-close": prep(leftPanelClose),
  "panel-open": prep(leftPanelOpen),
  external: prep(openInNew),
  // Home page principles
  layers: prep(layers),
  accessibility: prep(accessibility),
  bolt: prep(bolt),
  package: prep(deployedCode),
  extension: prep(extension),
  code: prep(code),
} as const;

export type IconName = keyof typeof ICONS;

/** A Material Symbol. Decorative: give the surrounding button or link its own label. */
export function Icon({ name, className }: { name: IconName; className?: string }) {
  // The markup is a static file from the icon package, not user input
  return <span className={`icon ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: ICONS[name] }} />;
}
