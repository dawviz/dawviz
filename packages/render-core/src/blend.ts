// Chế độ hoà trộn lớp (VISUAL-LAYERS §1.3): tên như Photoshop/After Effects, vẽ bằng globalCompositeOperation của Canvas 2D.
/** `add` = Linear Dodge (cộng sáng, `lighter`). */
export const BLEND_MODES = ['normal', 'multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'color-burn', 'hard-light', 'soft-light', 'difference', 'exclusion', 'hue', 'saturation', 'color', 'luminosity', 'add'] as const;
export type BlendMode = typeof BLEND_MODES[number];
/** Tên `globalCompositeOperation` cho một chế độ hoà trộn; vắng hoặc `normal` = `source-over`. */
export const compositeOf = (b: BlendMode | undefined): string => (!b || b === 'normal' ? 'source-over' : b === 'add' ? 'lighter' : b);
