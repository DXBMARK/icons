import IconHomeByPath from '@dxbmark/icons/icons/IconHome';
import IconDxBackupByPath from '@dxbmark/icons/dx/IconDxBackup';
import { IconHome, IconBrandGithub, IconHomeFilled, IconDxCloudInfrastructure, IconProvider, DxIcon, type DxIconProps } from '@dxbmark/icons';
import { iconHome, toSvg } from '@dxbmark/icons/data';
import { Activity } from '@dxbmark/icons/lucide-compat';
import meta from '@dxbmark/icons/metadata';
import { tokens } from '@dxbmark/icons/tokens';
export const a = <IconHome size={24} variant="duotone" primaryColor="#0A1F46" secondaryColor="#F97E1B" title="Home" />;
export const b = <IconDxCloudInfrastructure variant="filled" strokeWidth={1.5} />;
// @ts-expect-error brand icons have no duotone variant
export const c = <IconBrandGithub variant="duotone" />;
// @ts-expect-error filled components have no outline variant
export const d = <IconHomeFilled variant="outline" />;
// @ts-expect-error signature was rejected and does not exist
export const e = <IconHome variant="signature" />;
export const f = <IconProvider value={{ variant: 'duotone' }}><Activity /></IconProvider>;
export const g = <DxIcon icon={iconHome} variant="duotone" />;
export const s: string = toSvg(iconHome, { variant: 'duotone' });
export const n: number = meta.icons.length + tokens.icon.grid;
export const p: DxIconProps = { size: 16 };
export const byPath = [<IconHomeByPath size="1em" absoluteStrokeWidth />, <IconDxBackupByPath variant="duotone" />];
