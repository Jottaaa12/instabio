export const PLAN_LIMITS = {
    themes: {
        free: ['dark', 'light', 'blue', 'sunset'],
        pro: ['nature', 'luxury', 'candy', 'vaporwave', 'monochrome', 'print', 'aurora', 'cyber'],
    },
    fonts: {
        free: ['modern', 'elegant', 'inter', 'dm_sans'],
        pro: ['tech', 'pt_serif', 'cinzel', 'fira_code', 'press_start', 'oswald', 'dancing'],
    },
    buttons: {
        free: ['rounded', 'rectangle', 'full', 'outline'],
        pro: ['hard-shadow', 'glass', 'neumorphism', 'gradient_border', 'retro'],
    },
    animations: {
        free: ['none', 'slide_in', 'scale_up'], // 'none' is implicit
        pro: ['pulse', 'glow', 'lift', 'wobble', 'shake'],
    },
};

export const isFeatureLocked = (category: keyof typeof PLAN_LIMITS, itemKey: string, isPro: boolean) => {
    if (isPro) return false;
    // @ts-ignore
    const freeItems = PLAN_LIMITS[category]?.free || [];
    return !freeItems.includes(itemKey);
};
