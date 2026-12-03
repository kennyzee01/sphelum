/** Entry point for the section that follows the preloader (code-split). */
export const loadHero = () => import('./Hero');

/** The section after it, the Wall of Fame: on desktop it shares the hero's stage, so it arrives with it. */
export const loadWall = () => import('../wall/WallOfFame');

/**
 * Images the hero needs on first paint. The preloader decodes these before handing off.
 * The game art is generated in code, so this stays empty until project previews exist.
 */
export const heroAssets: string[] = [];
