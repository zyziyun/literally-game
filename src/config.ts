// Every monetization and analytics ID lives here. All values are placeholders; the owner fills in real ones.
export const CONFIG = {
  siteUrl: 'https://idioms-literally.vercel.app',
  repoUrl: 'https://github.com/zyziyun/literally-game',
  web: {
    /** AdSense publisher ID like ca-pub-0000000000000000. Empty = slot shows a labelled placeholder. */
    adsenseClient: '',
    adsenseSlot: '',
    /** Web has no rewarded network yet. When false, the revive button is hidden on web. */
    rewardedEnabled: false,
    plausibleDomain: '',
  },
  wx: {
    /** WeChat 流量主 ad unit IDs, format adunit-xxxxxxxxxxxxxxxx. */
    rewardedAdUnitId: '',
    bannerAdUnitId: '',
  },
  tt: {
    /** Douyin ad unit IDs from the developer console. */
    rewardedAdUnitId: '',
    bannerAdUnitId: '',
  },
} as const;
