/** True once any sports data key is set. Read at request time, not at import. */
export const apiOn = () => Boolean(process.env.API_FOOTBALL_KEY || process.env.API_NBA_KEY || process.env.API_NFL_KEY);
